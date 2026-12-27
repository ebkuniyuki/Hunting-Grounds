import UIKit
import WebKit
import Capacitor

/// Shows the game and gives it the GameHost helper before the page loads.
final class GameViewController: CAPBridgeViewController {
    private let host = GameHost()
    private let backdrop = UIColor(red: 0x16 / 255, green: 0x21 / 255, blue: 0x1b / 255, alpha: 1)

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(host)
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = backdrop
        guard let webView else { return }
        webView.backgroundColor = backdrop
        webView.allowsBackForwardNavigationGestures = false
        webView.scrollView.backgroundColor = backdrop
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
    }

    // The walking stick sits near the bottom edge: ask for a second swipe before leaving the game.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.top, .bottom] }
}
