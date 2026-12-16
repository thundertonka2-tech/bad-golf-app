// Bad Golf Watch — Connection (Tools > Connection)
// Is the phone in reach, is GPS good, is the workout session holding the app on, and has
// every score been sent. Read-only apart from "Send now", which is the same flush the app
// already runs on its own.

import SwiftUI
import CoreLocation

struct StatusView: View {
    @EnvironmentObject var store: RoundStore
    @EnvironmentObject var loc: LocationManager
    @ObservedObject private var workout = WorkoutSessionManager.shared
    @ObservedObject private var phone = WatchConnectivityManager.shared

    var body: some View {
        ScrollView {
            VStack(spacing: 7) {
                CardBox {
                    row("Phone", phone.isReachable ? "Connected" : "Out of range", good: phone.isReachable)
                    RowLine()
                    row("GPS", gpsText, good: !loc.acquiring && loc.accuracyGood)
                    RowLine()
                    // v1277: the workout session is what keeps the app and its GPS running
                    // with the wrist down. "No" here explains "it keeps dropping out".
                    row("Stays on", workout.active ? "Yes" : "No", good: workout.active)
                    RowLine()
                    row("Scores", syncText, good: allSent)
                }
                Button {
                    WatchConnectivityManager.shared.requestRound()
                    Task { await store.flush() }
                    wristTap()
                } label: { Text("Send now").font(Look.font(15, .heavy)) }
                    .buttonStyle(TileButtonStyle(fill: Look.action))
                NavigationLink { GpsDetailsView() } label: { Text("GPS details").font(Look.font(14)) }
                    .buttonStyle(TileButtonStyle())
            }
            .padding(.horizontal, 6)
        }
        .watchPage()
        .inlineTitle("Connection")
    }

    private func row(_ k: String, _ v: String, good: Bool) -> some View {
        HStack(spacing: 6) {
            Text(k).font(Look.font(15))
            Spacer(minLength: 4)
            Text(v).font(Look.font(14, .heavy)).foregroundStyle(good ? Look.good : Color.badGolfAmber)
        }
        .lineLimit(1).minimumScaleFactor(0.8)
        .frame(minHeight: Look.s(35))
    }
    private var gpsText: String { loc.acquiring ? "Looking" : (loc.accuracyGood ? "Good" : "Weak") }
    private var allSent: Bool {
        switch store.syncState {
        case .idle, .synced: return true
        default:             return false
        }
    }
    private var syncText: String {
        switch store.syncState {
        case .idle, .synced: return "All sent"
        case .syncing:       return "Sending"
        case .queued(let n): return "\(n) waiting"
        case .error(let m):  return m
        }
    }
}

/// The raw numbers behind the yardage, for a screenshot when a distance looks wrong
/// (this was the "?" on the old yardage page).
struct GpsDetailsView: View {
    @EnvironmentObject var store: RoundStore
    @EnvironmentObject var loc: LocationManager

    var body: some View {
        let l = loc.location
        let g = store.hole?.mid
        let d = distances
        ScrollView {
            VStack(alignment: .leading, spacing: 3) {
                Text("Hole \(store.currentHole) of \(store.holeCount), par \(store.par.map(String.init) ?? "?")")
                Text("Mapped: \(confidenceText)")
                Text("GPS: \(loc.acquiring ? "looking" : (loc.accuracyGood ? "good" : "weak"))")
                Text("Accuracy: \(l.map { String(format: "%.0f m", $0.horizontalAccuracy) } ?? "none")")
                Text("Age: \(l.map { String(format: "%.0f s", Date().timeIntervalSince($0.timestamp)) } ?? "none")")
                Text("Me: \(l.map { String(format: "%.5f, %.5f", $0.coordinate.latitude, $0.coordinate.longitude) } ?? "none")")
                Text("Green: \(g.map { String(format: "%.5f, %.5f", $0.lat, $0.lng) } ?? "none")")
                Text("Center \(yd(d?.center)), front \(yd(d?.front)), back \(yd(d?.back))")
                Text("App: \(version)")
            }
            .font(Look.font(13, .semibold))
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 10)
        }
        .watchPage()
        .inlineTitle("GPS")
    }
    private var distances: Geo.Distances? {
        guard let l = loc.location, let h = store.hole else { return nil }
        return Geo.distances(from: l, hole: h)
    }
    private func yd(_ v: Int?) -> String { v.map(String.init) ?? "?" }
    private var version: String {
        let i = Bundle.main.infoDictionary
        let v = i?["CFBundleShortVersionString"] as? String ?? "?"
        let b = i?["CFBundleVersion"] as? String ?? "?"
        return "\(v) (\(b))"
    }
    private var confidenceText: String {
        guard let c = store.hole?.confidence else { return "no hole yet" }
        switch c {
        case .full:       return "front, center, back"
        case .centerOnly: return "center only"
        case .none:       return "no"
        }
    }
}
