// Clue penceresi: yerel sunucuyu başlatır, sayfayı gösterir, kapanınca sunucuyu durdurur.
import Cocoa
import WebKit
import UniformTypeIdentifiers

let kok = Bundle.main.object(forInfoDictionaryKey: "DefterKok") as! String
let gomuluNode = Bundle.main.object(forInfoDictionaryKey: "DefterNode") as! String
let port = 8791
let gunluk = NSHomeDirectory() + "/Library/Logs/Clue.log"

func nodeBul() -> String? {
    let fm = FileManager.default
    let nvm = NSHomeDirectory() + "/.nvm/versions/node"
    let surumler = ((try? fm.contentsOfDirectory(atPath: nvm)) ?? []).sorted { $0.compare($1, options: .numeric) == .orderedDescending }.map { "\(nvm)/\($0)/bin/node" }
    return ([gomuluNode] + surumler + ["/opt/homebrew/bin/node", "/usr/local/bin/node"]).first { fm.isExecutableFile(atPath: $0) }
}

final class Uygulama: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler, NSToolbarDelegate, NSWindowDelegate, NSMenuItemValidation {
    var pencere: NSWindow!, web: WKWebView!, sunucu: Process?
    var ogeler: [String: NSToolbarItem] = [:], hal: [String: Any] = [:]

