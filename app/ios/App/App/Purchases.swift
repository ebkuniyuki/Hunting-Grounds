import Foundation
import StoreKit
import UIKit

/// Purchases through the App Store. Apple shows the payment sheet and takes the money.
/// Packs are bought once, and Apple remembers them. Tokens are bought as often as you like, and the app keeps them (Wallet.swift).
/// The app never sees a card or a name, sends nothing anywhere, and only believes purchases that carry Apple's signature.
enum Purchases {
    /// What each product costs, in the player's own money.
    static func prices(_ ids: [String]) async throws -> [[String: String]] {
        try await Product.products(for: ids).map { ["id": $0.id, "price": $0.displayPrice] }
    }

    /// False when purchases are turned off on this device, for example by Screen Time.
    static var allowed: Bool { AppStore.canMakePayments }

    /// bought, cancelled, waiting (someone else has to approve it), missing, late (paid, and delivered at the next start) or failed.
    static func buy(_ id: String) async throws -> String {
        guard let product = try await Product.products(for: [id]).first else { return "missing" }
        switch try await product.purchase() {
        case .success(let result):
            guard case .verified(let bought) = result else { return "failed" }
            do {
                try await deliver(bought)
                return "bought"
            } catch {
                return "late"
            }
        case .pending:
            return "waiting"
        case .userCancelled:
            return "cancelled"
        @unknown default:
            return "failed"
        }
    }

    /// Puts a purchase away first and only then tells Apple that it was delivered. If the app stops in between, Apple sends it again.
    private static func deliver(_ item: StoreKit.Transaction) async throws {
        let count = tokens(in: item)
        if count > 0 {
            if item.revocationDate == nil {
                try await Wallet.shared.add(count, for: String(item.id))
            } else {
                try await Wallet.shared.refund(count, for: String(item.id))
            }
        }
        await item.finish()
    }

    /// The number of tokens is the end of the product ID, such as "tokens.300", so the game and the App Store cannot disagree.
    private static func tokens(in item: StoreKit.Transaction) -> Int {
        let parts = item.productID.split(separator: ".").map(String.init)
        guard item.productType == .consumable, parts.count > 1, parts[parts.count - 2] == "tokens", let each = Int(parts[parts.count - 1]) else { return 0 }
        return each * max(1, item.purchasedQuantity)
    }

    /// The packs this Apple Account owns and the tokens on this device. Works without a connection.
    static func state() async -> [String: Any] {
        var ids: [String] = []
        for await result in StoreKit.Transaction.currentEntitlements {
            guard case .verified(let item) = result, item.productType == .nonConsumable, item.revocationDate == nil else { continue }
            ids.append(item.productID)
        }
        return ["ids": ids, "tokens": await Wallet.shared.tokens()]
    }

    /// Asks Apple again. This can show a sign-in, so only the Restore button may call it.
    static func restore() async throws {
        try await AppStore.sync()
    }

    /// Opens Apple's own page for offer codes. Apple checks the code and hands over the purchase like any other, so `watch` delivers it.
    /// done, old (codes for one-time purchases need iOS 16.3) or failed.
    @MainActor static func redeem(in scene: UIWindowScene) async -> String {
        guard #available(iOS 16.3, *) else { return "old" }
        do {
            try await AppStore.presentOfferCodeRedeemSheet(in: scene)
            return "done"
        } catch {
            return "failed"
        }
    }

    /// Hears about purchases that were cut short, made elsewhere, approved later or refunded, for as long as the app runs.
    static func watch(_ changed: @escaping @Sendable ([String: Any]) -> Void) -> Task<Void, Never> {
        Task.detached {
            for await result in StoreKit.Transaction.updates {
                guard case .verified(let item) = result else { continue }
                try? await deliver(item)
                changed(await state())
            }
        }
    }
}
