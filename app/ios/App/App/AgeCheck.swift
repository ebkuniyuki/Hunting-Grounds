import UIKit
import DeclaredAgeRange

/// Asks iOS for the player's age group in places where a law tells apps to. iOS knows those places, so there is no list of them here.
/// iOS answers with a range such as 13 to 15, never with a birthday. The game uses it for its paid page (dev/src/packs.js).
/// Nothing is stored and nothing is sent: iOS is asked again at every start.
enum AgeCheck {
    /// state: free (no law asks for it here, or this iOS cannot tell), shared (with the range), declined, or none (iOS gave no answer).
    @MainActor
    static func ask(over screen: UIViewController) async -> [String: Any] {
        guard #available(iOS 26.2, *) else { return ["state": "free"] }
        do {
            guard try await AgeRangeService.shared.isEligibleForAgeFeatures else { return ["state": "free"] }
            let answer = try await AgeRangeService.shared.requestAgeRange(ageGates: 13, 18, in: screen)
            guard case .sharing(let range) = answer else { return ["state": "declined"] }
            var told: [String: Any] = ["state": "shared"]
            if let from = range.lowerBound { told["from"] = from }
            if let to = range.upperBound { told["to"] = to }
            return told
        } catch {
            return ["state": "none"]
        }
    }
}
