import Foundation

/// Careers on disk, in Application Support: iOS does not clear that folder, and it is part of the device backup.
/// A file is written whole or not at all, and up to three earlier copies are kept beside it.
/// The game stamps every copy itself, so nothing here needs to read file dates.
final class CareerFiles {
    enum Problem: Error { case badSlot, tooBig }

    static let earlierCopies = 3
    static let largest = 24 * 1024 * 1024

    private let folder: URL
    private let files = FileManager.default

    init(folder: URL? = nil) throws {
        if let folder {
            self.folder = folder
        } else {
            let support = try files.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
            self.folder = support.appendingPathComponent("Careers", isDirectory: true)
        }
        try files.createDirectory(at: self.folder, withIntermediateDirectories: true)
    }

    private func url(_ slot: Int, _ copy: Int) throws -> URL {
        guard (1...3).contains(slot) else { throw Problem.badSlot }
        return folder.appendingPathComponent(copy == 0 ? "career-\(slot).json" : "career-\(slot)-earlier-\(copy).json")
    }

    /// The current copy first, then the earlier ones.
    func read(slot: Int) throws -> [String] {
        let copies = try (0...Self.earlierCopies).map { try url(slot, $0) }
        return copies.compactMap { try? String(contentsOf: $0, encoding: .utf8) }
    }

    /// `keep` moves the copy that is there now to the shelf of earlier copies first.
    func write(slot: Int, text: String, keep: Bool) throws {
        let data = Data(text.utf8)
        guard data.count <= Self.largest else { throw Problem.tooBig }
        let now = try url(slot, 0)
        if keep, let old = try? Data(contentsOf: now), old != data {
            for copy in stride(from: Self.earlierCopies, to: 1, by: -1) {
                let from = try url(slot, copy - 1)
                if let earlier = try? Data(contentsOf: from) {
                    try write(earlier, to: url(slot, copy))
                }
            }
            try write(old, to: url(slot, 1))
        }
        try write(data, to: now)
    }

    func wipe(slot: Int) throws {
        for copy in 0...Self.earlierCopies {
            let file = try url(slot, copy)
            if files.fileExists(atPath: file.path) { try files.removeItem(at: file) }
        }
    }

    /// A career that could not be read is set aside instead of thrown away.
    func keepDamaged(slot: Int, text: String) throws {
        guard (1...3).contains(slot) else { throw Problem.badSlot }
        try write(Data(text.utf8.prefix(Self.largest)), to: folder.appendingPathComponent("damaged-\(slot).txt"))
    }

    private func write(_ data: Data, to file: URL) throws {
        try data.write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }
}
