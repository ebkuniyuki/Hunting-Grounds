import UIKit
import StoreKit
import Capacitor

/// Links that open the game, such as tinestead://wildlife from the Wildlife Week event on the App Store.
/// Only the places named here are passed on. The game picks a link up when it is ready, so one that starts the app is not lost.
enum GameLinks {
    static let arrived = Notification.Name("GameLinkArrived")
    private static let places: Set<String> = ["wildlife"]
    private static var waiting: String?

    @MainActor static func take(_ url: URL) {
        guard url.scheme?.lowercased() == "tinestead", let place = url.host?.lowercased(), places.contains(place) else { return }
        waiting = place
        NotificationCenter.default.post(name: arrived, object: nil)
    }

    @MainActor static func pick() -> String? {
        defer { waiting = nil }
        return waiting
    }
}

/// What the game asks of the device: career files, the share sheet, vibration, a screen that stays on,
/// word of heat, low power, low memory and leaving the screen, and purchases through the App Store (Purchases.swift),
/// and the player's age group where a law asks for it (AgeCheck.swift).
/// It collects nothing. Only the App Store itself uses the network.
@objc(GameHost)
final class GameHost: CAPInstancePlugin, CAPBridgedPlugin {
    let identifier = "GameHost"
    let jsName = "GameHost"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "readCareer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "writeCareer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "wipeCareer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "keepDamaged", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "share", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tap", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "awake", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "state", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saved", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "rate", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "link", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tester", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "age", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "products", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "owned", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "redeem", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "spend", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "spent", returnType: CAPPluginReturnPromise)
    ]

    private let disk = DispatchQueue(label: "careers", qos: .userInitiated)
    private lazy var careers = Result { try CareerFiles() }
    private var watching: [NSObjectProtocol] = []
    private var leaving = UIBackgroundTaskIdentifier.invalid
    private var sales: Task<Void, Never>?

    // MARK: - Watching the device

    override func load() {
        let center = NotificationCenter.default
        func watch(_ name: Notification.Name, _ act: @escaping (GameHost) -> Void) {
            watching.append(center.addObserver(forName: name, object: nil, queue: .main) { [weak self] _ in
                if let self { act(self) }
            })
        }
        watch(ProcessInfo.thermalStateDidChangeNotification) { $0.notifyListeners("state", data: $0.deviceState()) }
        watch(.NSProcessInfoPowerStateDidChange) { $0.notifyListeners("state", data: $0.deviceState()) }
        watch(UIApplication.didReceiveMemoryWarningNotification) { $0.notifyListeners("memory", data: [:]) }
        watch(UIApplication.willResignActiveNotification) { $0.leaveScreen() }
        watch(GameLinks.arrived) { $0.notifyListeners("link", data: [:]) }
        sales = Purchases.watch { [weak self] now in
            DispatchQueue.main.async { self?.notifyListeners("purchases", data: now) }
        }
    }

    deinit {
        sales?.cancel()
        watching.forEach { NotificationCenter.default.removeObserver($0) }
    }

    private func deviceState() -> [String: Any] {
        let info = ProcessInfo.processInfo
        let heat: Int
        switch info.thermalState {
        case .nominal: heat = 0
        case .fair: heat = 1
        case .serious: heat = 2
        case .critical: heat = 3
        @unknown default: heat = 1
        }
        return ["heat": heat, "low": info.isLowPowerModeEnabled, "memory": Double(info.physicalMemory) / 1_073_741_824]
    }

    /// Ask iOS for a few more seconds, so that the career is on disk before the app is put to sleep.
    private func leaveScreen() {
        if leaving == .invalid {
            leaving = UIApplication.shared.beginBackgroundTask(withName: "Save career") { [weak self] in self?.doneLeaving() }
            DispatchQueue.main.asyncAfter(deadline: .now() + 8) { [weak self] in self?.doneLeaving() }
        }
        notifyListeners("leaving", data: [:])
    }

    private func doneLeaving() {
        guard leaving != .invalid else { return }
        UIApplication.shared.endBackgroundTask(leaving)
        leaving = .invalid
    }

    @objc func state(_ call: CAPPluginCall) {
        call.resolve(deviceState())
    }

    @objc func saved(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.doneLeaving()
            call.resolve()
        }
    }

    // MARK: - Careers

    private func onDisk(_ call: CAPPluginCall, _ work: @escaping (CareerFiles, Int) throws -> [String: Any]) {
        guard let slot = call.getInt("slot") else { return call.reject("No slot") }
        disk.async {
            do {
                call.resolve(try work(self.careers.get(), slot))
            } catch {
                call.reject("Career file: \(error.localizedDescription)")
            }
        }
    }

    @objc func readCareer(_ call: CAPPluginCall) {
        onDisk(call) { files, slot in ["copies": try files.read(slot: slot)] }
    }

    @objc func writeCareer(_ call: CAPPluginCall) {
        guard let text = call.getString("data") else { return call.reject("No data") }
        let keep = call.getBool("keep") ?? false
        onDisk(call) { files, slot in
            try files.write(slot: slot, text: text, keep: keep)
            return [:]
        }
    }

    @objc func wipeCareer(_ call: CAPPluginCall) {
        onDisk(call) { files, slot in
            try files.wipe(slot: slot)
            return [:]
        }
    }

    @objc func keepDamaged(_ call: CAPPluginCall) {
        guard let text = call.getString("data") else { return call.reject("No data") }
        onDisk(call) { files, slot in
            try files.keepDamaged(slot: slot, text: text)
            return [:]
        }
    }

    // MARK: - Sharing and links

    @objc func share(_ call: CAPPluginCall) {
        guard let text = call.getString("text"), !text.isEmpty else { return call.reject("Nothing to share") }
        let allowed = CharacterSet(charactersIn: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_.")
        let asked = String((call.getString("name") ?? "").unicodeScalars.filter { allowed.contains($0) }.map { Character($0) }.prefix(80))
        let name = asked.hasPrefix(".") || asked.isEmpty ? "career.txt" : asked
        let file = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        do {
            try Data(text.utf8).write(to: file, options: .atomic)
        } catch {
            return call.reject("The file could not be made")
        }
        DispatchQueue.main.async {
            guard let screen = self.bridge?.viewController else { return call.reject("No screen") }
            let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
            sheet.completionWithItemsHandler = { _, done, _, _ in
                try? FileManager.default.removeItem(at: file)
                call.resolve(["done": done])
            }
            // An iPad shows the sheet as a bubble and needs a place to point at
            if let bubble = sheet.popoverPresentationController {
                bubble.sourceView = screen.view
                bubble.sourceRect = CGRect(x: screen.view.bounds.midX, y: screen.view.bounds.midY, width: 1, height: 1)
                bubble.permittedArrowDirections = []
            }
            screen.present(sheet, animated: true)
        }
    }

    @objc func open(_ call: CAPPluginCall) {
        guard let url = URL(string: call.getString("url") ?? ""), url.scheme == "https" else { return call.reject("Not a web address") }
        DispatchQueue.main.async {
            UIApplication.shared.open(url)
            call.resolve()
        }
    }

    /// Apple's own card. iOS decides whether it shows, at most three times a year, and never tells the app what was answered.
    @objc func rate(_ call: CAPPluginCall) {
        Task { @MainActor in
            if let scene = self.bridge?.viewController?.view.window?.windowScene { AppStore.requestReview(in: scene) }
            call.resolve()
        }
    }

    @objc func link(_ call: CAPPluginCall) {
        Task { @MainActor in
            call.resolve(GameLinks.pick().map { ["to": $0] } ?? [:])
        }
    }

    /// Is this a test version? The game shows its test career only then (dev/src/tester.js).
    @objc func tester(_ call: CAPPluginCall) {
        Task { call.resolve(["on": await GameHost.testVersion()]) }
    }

    /// True in TestFlight, in a simulator and in Apple's review, false in an app from the App Store. No answer means false.
    private static func testVersion() async -> Bool {
        #if targetEnvironment(simulator)
        return true
        #else
        if let receipt = Bundle.main.appStoreReceiptURL { return receipt.lastPathComponent == "sandboxReceipt" }
        // Only without a receipt address, because this can show a sign-in
        guard case .verified(let app)? = try? await AppTransaction.shared else { return false }
        return app.environment == .sandbox
        #endif
    }

    // MARK: - Purchases

    @objc func age(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let screen = self.bridge?.viewController else { return call.resolve(["state": "none"]) }
            call.resolve(await AgeCheck.ask(over: screen))
        }
    }

    @objc func products(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task {
            do {
                let items = try await Purchases.prices(ids)
                call.resolve(["allowed": Purchases.allowed, "items": items])
            } catch {
                call.reject("The App Store did not answer")
            }
        }
    }

    @objc func buy(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), !id.isEmpty else { return call.reject("No product") }
        Task { @MainActor in
            var answer = "failed"
            do {
                answer = try await Purchases.buy(id)
            } catch {
                answer = "failed"
            }
            var now = await Purchases.state()
            now["state"] = answer
            call.resolve(now)
        }
    }

    @objc func owned(_ call: CAPPluginCall) {
        Task {
            call.resolve(await Purchases.state())
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task {
            var done = true
            do {
                try await Purchases.restore()
            } catch {
                done = false
            }
            var now = await Purchases.state()
            now["done"] = done
            call.resolve(now)
        }
    }

    @objc func redeem(_ call: CAPPluginCall) {
        Task { @MainActor in
            var answer = "failed"
            if let scene = self.bridge?.viewController?.view.window?.windowScene { answer = await Purchases.redeem(in: scene) }
            var now = await Purchases.state()
            now["state"] = answer
            call.resolve(now)
        }
    }

    /// Takes tokens for a trade. The same trade can be asked for twice and is only taken once.
    @objc func spend(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), !id.isEmpty, let count = call.getInt("tokens") else { return call.reject("No trade") }
        Task {
            do {
                let done = try await Wallet.shared.spend(count, for: id)
                call.resolve(["done": done, "tokens": await Wallet.shared.tokens()])
            } catch {
                call.reject("The tokens could not be taken")
            }
        }
    }

    /// Was this trade taken? Asked after the game was closed in the middle of one.
    @objc func spent(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { return call.reject("No trade") }
        Task {
            call.resolve(["done": await Wallet.shared.knows(id), "tokens": await Wallet.shared.tokens()])
        }
    }

    // MARK: - Feel and screen

    @objc func tap(_ call: CAPPluginCall) {
        let kind = call.getString("kind") ?? "light"
        DispatchQueue.main.async {
            switch kind {
            case "heavy": UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
            case "good": UINotificationFeedbackGenerator().notificationOccurred(.success)
            default: UIImpactFeedbackGenerator(style: .light).impactOccurred()
            }
            call.resolve()
        }
    }

    @objc func awake(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve()
        }
    }
}
