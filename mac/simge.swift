// Clue simgesi: gece mavisi zemin, ip yumağı, ucunda düğüm (clew = ip yumağı). Kullanım: swift simge.swift cikti.png
import Cocoa
let r = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: 1024, pixelsHigh: 1024, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: r)
func renk(_ hex: Int, _ a: CGFloat = 1) -> NSColor { NSColor(srgbRed: CGFloat(hex >> 16 & 255) / 255, green: CGFloat(hex >> 8 & 255) / 255, blue: CGFloat(hex & 255) / 255, alpha: a) }
func yol(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ c: CGFloat) -> NSBezierPath { NSBezierPath(roundedRect: NSRect(x: x, y: y, width: w, height: h), xRadius: c, yRadius: c) }
func golge(_ b: CGFloat, _ y: CGFloat, _ a: CGFloat, _ is_: () -> Void) {
    NSGraphicsContext.saveGraphicsState(); let g = NSShadow(); g.shadowBlurRadius = b; g.shadowOffset = NSSize(width: 0, height: y); g.shadowColor = NSColor.black.withAlphaComponent(a); g.set(); is_(); NSGraphicsContext.restoreGraphicsState()
}
let zemin = yol(100, 100, 824, 824, 188)
golge(24, -10, 0.35) { renk(0x1B1E2B).setFill(); zemin.fill() }
NSGradient(colors: [renk(0x4A5170), renk(0x23273A), renk(0x14161F)])!.draw(in: zemin, angle: -70)
renk(0xFFFFFF, 0.16).setStroke(); let kenar = yol(103, 103, 818, 818, 185); kenar.lineWidth = 5; kenar.stroke()
// ip: koyu kenar, dolgu, ışık. Üç geçişte çizilince iplik gibi durur.
func ip(_ p: NSBezierPath, _ g: CGFloat) {
    p.lineCapStyle = .round; p.lineJoinStyle = .round
    renk(0x8A4B00).setStroke(); p.lineWidth = g + 12; p.stroke()
    renk(0xFFC02E).setStroke(); p.lineWidth = g; p.stroke()
    renk(0xFFE79A, 0.85).setStroke(); p.lineWidth = g * 0.26; p.stroke()
}
let m = NSPoint(x: 462, y: 574), R: CGFloat = 252
// yumaktan çıkan ipin ucu: labirentten çıkış, sonunda düğüm
let uc = NSBezierPath(); uc.move(to: NSPoint(x: 560, y: 348))
uc.curve(to: NSPoint(x: 330, y: 238), controlPoint1: NSPoint(x: 470, y: 300), controlPoint2: NSPoint(x: 330, y: 330))
uc.curve(to: NSPoint(x: 742, y: 262), controlPoint1: NSPoint(x: 330, y: 130), controlPoint2: NSPoint(x: 590, y: 190))
golge(26, -12, 0.45) { ip(uc, 36) }
ip(uc, 36)
golge(50, -24, 0.5) { renk(0x8A4B00).setFill(); NSBezierPath(ovalIn: NSRect(x: m.x - R, y: m.y - R, width: 2 * R, height: 2 * R)).fill() }
NSGraphicsContext.saveGraphicsState()
NSBezierPath(ovalIn: NSRect(x: m.x - R, y: m.y - R, width: 2 * R, height: 2 * R)).addClip()
// her sargı: açı, bant aralığı, kavis
for (aci, bas, son, kavis) in [(28, -240, 260, 70), (-48, -118, 96, -60), (82, 40, 200, 80)] as [(CGFloat, CGFloat, CGFloat, CGFloat)] {
    let t = NSAffineTransform(); t.translateX(by: m.x, yBy: m.y); t.rotate(byDegrees: aci)
    var d = bas
    while d <= son {
        let p = NSBezierPath(); p.move(to: NSPoint(x: -R - 30, y: d - kavis))
        p.curve(to: NSPoint(x: R + 30, y: d - kavis), controlPoint1: NSPoint(x: -R * 0.4, y: d + kavis * 0.5), controlPoint2: NSPoint(x: R * 0.4, y: d + kavis * 0.5))
        ip(t.transform(p), 38); d += 50
    }
}
NSGradient(colors: [renk(0xFFFFFF, 0.28), renk(0xFFFFFF, 0), renk(0x5A2A00, 0.42)], atLocations: [0, 0.45, 1], colorSpace: .sRGB)!.draw(fromCenter: NSPoint(x: m.x - 90, y: m.y + 110), radius: 0, toCenter: NSPoint(x: m.x - 20, y: m.y + 20), radius: R * 1.16, options: [.drawsAfterEndingLocation])
NSGraphicsContext.restoreGraphicsState()
golge(34, -12, 0.5) { renk(0xFFFFFF).setFill(); NSBezierPath(ovalIn: NSRect(x: 690, y: 214, width: 120, height: 120)).fill() }
renk(0xE0673C).setFill(); NSBezierPath(ovalIn: NSRect(x: 718, y: 242, width: 64, height: 64)).fill()
try! r.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: CommandLine.arguments[1]))
