import Foundation
import Security

/// Tokens that were paid for. Apple does not remember them once they are delivered, so the app must not lose them.
/// They are kept twice: in a file, which moves to a new phone with a backup, and in the keychain, which is still there
/// when the game is deleted and installed again. The copy with the most changes wins.
actor Wallet {
    static let shared = Wallet()

    private struct Book: Codable {
        var tokens = 0
        var changes = 0
        /// Purchases, trades and refunds that were already counted, so that none counts twice.
        var seen: [String] = []
    }

    enum Trouble: Error { case notWritten }

    private var book: Book?

    // MARK: - Using it

    func tokens() -> Int { open().tokens }

    func knows(_ id: String) -> Bool { open().seen.contains(id) }

    func add(_ count: Int, for id: String) throws {
        guard !knows(id) else { return }
        try change { $0.tokens += count; $0.seen.append(id) }
    }

    /// True when the tokens were taken, now or by an earlier try of the same trade.
    func spend(_ count: Int, for id: String) throws -> Bool {
        if knows(id) { return true }
        guard count > 0, open().tokens >= count else { return false }
        try change { $0.tokens -= count; $0.seen.append(id) }
        return true
    }

    /// Apple gave the money back. Tokens that were already spent stay spent.
    func refund(_ count: Int, for id: String) throws {
        let mark = "refund-" + id
        guard knows(id), !knows(mark) else { return }
        try change { $0.tokens = max(0, $0.tokens - count); $0.seen.append(mark) }
    }

    // MARK: - Keeping it

    private func open() -> Book {
        if let book { return book }
        let copies = [readFile(), readKeychain()].compactMap { $0 }.compactMap { try? JSONDecoder().decode(Book.self, from: $0) }
        let newest = copies.max { $0.changes < $1.changes } ?? Book()
        book = newest
        return newest
    }

    private func change(_ edit: (inout Book) -> Void) throws {
        var next = open()
        edit(&next)
        next.changes += 1
        next.seen = Array(next.seen.suffix(500))
        let data = try JSONEncoder().encode(next)
        let inFile = writeFile(data)
        let inKeychain = writeKeychain(data)
        guard inFile || inKeychain else { throw Trouble.notWritten }
        book = next
    }

    private func place() throws -> URL {
        let folder = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
            .appendingPathComponent("Wallet", isDirectory: true)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        return folder.appendingPathComponent("tokens.json")
    }

    private func readFile() -> Data? {
        guard let url = try? place() else { return nil }
        return try? Data(contentsOf: url)
    }

    private func writeFile(_ data: Data) -> Bool {
        guard let url = try? place() else { return false }
        return (try? data.write(to: url, options: .atomic)) != nil
    }

    private func query() -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "wallet", kSecAttrAccount as String: "tokens"]
    }

    private func readKeychain() -> Data? {
        var ask = query()
        ask[kSecReturnData as String] = true
        ask[kSecMatchLimit as String] = kSecMatchLimitOne
        var found: CFTypeRef?
        return SecItemCopyMatching(ask as CFDictionary, &found) == errSecSuccess ? found as? Data : nil
    }

    private func writeKeychain(_ data: Data) -> Bool {
        let status = SecItemUpdate(query() as CFDictionary, [kSecValueData as String: data] as CFDictionary)
        guard status == errSecItemNotFound else { return status == errSecSuccess }
        var item = query()
        item[kSecValueData as String] = data
        item[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlock
        return SecItemAdd(item as CFDictionary, nil) == errSecSuccess
    }
}