    func applicationDidFinishLaunching(_ n: Notification) {
        menu()
        let ayar = WKWebViewConfiguration(); ayar.userContentController.add(self, name: "defter")
        web = WKWebView(frame: .zero, configuration: ayar)
        web.uiDelegate = self; web.navigationDelegate = self
        web.setValue(false, forKey: "drawsBackground"); web.underPageBackgroundColor = .clear
        web.allowsBackForwardNavigationGestures = true
        pencere = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1400, height: 880), styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
        pencere.title = "Clue"; pencere.titlebarAppearsTransparent = true; pencere.titlebarSeparatorStyle = .none
        pencere.minSize = NSSize(width: 900, height: 600); pencere.delegate = self
        let cubuk = NSToolbar(identifier: "defter"); cubuk.delegate = self; cubuk.displayMode = .iconOnly; cubuk.allowsUserCustomization = false
        pencere.toolbar = cubuk; pencere.toolbarStyle = .unified
        let cam = NSVisualEffectView(); cam.material = .sidebar; cam.blendingMode = .behindWindow; cam.state = .followsWindowActiveState
        pencere.contentView = cam; web.frame = cam.bounds; web.autoresizingMask = [.width, .height]; cam.addSubview(web)
        pencere.center(); pencere.setFrameAutosaveName("defter"); pencere.makeKeyAndOrderFront(nil)
        baslat(); yukle(Date())
        NSApp.activate(ignoringOtherApps: true)
    }
    // ---------- araç çubuğu: düğmeler sayfadaki window.defter(...) işlevini çağırır ----------
    let dugmeler: [(id: String, simge: String, ad: String)] = [("yan", "sidebar.leading", "Kenar çubuğu"), ("geri", "chevron.left", "Geri"), ("ileri", "chevron.right", "İleri"), ("ara", "magnifyingglass", "Ara veya git (⌘K)"), ("yeni", "square.and.pencil", "Yeni dosya (⌘N)"), ("sohbet", "bubble.left.and.text.bubble.right", "Claude'a sor (⌥⌘C)")]
    func toolbarAllowedItemIdentifiers(_ t: NSToolbar) -> [NSToolbarItem.Identifier] { toolbarDefaultItemIdentifiers(t) }
    func toolbarDefaultItemIdentifiers(_ t: NSToolbar) -> [NSToolbarItem.Identifier] { ["yan", "geri", "ileri"].map { .init($0) } + [.flexibleSpace] + ["ara", "yeni"].map { .init($0) } + [.space, .init("sohbet")] }
    func toolbar(_ t: NSToolbar, itemForItemIdentifier k: NSToolbarItem.Identifier, willBeInsertedIntoToolbar w: Bool) -> NSToolbarItem? {
        guard let d = dugmeler.first(where: { $0.id == k.rawValue }) else { return nil }
        let o = NSToolbarItem(itemIdentifier: k)
        o.image = NSImage(systemSymbolName: d.simge, accessibilityDescription: d.ad); o.label = d.ad; o.toolTip = d.ad; o.isBordered = true
        o.target = self; o.action = #selector(dugme(_:)); o.autovalidates = false; o.isNavigational = ["yan", "geri", "ileri"].contains(d.id)
        ogeler[d.id] = o; return o
    }
    @objc func dugme(_ o: NSToolbarItem) { cagir(o.itemIdentifier.rawValue) }
    @objc func menuden(_ o: NSMenuItem) { cagir(o.representedObject as! String) }
    func cagir(_ ne: String) { web.evaluateJavaScript("window.defter && window.defter('\(ne)')") }
    func validateMenuItem(_ o: NSMenuItem) -> Bool { (o.representedObject as? String).map { hal[$0] as? Bool ?? true } ?? true }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.host == "localhost", let h = m.body as? [String: Any] else { return }
        hal = h; pencere.title = h["baslik"] as? String ?? "Clue"; pencere.subtitle = h["alt"] as? String ?? ""
        for (k, o) in ogeler { o.isEnabled = h[k] as? Bool ?? true }
        olc()
    }
    // araç çubuğunun boyu: sayfa altından başlar
    func olc() { let y = pencere.frame.height - pencere.contentLayoutRect.height; web.evaluateJavaScript("document.documentElement.style.setProperty('--tb','\(Int(max(8, y)))px')") }
    func windowDidResize(_ n: Notification) { olc() }
    func windowDidEnterFullScreen(_ n: Notification) { olc() }
    func windowDidExitFullScreen(_ n: Notification) { olc() }

    func baslat() {
        guard let node = nodeBul() else { return }
        let p = Process(); p.executableURL = URL(fileURLWithPath: node)
        p.arguments = [kok + "/server.mjs"]; p.currentDirectoryURL = URL(fileURLWithPath: kok)
        FileManager.default.createFile(atPath: gunluk, contents: nil)
        if let f = FileHandle(forWritingAtPath: gunluk) { p.standardOutput = f; p.standardError = f }
        try? p.run(); sunucu = p      // port doluysa kendisi kapanır, açık olan sunucu kullanılır
    }
    func yukle(_ ilk: Date) {
        let u = URL(string: "http://localhost:\(port)/?mac=1")!
        var r = URLRequest(url: u); r.timeoutInterval = 2
        URLSession.shared.dataTask(with: r) { _, y, _ in DispatchQueue.main.async {
            if (y as? HTTPURLResponse)?.statusCode == 200 { self.web.load(URLRequest(url: u)) }
            else if Date().timeIntervalSince(ilk) < 60 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { self.yukle(ilk) } }
            else { self.web.loadHTMLString("<body style='font:15px -apple-system;padding:80px;color:gray'>Clue açılamadı. Node kurulu mu, klasör yerinde mi bak: \(kok)<br>Ayrıntı: \(gunluk)</body>", baseURL: nil) }
        } }.resume()
    }
    func applicationWillTerminate(_ n: Notification) { sunucu?.terminate() }
    func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { true }
    // dış bağlantılar tarayıcıda açılır
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url, ["http", "https", "mailto"].contains(u.scheme ?? "") { NSWorkspace.shared.open(u) }
        return nil
    }
    // sayfadaki "Resim seç" düğmesi
    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping ([URL]?) -> Void) {
        let o = NSOpenPanel(); o.allowedContentTypes = [.image]; o.prompt = "Seç"
        o.beginSheetModal(for: pencere) { h($0 == .OK ? o.urls : nil) }
    }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler h: @escaping (WKNavigationActionPolicy) -> Void) {
        h(a.request.url?.host == "localhost" || a.request.url?.scheme == "about" ? .allow : .cancel)
    }
    func menu() {
        let ana = NSMenu()
        func ekle(_ ad: String, _ o: [(String, Selector, String)]) {
            let ust = NSMenuItem(), m = NSMenu(title: ad); ust.submenu = m; ana.addItem(ust)
            for (b, s, k) in o { m.addItem(NSMenuItem(title: b, action: s, keyEquivalent: k)) }
        }
        func sayfa(_ m: NSMenu, _ b: String, _ ne: String, _ k: String, _ mod: NSEvent.ModifierFlags = .command) {
            let o = NSMenuItem(title: b, action: #selector(menuden(_:)), keyEquivalent: k); o.keyEquivalentModifierMask = mod; o.target = self; o.representedObject = ne; m.addItem(o)
        }
        ekle("Clue", [("Clue Hakkında", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), ""), ("Gizle", #selector(NSApplication.hide(_:)), "h"), ("Clue'dan Çık", #selector(NSApplication.terminate(_:)), "q")])
        ekle("Dosya", []); sayfa(ana.items[1].submenu!, "Yeni Dosya", "yeni", "n")
        ana.items[1].submenu!.addItem(.separator()); ana.items[1].submenu!.addItem(NSMenuItem(title: "Kapat", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w"))
        ekle("Düzen", [("Geri Al", Selector(("undo:")), "z"), ("Yinele", Selector(("redo:")), "Z"), ("Kes", #selector(NSText.cut(_:)), "x"), ("Kopyala", #selector(NSText.copy(_:)), "c"), ("Yapıştır", #selector(NSText.paste(_:)), "v"), ("Tümünü Seç", #selector(NSText.selectAll(_:)), "a")])
        ekle("Git", []); let g = ana.items[3].submenu!
        sayfa(g, "Ara veya Git", "ara", "k"); g.addItem(.separator()); sayfa(g, "Genel Bakış", "genel", "1"); sayfa(g, "Harita", "harita", "2"); g.addItem(.separator()); sayfa(g, "Geri", "geri", "["); sayfa(g, "İleri", "ileri", "]")
        ekle("Görünüm", [("Yenile", #selector(WKWebView.reload(_:)), "r"), ("Tam Ekran", #selector(NSWindow.toggleFullScreen(_:)), "f")]); let v = ana.items[4].submenu!
        v.items[1].keyEquivalentModifierMask = [.command, .control]; v.addItem(.separator())
        sayfa(v, "Kenar Çubuğu", "yan", "s", [.command, .control]); sayfa(v, "Claude'a Sor", "sohbet", "c", [.command, .option])
        ekle("Pencere", [("Küçült", #selector(NSWindow.performMiniaturize(_:)), "m"), ("Büyüt", #selector(NSWindow.performZoom(_:)), "")]); NSApp.windowsMenu = ana.items[5].submenu
        NSApp.mainMenu = ana
    }
}
let app = NSApplication.shared, d = Uygulama()
app.delegate = d; app.setActivationPolicy(.regular); app.run()
