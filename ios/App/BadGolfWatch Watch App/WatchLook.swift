// Bad Golf Watch — v2295: the shared look (colors, sizes, small pieces) for the redesigned
// screens. Nothing in this file touches scores, the phone link, GPS or the workout session.

import SwiftUI
#if os(watchOS)
import WatchKit
#endif

/// A light tap on the wrist.
@MainActor func wristTap() {
    #if os(watchOS)
    WKInterfaceDevice.current().play(.click)
    #endif
}

@MainActor enum Look {
    static let tile   = Color(red: 0x21/255, green: 0x32/255, blue: 0x44/255)
    static let panel  = Color(red: 6/255, green: 14/255, blue: 22/255).opacity(0.88)
    static let action = Color(red: 0x24/255, green: 0x70/255, blue: 0xbd/255)      // white text on it
    static let good   = Color(red: 0x4a/255, green: 0xde/255, blue: 0x80/255)
    static let bad    = Color(red: 1.0, green: 0x80/255, blue: 0x95/255)
    static let soft   = Color(red: 0xc3/255, green: 0xce/255, blue: 0xdb/255)      // quiet text
    static let line   = Color(red: 0x2b/255, green: 0x3b/255, blue: 0x4c/255)
    static let onBlue = Color(red: 0x06/255, green: 0x20/255, blue: 0x3a/255)      // text on light blue
    static let onGood = Color(red: 0x06/255, green: 0x23/255, blue: 0x0f/255)      // text on green
    static let grass  = Color(red: 0x1d/255, green: 0x4a/255, blue: 0x2b/255)      // behind the photo while it loads
    static let page   = Color(red: 5/255, green: 17/255, blue: 17/255)

    /// 1.0 on a 46 mm watch, about 0.78 on the smallest one we support (40 mm).
    static let k: CGFloat = {
        #if os(watchOS)
        let w = WKInterfaceDevice.current().screenBounds.width
        return min(1.08, max(0.76, w / 208))
        #else
        return 1
        #endif
    }()
    static func s(_ v: CGFloat) -> CGFloat { (v * k).rounded() }
    /// Text never drops under 12 points.
    static func font(_ v: CGFloat, _ weight: Font.Weight = .bold) -> Font {
        .system(size: max(12, v * (k + 1) / 2), weight: weight)
    }
    static func number(_ v: CGFloat) -> Font {
        .system(size: max(12, v * k), weight: .heavy, design: .rounded)
    }

    private static let people: [Color] = [
        Color(red: 0x0f/255, green: 0x7f/255, blue: 0x86/255), Color(red: 0x7c/255, green: 0x4f/255, blue: 0xc4/255),
        Color(red: 0x2f/255, green: 0x6f/255, blue: 0xb0/255), Color(red: 0xb4/255, green: 0x49/255, blue: 0x1f/255),
        Color(red: 0x2f/255, green: 0x7d/255, blue: 0x3f/255), Color(red: 0xa8/255, green: 0x3a/255, blue: 0x72/255)
    ]
    static func person(_ i: Int) -> Color { people[abs(i) % people.count] }
    static func units(_ v: Double) -> Color { v > 0.004 ? good : (v < -0.004 ? bad : Color.white) }
}

/// Every button on the new screens: the whole shape can be tapped, at least 44 points tall
/// unless a taller one is asked for (v1501: small targets were the "tap it several times" bug).
struct TileButtonStyle: ButtonStyle {
    var fill: Color = Look.tile
    var text: Color = .white
    var height: CGFloat = 44
    var radius: CGFloat = 16

    func makeBody(configuration: Configuration) -> some View {
        TileFace(label: configuration.label, pressed: configuration.isPressed,
                 fill: fill, text: text, height: max(height, 38), radius: radius)
    }

    private struct TileFace<L: View>: View {
        let label: L
        let pressed: Bool
        let fill: Color
        let text: Color
        let height: CGFloat
        let radius: CGFloat
        @Environment(\.isEnabled) private var isEnabled
        var body: some View {
            label
                .foregroundStyle(text)
                .frame(maxWidth: .infinity, minHeight: height)
                .background(fill, in: RoundedRectangle(cornerRadius: radius))
                .contentShape(Rectangle())
                .opacity(pressed ? 0.6 : (isEnabled ? 1 : 0.55))
        }
    }
}

/// Initials in a colored circle.
struct Avatar: View {
    let name: String
    let index: Int
    var size: CGFloat = 27
    private var initials: String {
        let words = name.split(separator: " ")
        if words.count >= 2, let a = words.first?.first, let b = words.last?.first {
            return (String(a) + String(b)).uppercased()
        }
        return String(name.prefix(2)).uppercased()
    }
    var body: some View {
        Text(initials.isEmpty ? "?" : initials)
            .font(.system(size: size * 0.42, weight: .heavy))
            .foregroundStyle(Color.white)
            .frame(width: size, height: size)
            .background(Look.person(index), in: Circle())
            .accessibilityHidden(true)
    }
}

/// A score the way the phone's card marks it: circle under par, square over par.
struct ScoreMark: View {
    let strokes: Int?
    let par: Int?
    var size: CGFloat = 28
    private var diff: Int { (strokes ?? 0) - (par ?? (strokes ?? 0)) }
    private var tint: Color { diff < 0 ? Look.good : (diff > 1 ? Look.bad : Color.white) }
    var body: some View {
        ZStack {
            if let n = strokes {
                if diff < 0 {
                    Circle().stroke(Look.good, lineWidth: 1.5)
                } else if diff > 0 {
                    RoundedRectangle(cornerRadius: 6).stroke(diff > 1 ? Look.bad : Look.soft, lineWidth: 1.5)
                }
                Text(String(n))
                    .font(.system(size: size * 0.64, weight: .heavy, design: .rounded))
                    .monospacedDigit()
                    .foregroundStyle(tint)
            } else {
                RoundedRectangle(cornerRadius: 7)
                    .stroke(Look.soft.opacity(0.7), style: StrokeStyle(lineWidth: 1.5, dash: [3, 3]))
            }
        }
        .frame(width: size, height: size)
        .accessibilityElement()
        .accessibilityLabel(strokes.map { String($0) } ?? "No score")
    }
}

/// A dark card that holds rows.
struct CardBox<Content: View>: View {
    @ViewBuilder var content: () -> Content
    var body: some View {
        VStack(spacing: 0) { content() }
            .padding(.horizontal, Look.s(9))
            .padding(.vertical, 2)
            .background(Look.panel, in: RoundedRectangle(cornerRadius: 18))
    }
}

/// The thin rule between two rows.
struct RowLine: View {
    var body: some View { Rectangle().fill(Look.line).frame(height: 1) }
}

extension View {
    /// The dark page behind every list screen.
    func watchPage() -> some View { self.background(Look.page.ignoresSafeArea()) }
    /// The small title beside the clock, so it never takes a row of its own.
    func inlineTitle(_ t: String) -> some View {
        self.navigationTitle(t).navigationBarTitleDisplayMode(.inline)
    }
}
