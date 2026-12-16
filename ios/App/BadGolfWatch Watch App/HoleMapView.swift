// Bad Golf Watch — v1911 Phase 2: the phone's GPS screen on the wrist.
//
// v2295 (look C, approved 12/16): this is now also the yardage page. The old DistanceView
// moved in here whole: center / front / back from the watch's own GPS, plays-as and club,
// wind, the last reading held through a GPS drop, and the weather refresh. Its GPS
// troubleshooting panel is under Tools > Connection > GPS details.
//
//   * Satellite hole map (Esri World Imagery — the phone's own map source), turned
//     tee-up like the phone, with the hole, the aim line and today's pin on top.
//   * Tap anywhere to aim there ("to target" + "target to pin", plays-as, a club);
//     tap the target again to go back to the automatic aim (the phone's rule).
//   * Crown zooms.
//   * Distance arcs (Yards / Clubs) + the miss ring — only when the player turned arcs
//     on in their phone profile, exactly like the phone.
//   * Green view: outline + slope colours (red up, blue down, green level) measured
//     from the pin, and moving today's pin for the group — tap, nudge with the crown,
//     then "Set pin" to confirm. Only on courses where every green has its slope.
//   * Mark shot (when Track Shot is on in their phone profile) and Est. Drive.
//   * The rest of the group as dots, when they share their location.
//
// All the maths lives in GolfGeometry.swift (tested on Linux). This file only draws.

import SwiftUI
import Combine   // v1912b: TileCache is an ObservableObject with @Published — Xcode 16 needs the explicit import (Codemagic build 557)
import CoreLocation
#if canImport(UIKit)
import UIKit
#endif
#if os(watchOS)
import WatchKit
#endif

// MARK: - Esri tiles (memory + disk cache)

@MainActor
final class TileCache: ObservableObject {
    static let shared = TileCache()
    @Published private(set) var version = 0

    private var mem: [String: UIImage] = [:]
    private var order: [String] = []                // oldest first (a decoded tile is ~256 KB)
    private var inflight: Set<String> = []
    // no URL cache: tiles are already kept on disk below
    private let session: URLSession = {
        let c = URLSessionConfiguration.default
        c.urlCache = nil
        c.requestCachePolicy = .reloadIgnoringLocalCacheData
        c.timeoutIntervalForRequest = 15
        return URLSession(configuration: c)
    }()
    private var failedAt: [String: Date] = [:]
    private let dir: URL? = {
        guard let base = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first else { return nil }
        let d = base.appendingPathComponent("esri", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }()

    private init() { pruneDisk() }

    func image(z: Int, x: Int, y: Int) -> UIImage? {
        let key = "\(z)_\(x)_\(y)"
        if let i = mem[key] { return i }
        if let d = dir, let data = try? Data(contentsOf: d.appendingPathComponent(key + ".jpg")), let i = UIImage(data: data) {
            remember(key, i); return i
        }
        fetch(key, z: z, x: x, y: y)
        return nil
    }

    private func remember(_ key: String, _ i: UIImage) {
        if mem[key] == nil { order.append(key) }
        mem[key] = i
        while order.count > 48 { mem.removeValue(forKey: order.removeFirst()) }
    }

    private func fetch(_ key: String, z: Int, x: Int, y: Int) {
        guard !inflight.contains(key) else { return }
        if let f = failedAt[key], Date().timeIntervalSince(f) < 30 { return }   // offline: don't hammer
        guard let u = URL(string: MapMath.esriTileURL(z: z, x: x, y: y)) else { return }
        inflight.insert(key)
        Task { @MainActor in
            defer { self.inflight.remove(key) }
            guard let (data, resp) = try? await self.session.data(from: u),
                  let http = resp as? HTTPURLResponse, (200...299).contains(http.statusCode),
                  let img = UIImage(data: data) else { self.failedAt[key] = Date(); return }
            if let d = self.dir { try? data.write(to: d.appendingPathComponent(key + ".jpg")) }
            self.remember(key, img)
            self.version &+= 1
        }
    }

    /// Keep at most two weeks and ~40 MB of tiles on the watch (oldest go first).
    private func pruneDisk() {
        guard let d = dir, let files = try? FileManager.default.contentsOfDirectory(
            at: d, includingPropertiesForKeys: [.contentModificationDateKey, .fileSizeKey]) else { return }
        let cutoff = Date().addingTimeInterval(-14 * 24 * 3600)
        var kept: [(url: URL, date: Date, size: Int)] = []
        for f in files {
            let v = try? f.resourceValues(forKeys: [.contentModificationDateKey, .fileSizeKey])
            let m = v?.contentModificationDate ?? .distantPast
            if m < cutoff { try? FileManager.default.removeItem(at: f) }
            else { kept.append((f, m, v?.fileSize ?? 0)) }
        }
        var total = kept.reduce(0) { $0 + $1.size }
        for f in kept.sorted(by: { $0.date < $1.date }) where total > 40_000_000 {
            try? FileManager.default.removeItem(at: f.url)
            total -= f.size
        }
    }
}

private func cg(_ p: XY) -> CGPoint { CGPoint(x: p.x, y: p.y) }

/// v1943: the phone shows slope on the hole map from this zoom (gps-green-slope minzoom).
private let slopeMinZoom = 16.3

/// v1943: slope colours inside a green - one painter for the Map page and green view.
/// A green is tiny, so the projection is affine across it: project the NW corner and one
/// cell east / south once, then every corner is o + i·u + j·v. Cells are grouped so each
/// painted block is at least `minBlockPt` on screen and at most `maxCells` blocks are drawn
/// (keeps a redraw light on the wrist). `ctx` should already be clipped to the green.
private func paintSlope(_ ctx: GraphicsContext, grid: ElevGrid, pinZ: Double, frame f: MapFrame,
                        cb: Bool, minBlockPt: Double, maxCells: Int) {
    guard grid.w > 0, grid.h > 0, grid.bbox.count == 4 else { return }
    let dLng = (grid.bbox[2] - grid.bbox[0]) / Double(grid.w)
    let dLat = (grid.bbox[3] - grid.bbox[1]) / Double(grid.h)
    let o = f.screen(GeoPoint(lng: grid.bbox[0], lat: grid.bbox[3]))
    let e = f.screen(GeoPoint(lng: grid.bbox[0] + dLng, lat: grid.bbox[3]))
    let s1 = f.screen(GeoPoint(lng: grid.bbox[0], lat: grid.bbox[3] - dLat))
    let ux = e.x - o.x, uy = e.y - o.y, vx = s1.x - o.x, vy = s1.y - o.y
    let uLen: Double = (ux * ux + uy * uy).squareRoot()
    let vLen: Double = (vx * vx + vy * vy).squareRoot()
    let cellPt: Double = max(0.01, min(uLen, vLen))
    var step = max(1, Int((minBlockPt / cellPt).rounded(.up)))
    func blocks(_ st: Int) -> Int { ((grid.w + st - 1) / st) * ((grid.h + st - 1) / st) }
    while blocks(step) > maxCells { step += 1 }
    func corner(_ i: Int, _ j: Int) -> CGPoint {
        CGPoint(x: o.x + Double(i) * ux + Double(j) * vx, y: o.y + Double(i) * uy + Double(j) * vy)
    }
    var j = 0
    while j < grid.h {
        var i = 0
        while i < grid.w {
            // a block takes its centre-most cell's height
            let ci = min(grid.w - 1, i + step / 2), cj = min(grid.h - 1, j + step / 2)
            if let z = grid.zAt(ci, cj) {
                let c = SlopeColor.rgb(cellZ: z, pinZ: pinZ, cb: cb)
                var cell = Path()
                cell.addLines([corner(i, j), corner(i + step, j), corner(i + step, j + step), corner(i, j + step)])
                cell.closeSubpath()
                ctx.fill(cell, with: .color(Color(red: c.r, green: c.g, blue: c.b)))
            }
            i += step
        }
        j += step
    }
}
private func gp(_ c: CLLocation?) -> GeoPoint? { c.map { GeoPoint(lng: $0.coordinate.longitude, lat: $0.coordinate.latitude) } }
@MainActor private func buzz() { wristTap() }

private struct PendingShot: Identifiable {
    let id = UUID()
    var result: ShotResult
}

/// Everything one frame of the map needs, worked out once per render.
private struct MapModel {
    var frame: MapFrame
    var hole: Hole
    var holeNo: Int
    var par: Int?
    var ball: GeoPoint
    var player: GeoPoint?
    var target: GeoPoint
    var targetIsAuto: Bool
    var pin: GeoPoint
}

// MARK: - The yardage + map page

struct HoleMapView: View {
    @EnvironmentObject var store: RoundStore
    @EnvironmentObject var loc: LocationManager
    @EnvironmentObject var weather: WeatherService
    @EnvironmentObject var greens: GreenStore
    @ObservedObject private var tiles = TileCache.shared
    @Environment(\.isLuminanceReduced) private var wristDown
    var goToScoring: () -> Void

    @State private var manualTarget: GeoPoint?
    @State private var manualHole = 0
    @State private var zoomAdj: Double = 0
    @State private var arcsMode = 0                 // 0 off · 1 yards · 2 clubs
    @State private var showTools = false
    @State private var showHoles = false
    @State private var shotStart: GeoPoint?
    @State private var shotAim: GeoPoint?
    @State private var pendingShot: PendingShot?
    @State private var gpsOld = false               // no good fix for a minute

    private var gps: GpsInfo? { store.round?.gps }
    private var greensOn: Bool { greens.live && (gps?.greenView ?? true) }

    // ---- Yardage (moved from DistanceView, same rules) ------------------------
    private var distances: Geo.Distances? {
        guard let l = loc.location, let h = store.hole else { return nil }
        return Geo.distances(from: l, hole: h)
    }
    // Last-known yardage fallback (Kevin, June 2026): when the live fix drops, hold the
    // last good distance for the CURRENT hole instead of snapping to a dash. Keyed to the
    // hole so a number from another hole never shows.
    struct LastKnownDistance { var hole: Int; var dist: Geo.Distances }
    @State private var lastKnown: LastKnownDistance?

    private var shownDistances: Geo.Distances? {
        if let d = distances, d.center != nil { return d }
        if let lk = lastKnown, lk.hole == store.currentHole, lk.dist.center != nil { return lk.dist }
        return distances
    }
    private var showingLastKnown: Bool {
        if shownDistances?.center == nil { return false }
        return distances?.center == nil || gpsOld
    }
    // Computed from the RECEIVED location so it isn't a render behind the @Published update.
    private func cacheDistances(from newLoc: CLLocation?) {
        guard let l = newLoc, let h = store.hole else { return }
        let d = Geo.distances(from: l, hole: h)
        if d.center != nil { lastKnown = LastKnownDistance(hole: store.currentHole, dist: d) }
    }

    private var playerCoord: CLLocationCoordinate2D? { loc.location?.coordinate }
    private var greenCoord: CLLocationCoordinate2D? { store.hole?.mid?.clLocation.coordinate }

    // Plays-like yardage to the green (nil without a center).
    private var greenPlaysLike: Int? {
        Geo.playsLike(
            center: distances?.center,
            player: playerCoord,
            green: greenCoord,
            playerElevationM: weather.playerElevation(near: playerCoord),   // v1943: never a stale height
            greenElevationM: weather.greenElevationM,
            windMph: weather.windMph,
            windDirFromDeg: weather.windDirFrom,
            tempF: weather.tempF
        )
    }

    private func refreshWeather() { weather.refresh(green: greenCoord, player: playerCoord) }

    /// The watchdog in LocationManager asks for a new fix about every 15 s, so a minute with
    /// nothing means GPS really is out, not just that the player is standing still.
    private func fixIsOld(_ l: CLLocation?) -> Bool {
        guard let l = l else { return false }
        return Date().timeIntervalSince(l.timestamp) > 60
    }

    var body: some View {
        GeometryReader { geo in
            ZStack {
                if wristDown {
                    wristDownFace
                } else {
                    page(geo.size)
                }
            }
            .frame(width: geo.size.width, height: geo.size.height)
        }
        .ignoresSafeArea()
        .focusable(true)
        .digitalCrownRotation($zoomAdj, from: -1.5, through: 2.5, by: 0.1,
                              sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
        .onAppear { refreshWeather(); cacheDistances(from: loc.location) }
        .onChange(of: store.currentHole) { _, _ in
            manualTarget = nil; zoomAdj = 0; shotStart = nil; shotAim = nil
            refreshWeather(); cacheDistances(from: loc.location)
        }
        .onChange(of: greenCoord?.latitude) { _, _ in refreshWeather() }
        // A different course: never flash a number measured to the wrong course's green.
        .onChange(of: store.activeCourse?.id) { _, _ in lastKnown = nil }
        .onReceive(loc.$location) { newLoc in
            cacheDistances(from: newLoc)
            weather.refreshPlayer(newLoc?.coordinate)            // v1943: keep the player's height current
            let old = fixIsOld(newLoc)
            if old != gpsOld { gpsOld = old }
        }
        .task {
            while !Task.isCancelled {
                try? await Task.sleep(nanoseconds: 10_000_000_000)
                let old = fixIsOld(loc.location)
                if old != gpsOld { gpsOld = old }
            }
        }
        .sheet(isPresented: $showTools) { tools }
        .sheet(isPresented: $showHoles) { HolePickerView() }
        .sheet(item: $pendingShot) { ps in ClubPickerView(shot: ps.result) { club in
            store.sendShot(ps.result, club: club, hole: store.currentHole,
                           windMph: weather.windMph, windDirFrom: weather.windDirFrom, tempF: weather.tempF)
            pendingShot = nil
        } }
    }

    private var tools: some View {
        ToolsView(
            showGreen: greensOn && greens.greens[store.currentHole] != nil,
            showArcs: gps?.arcs == true && store.hole?.mid != nil,
            showShot: (gps?.trackShot ?? true) && store.hole?.mid != nil,
            canTrack: loc.location != nil,
            onArcs: { arcsMode = 1; showTools = false },
            onTrack: { startShot(); showTools = false })
    }

    @ViewBuilder private func page(_ size: CGSize) -> some View {
        if let m = model(size) {
            Look.grass
            Canvas { ctx, _ in render(ctx, m) }
                .gesture(SpatialTapGesture().onEnded { v in tap(v.location, m) })
            hud(m)
        } else {
            Color.black
            noMap
        }
    }

    // MARK: model

    private func model(_ size: CGSize) -> MapModel? {
        guard let hole = store.hole, let mid = hole.mid, size.width > 40, size.height > 40 else { return nil }
        let h = store.currentHole
        let pin = (greens.live && (gps?.greenPin ?? true)) ? (store.pin(for: h) ?? mid) : mid
        let player = gp(loc.location)
        // On this hole (within 650 y of the green) we range from the player; otherwise
        // from the tee, like the phone before you arrive.
        let onHole = player.map { GeoMath.yards($0, mid) < 650 } ?? false
        let ball = (onHole ? player : nil) ?? hole.tee ?? player ?? mid
        let par = store.parFor(hole: h) ?? hole.par
        let manual = (manualHole == h) ? manualTarget : nil
        let target = manual ?? Aim.auto(ball: ball, pin: pin, par: par, fwc: hole.fwc, layup: hole.layup)
        var pts = [ball, target, pin]
        if let t = hole.tee, !onHole { pts.append(t) }
        if let s0 = shotStart { pts.append(s0) }               // tracking: keep the start in view
        let bearing = GeoMath.meters(ball, mid) > 5 ? GeoMath.bearing(ball, mid)
                    : (hole.tee.map { GeoMath.bearing($0, mid) } ?? 0)
        // room at the top for the hole + time, at the bottom for the yardage panel
        let k = Double(Look.k)
        let bottom: Double = (shotStart == nil ? 106 : 122) * k
        guard var f = MapFrame.fit(pts, bearing: bearing, width: size.width, height: size.height,
                                   pad: 40 * k, padBottom: bottom) else { return nil }
        f.zoom = min(20.2, max(13, f.zoom + zoomAdj))
        return MapModel(frame: f, hole: hole, holeNo: h, par: par, ball: ball, player: player,
                        target: target, targetIsAuto: manual == nil, pin: pin)
    }

    // MARK: drawing

    private func render(_ ctx: GraphicsContext, _ m: MapModel) {
        let f = m.frame
        _ = tiles.version   // redraw when tiles arrive
        // 1) satellite tiles, rotated tee-up
        let t = f.tiles()
        let scale = pow(2, f.zoom - Double(t.z))
        let cw = MapMath.world(f.center, z: Double(t.z))
        var tc = ctx
        tc.translateBy(x: f.width / 2, y: f.height / 2)
        tc.rotate(by: .radians(-f.bearing * .pi / 180))
        tc.scaleBy(x: scale, y: scale)
        for tile in t.tiles {
            if let img = tiles.image(z: t.z, x: tile.x, y: tile.y) {
                let r = CGRect(x: Double(tile.x) * 256 - cw.x, y: Double(tile.y) * 256 - cw.y, width: 256.6, height: 256.6)
                tc.draw(Image(uiImage: img), in: r)
            }
        }
        // 2) green outline - v1943 (Tyler + Kevin, 10/23: "this is where we expect to see it"):
        //    plus the slope colours inside it once the map is zoomed in on the green, like the
        //    phone's hole map. Colours only here (no fall-line arrows - too busy at this size);
        //    the arrows stay in green view.
        if greensOn, let g = greens.greens[m.holeNo], g.ring.count >= 3 {
            var p = Path()
            p.addLines(g.ring.map { cg(f.screen($0)) }); p.closeSubpath()
            if (gps?.greenSlope ?? true), f.zoom >= slopeMinZoom, let grid = g.grid {
                var inner = ctx
                inner.clip(to: p)
                let pinZ = grid.z(at: m.pin) ?? Double(grid.relief) / 2
                paintSlope(inner, grid: grid, pinZ: pinZ, frame: f, cb: gps?.cb == true, minBlockPt: 3, maxCells: 400)
            }
            ctx.stroke(p, with: .color(.white.opacity(0.9)), lineWidth: 1.2)
        }
        // 3) arcs + miss ring
        if arcsMode > 0 { drawArcs(ctx, m) }
        // 4) aim line ball → target → pin, or the shot being tracked
        var line = Path()
        if let s0 = shotStart, let me = m.player {
            line.move(to: cg(f.screen(s0)))
            line.addLine(to: cg(f.screen(me)))
        } else {
            line.move(to: cg(f.screen(m.ball)))
            line.addLine(to: cg(f.screen(m.target)))
            line.addLine(to: cg(f.screen(m.pin)))
        }
        ctx.stroke(line, with: .color(.white.opacity(0.95)), style: StrokeStyle(lineWidth: 2.4, lineCap: .round, dash: [1.5, 6]))
        if let s0 = shotStart {
            let s = cg(f.screen(s0))
            let r = CGRect(x: s.x - 5, y: s.y - 5, width: 10, height: 10)
            ctx.fill(Path(ellipseIn: r), with: .color(Color.badGolfAmber))
            ctx.stroke(Path(ellipseIn: r), with: .color(.white), lineWidth: 2)
        }
        // 5) fairway target (the phone's light-green dot) when it is not the aim
        if let fw = m.hole.fwc, GeoMath.meters(fw, m.target) > 3 {
            let s = cg(f.screen(fw))
            ctx.fill(Path(ellipseIn: CGRect(x: s.x - 3, y: s.y - 3, width: 6, height: 6)), with: .color(Color(red: 0.29, green: 0.87, blue: 0.5)))
        }
        // 6) pin: a flag, with its own yardage when the group moved today's pin
        let ps = cg(f.screen(m.pin))
        var pole = Path()
        pole.move(to: ps); pole.addLine(to: CGPoint(x: ps.x, y: ps.y - 20))
        ctx.stroke(pole, with: .color(.white), style: StrokeStyle(lineWidth: 2, lineCap: .round))
        var flag = Path()
        flag.move(to: CGPoint(x: ps.x, y: ps.y - 21))
        flag.addLine(to: CGPoint(x: ps.x + 11, y: ps.y - 16))
        flag.addLine(to: CGPoint(x: ps.x, y: ps.y - 11))
        flag.closeSubpath()
        ctx.fill(flag, with: .color(.red))
        ctx.stroke(flag, with: .color(.white), lineWidth: 1)
        ctx.fill(Path(ellipseIn: CGRect(x: ps.x - 2.5, y: ps.y - 2.5, width: 5, height: 5)), with: .color(.red))
        if shotStart == nil, m.targetIsAuto, let mid = m.hole.mid, GeoMath.meters(m.pin, mid) > 2 {
            chip(ctx, "pin \(DistUnit.show(GeoMath.yards(m.ball, m.pin)))", at: CGPoint(x: ps.x - 26, y: ps.y - 12), frame: f)
        }
        // 7) target crosshair (not while a shot is being tracked)
        let ts = cg(f.screen(m.target))
        let aimAtPin = GeoMath.meters(m.target, m.pin) <= 3
        if shotStart == nil, !(m.targetIsAuto && aimAtPin) {
            ctx.stroke(Path(ellipseIn: CGRect(x: ts.x - 9, y: ts.y - 9, width: 18, height: 18)), with: .color(Color.badGolfAmber), lineWidth: 2.4)
            var cross = Path()
            cross.move(to: CGPoint(x: ts.x - 14, y: ts.y)); cross.addLine(to: CGPoint(x: ts.x - 5, y: ts.y))
            cross.move(to: CGPoint(x: ts.x + 5, y: ts.y)); cross.addLine(to: CGPoint(x: ts.x + 14, y: ts.y))
            cross.move(to: CGPoint(x: ts.x, y: ts.y - 14)); cross.addLine(to: CGPoint(x: ts.x, y: ts.y - 5))
            cross.move(to: CGPoint(x: ts.x, y: ts.y + 5)); cross.addLine(to: CGPoint(x: ts.x, y: ts.y + 14))
            ctx.stroke(cross, with: .color(Color.badGolfAmber), lineWidth: 2)
            // The automatic fairway target keeps its yardage beside it (it was the old map
            // page's big number). Your own aim is the big number in the panel instead.
            if m.targetIsAuto, arcsMode == 0 {
                chip(ctx, "\(DistUnit.show(GeoMath.yards(m.ball, m.target)))", at: CGPoint(x: ts.x + 32, y: ts.y), frame: f)
            }
        }
        // 8) the group (only players sharing their location; under 2 minutes old)
        let fresh = Date().timeIntervalSince1970 * 1000 - 150_000
        for d in (gps?.group ?? []) where d.stamp >= fresh {
            let s = cg(f.screen(d.at))
            guard s.x > -10, s.y > -10, s.x < f.width + 10, s.y < f.height + 10 else { continue }
            ctx.fill(Path(ellipseIn: CGRect(x: s.x - 5, y: s.y - 5, width: 10, height: 10)), with: .color(.orange))
            ctx.draw(Text(String(d.name.prefix(1))).font(.system(size: 8, weight: .bold)).foregroundColor(.black), at: s)
        }
        // 9) me
        if let me = m.player {
            let s = cg(f.screen(me))
            ctx.fill(Path(ellipseIn: CGRect(x: s.x - 7, y: s.y - 7, width: 14, height: 14)), with: .color(Color.badGolfBlue))
            ctx.stroke(Path(ellipseIn: CGRect(x: s.x - 7, y: s.y - 7, width: 14, height: 14)), with: .color(.white), lineWidth: 2.4)
        }
    }

    /// A small label on a dark chip, kept inside the screen.
    private func chip(_ ctx: GraphicsContext, _ text: String, at p: CGPoint, frame f: MapFrame, color: Color = .white) {
        let w: CGFloat = CGFloat(text.count) * 7.2 + 8
        let x = min(max(p.x, w / 2 + 4), CGFloat(f.width) - w / 2 - 4)
        let r = CGRect(x: x - w / 2, y: p.y - 8.5, width: w, height: 17)
        ctx.fill(Path(roundedRect: r, cornerRadius: 6), with: .color(Look.panel))
        ctx.draw(Text(text).font(.system(size: 12, weight: .heavy, design: .rounded)).foregroundColor(color),
                 at: CGPoint(x: x, y: p.y))
    }

    private func drawArcs(_ ctx: GraphicsContext, _ m: MapModel) {
        let f = m.frame
        let bS = f.screen(m.ball), tS = f.screen(m.target)
        let b = cg(bS), tgt = cg(tS)
        let aim: Double = atan2(tS.y - bS.y, tS.x - bS.x)
        let span: Double = 40.0 * .pi / 180
        let ppy = f.pointsPerYard
        let d = GeoMath.yards(m.ball, m.target)
        var rings: [(yards: Int, label: String, bold: Bool)] = []
        if arcsMode == 1 {
            let step = Arcs.step(pointsPerYard: ppy)
            rings = Arcs.yards(target: d, step: step).map { (yards: $0, label: "\(DistUnit.show($0))", bold: abs(Double($0) - d) < Double(step) / 2) }
        } else {
            rings = Arcs.clubs(store.clubs, measured: gps?.measured ?? [:], target: d)
                .map { (yards: $0.yards, label: $0.label, bold: false) }
        }
        for r in rings {
            let rad = Double(r.yards) * ppy
            var p = Path()
            p.addArc(center: b, radius: rad, startAngle: .radians(aim - span), endAngle: .radians(aim + span), clockwise: false)
            ctx.stroke(p, with: .color(.white.opacity(r.bold ? 0.95 : 0.6)), lineWidth: r.bold ? 2.6 : 1.4)
            let lx: Double = bS.x + cos(aim + span) * rad
            let ly: Double = bS.y + sin(aim + span) * rad
            chip(ctx, r.label, at: CGPoint(x: lx, y: ly), frame: f, color: r.bold ? Color.badGolfAmber : .white)
        }
        // miss ring at the target (the player's ±yards from their profile)
        let mr: Double = Double(gps?.dispYds ?? 15) * ppy
        ctx.stroke(Path(ellipseIn: CGRect(x: tS.x - mr, y: tS.y - mr, width: 2 * mr, height: 2 * mr)),
                   with: .color(Color.badGolfAmber.opacity(0.7)), style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
    }

    // MARK: overlay (numbers + buttons)

    /// What the big panel says: the green, or the spot the player tapped.
    private struct Readout {
        var big: String
        var rows: [(label: String, value: String)]
        var foot: String
        var footColor: Color
        var faded: Bool
    }

    private func yd(_ v: Int?) -> String { v.map { String(DistUnit.show($0)) } ?? "\u{2013}" }

    private func footer(yards: Int?, plays: Int?) -> (text: String, color: Color) {
        let usePlays = store.watchPlaysAs && plays != nil && plays != yards
        let club = ((usePlays ? plays : nil) ?? yards).flatMap { store.suggestedClub(for: $0) }
        if usePlays, let p = plays {
            return ("plays \(DistUnit.show(p))" + (club.map { " \u{00B7} " + $0 } ?? ""), Color.badGolfAmber)
        }
        return (club ?? "", Color.badGolfBlue)
    }

    private func readout(_ m: MapModel) -> Readout {
        if !m.targetIsAuto {
            let toT = Int(GeoMath.yards(m.ball, m.target).rounded())
            let rest = Int(GeoMath.yards(m.target, m.pin).rounded())
            let pin = Int(GeoMath.yards(m.ball, m.pin).rounded())
            let f = footer(yards: toT, plays: playsLike(m, yards: toT))
            return Readout(big: yd(toT), rows: [("To pin", yd(rest)), ("Pin", yd(pin))],
                           foot: f.text, footColor: f.color, faded: false)
        }
        return greenReadout(m.hole)
    }

    private func greenReadout(_ hole: Hole) -> Readout {
        let d = shownDistances
        var rows: [(label: String, value: String)] = []
        if hole.confidence == .full {
            rows = [("Back", yd(d?.back)), ("Front", yd(d?.front))]
        } else {
            rows = [("Center", ""), ("est.", "")]               // only the middle is mapped: say so
        }
        if showingLastKnown {
            return Readout(big: yd(d?.center), rows: rows, foot: "Last GPS reading", footColor: Color.badGolfAmber, faded: true)
        }
        if loc.location == nil {
            return Readout(big: "\u{2013}", rows: rows, foot: "Finding GPS", footColor: Look.soft, faded: false)
        }
        let f = footer(yards: d?.center, plays: greenPlaysLike)
        return Readout(big: yd(d?.center), rows: rows, foot: f.text, footColor: f.color, faded: false)
    }

    private func hud(_ m: MapModel) -> some View {
        ZStack(alignment: .top) {
            VStack(spacing: 0) {
                HStack { holePill; Spacer(minLength: 0) }
                Spacer(minLength: 0)
            }
            VStack(alignment: .trailing, spacing: 4) {
                if shotStart == nil { windChip }
                if let dy = store.driveYds { smallChip(Text("Drive \(dy)")) }
            }
            .frame(maxWidth: .infinity, alignment: .trailing)
            .padding(.top, Look.s(41))
            .padding(.trailing, Look.s(9))
            .allowsHitTesting(false)
            VStack(spacing: Look.s(3)) {
                Spacer(minLength: 0)
                if let s = shotStart {
                    esri
                    shotPanel(start: s, m: m)
                } else {
                    ZStack(alignment: .bottom) {
                        esri
                        HStack {
                            leftButton(m)
                            Spacer(minLength: 0)
                            roundButton("pencil", label: "Score", fill: Look.action, action: goToScoring)
                        }
                        .padding(.horizontal, Look.s(8))
                        .padding(.bottom, Look.s(3))
                    }
                    panel(readout(m))
                }
            }
            .padding(.bottom, Look.s(5))
        }
    }

    // Esri asks for attribution.
    private var esri: some View {
        Text("Powered by Esri")
            .font(.system(size: 8, weight: .semibold))
            .foregroundStyle(Color.white.opacity(0.85))
            .shadow(color: .black, radius: 1)
            .allowsHitTesting(false)
    }

    private var dotColor: Color {
        if loc.acquiring { return .gray }
        return (loc.accuracyGood && !gpsOld) ? Look.good : Color.badGolfAmber
    }

    /// Hole, par and the GPS dot. Tap for the hole list. The tappable area runs well past
    /// the drawn pill, below the clock line.
    private var holePill: some View {
        Button { showHoles = true } label: {
            HStack(spacing: 4) {
                Circle().fill(dotColor).frame(width: 7, height: 7)
                Text(String(store.currentHole)).font(Look.number(16))
                if let p = store.parFor(hole: store.currentHole) {
                    Text("Par \(p)").font(Look.font(13, .semibold)).foregroundStyle(Look.soft)
                }
            }
            .lineLimit(1)
            .fixedSize()
            .padding(.horizontal, Look.s(9))
            .frame(height: Look.s(28))
            .background(Look.panel, in: Capsule())
            .padding(.top, Look.s(8))
            .padding(.leading, Look.s(12))
            .padding(.trailing, 14)
            .padding(.bottom, 16)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Hole \(store.currentHole). Change hole")
    }

    private func smallChip(_ t: Text) -> some View {
        t.font(Look.number(13)).monospacedDigit()
            .padding(.horizontal, 6).padding(.vertical, 2)
            .background(Look.panel, in: Capsule())
    }

    // Arrow points where the wind blows TO; hidden until there is wind data.
    @ViewBuilder private var windChip: some View {
        if let mph = weather.windMph, let from = weather.windDirFrom, mph >= 0.5 {
            HStack(spacing: 3) {
                Image(systemName: "location.north.fill")
                    .font(.system(size: 10, weight: .bold))
                    .rotationEffect(.degrees(from + 180))
                Text("\(Int(mph.rounded()))").font(Look.number(14)).monospacedDigit()
            }
            .foregroundStyle(Color.badGolfBlue)
            .padding(.horizontal, 7).padding(.vertical, 3)
            .background(Look.panel, in: Capsule())
        }
    }

    private func roundButton(_ icon: String, label: String, fill: Color, tint: Color = .white,
                             action: @escaping () -> Void) -> some View {
        let d = max(38, Look.s(42))
        return Button(action: action) {
            Image(systemName: icon)
                .font(.system(size: 18, weight: .bold))
                .foregroundStyle(tint)
                .frame(width: d, height: d)
                .background(fill, in: Circle())
                .padding(4)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }

    /// Tools; or back to automatic aim; or the arcs switch while arcs are on.
    @ViewBuilder private func leftButton(_ m: MapModel) -> some View {
        if !m.targetIsAuto {
            roundButton("xmark", label: "Back to automatic aim", fill: Look.panel) { manualTarget = nil; buzz() }
        } else if arcsMode > 0 {
            roundButton(arcsMode == 2 ? "figure.golf" : "dot.radiowaves.right", label: "Arcs",
                        fill: Color.badGolfBlue, tint: Look.onBlue) { arcsMode = (arcsMode + 1) % 3; buzz() }
        } else {
            roundButton("ellipsis", label: "Tools", fill: Look.panel) { showTools = true }
        }
    }

    private var panelShape: UnevenRoundedRectangle {
        UnevenRoundedRectangle(topLeadingRadius: Look.s(20), bottomLeadingRadius: Look.s(38),
                               bottomTrailingRadius: Look.s(38), topTrailingRadius: Look.s(20))
    }

    private func panel(_ r: Readout) -> some View {
        VStack(spacing: 0) {
            HStack(spacing: 6) {
                Text(r.big)
                    .font(Look.number(49)).monospacedDigit()
                    .lineLimit(1).minimumScaleFactor(0.5)
                    .opacity(r.faded ? 0.6 : 1)
                Spacer(minLength: 0)
                VStack(alignment: .trailing, spacing: 0) {
                    ForEach(r.rows, id: \.label) { row in
                        HStack(spacing: 5) {
                            Text(row.label).font(Look.font(13, .semibold)).foregroundStyle(Look.soft)
                            Text(row.value).font(Look.number(17)).monospacedDigit()
                        }
                    }
                }
                .lineLimit(1)
                .fixedSize()
            }
            .frame(height: Look.s(48))
            Text(r.foot)
                .font(Look.number(15)).foregroundStyle(r.footColor)
                .lineLimit(1).minimumScaleFactor(0.7)
                .frame(height: Look.s(18))
        }
        .padding(.horizontal, Look.s(13))
        .padding(.bottom, Look.s(6))
        .frame(maxWidth: .infinity)
        .background(Look.panel, in: panelShape)
        .padding(.horizontal, Look.s(5))
    }

    private func startShot() {
        guard let l = gp(loc.location) else { return }
        shotAim = currentAim(from: l)
        shotStart = l
        buzz()
    }
    /// The aim at the moment the shot starts: the tapped spot, else the automatic one.
    private func currentAim(from player: GeoPoint) -> GeoPoint? {
        guard let hole = store.hole, let mid = hole.mid else { return nil }
        if let t = manualTarget { return t }
        let h = store.currentHole
        let pin = (greens.live && (gps?.greenPin ?? true)) ? (store.pin(for: h) ?? mid) : mid
        let ball = GeoMath.yards(player, mid) < 650 ? player : (hole.tee ?? player)
        return Aim.auto(ball: ball, pin: pin, par: store.parFor(hole: h) ?? hole.par, fwc: hole.fwc, layup: hole.layup)
    }

    private func shotPanel(start s: GeoPoint, m: MapModel) -> some View {
        let yds = m.player.map { Int(GeoMath.yards(s, $0).rounded()) } ?? 0
        return VStack(spacing: Look.s(3)) {
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text("\(yds)").font(Look.number(40)).monospacedDigit()
                Text("yards so far").font(Look.font(13, .semibold)).foregroundStyle(Look.soft)
            }
            .lineLimit(1)
            .frame(height: Look.s(42))
            HStack(spacing: 5) {
                Button { shotStart = nil; shotAim = nil } label: { Text("Cancel").font(Look.font(14)) }
                    .buttonStyle(TileButtonStyle(height: Look.s(42)))
                Button {
                    if let end = m.player {
                        let r = ShotMath.result(start: s, end: end, aim: shotAim)
                        if ShotMath.keep(r.yards) { pendingShot = PendingShot(result: r) }
                    }
                    shotStart = nil; shotAim = nil
                } label: { Text("At my ball").font(Look.font(14)).lineLimit(1).minimumScaleFactor(0.8) }
                    .buttonStyle(TileButtonStyle(fill: Look.action, height: Look.s(42)))
            }
        }
        .padding(.horizontal, Look.s(11))
        .padding(.bottom, Look.s(10))
        .background(Look.panel, in: panelShape)
        .padding(.horizontal, Look.s(5))
    }

    // MARK: no map for this hole / wrist down

    private var noMap: some View {
        VStack(spacing: 0) {
            HStack { holePill; Spacer(minLength: 0) }
            Spacer(minLength: 0)
            Image(systemName: "mappin.slash").font(.system(size: 26)).foregroundStyle(Look.soft)
            Text(store.hole == nil ? "Loading\u{2026}" : "Green not mapped")
                .font(Look.font(17)).padding(.top, 4)
            if store.hole != nil {
                Text("Map it on your phone").font(Look.font(13, .semibold)).foregroundStyle(Look.soft)
            }
            Spacer(minLength: 0)
            HStack {
                roundButton("ellipsis", label: "Tools", fill: Look.tile) { showTools = true }
                Spacer(minLength: 0)
                roundButton("pencil", label: "Score", fill: Look.action, action: goToScoring)
            }
            .padding(.horizontal, Look.s(16))
            .padding(.bottom, Look.s(14))
        }
    }

    /// Always-On: just the numbers, dim, on black.
    private var wristDownFace: some View {
        let d = shownDistances
        return ZStack(alignment: .topLeading) {
            Color.black
            Text(String(store.currentHole)).font(Look.number(16)).foregroundStyle(Look.soft.opacity(0.8))
                .padding(.top, Look.s(12)).padding(.leading, Look.s(20))
            VStack(spacing: 2) {
                Text(yd(d?.center)).font(Look.number(84)).monospacedDigit()
                    .lineLimit(1).minimumScaleFactor(0.5).foregroundStyle(Look.soft)
                if store.hole?.confidence == .full {
                    HStack(spacing: 18) { Text(yd(d?.front)); Text(yd(d?.back)) }
                        .font(Look.number(20)).monospacedDigit().foregroundStyle(Look.soft.opacity(0.8))
                }
            }
            .padding(.horizontal, 8)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    // MARK: input

    private func tap(_ pt: CGPoint, _ m: MapModel) {
        guard shotStart == nil else { return }
        let ts = m.frame.screen(m.target)
        if !m.targetIsAuto, hypot(pt.x - ts.x, pt.y - ts.y) < 18 {
            manualTarget = nil                                   // tap the target again: back to automatic
        } else {
            manualTarget = m.frame.geo(XY(x: pt.x, y: pt.y))
            manualHole = m.holeNo
        }
        buzz()
    }

    /// Wind + temperature always; the slope / altitude part only when aiming at the
    /// green — the elevation the watch has is the green's, not a lay-up spot's.
    private func playsLike(_ m: MapModel, yards: Int) -> Int? {
        let atGreen = GeoMath.meters(m.target, m.pin) < 25
        return Geo.playsLike(center: yards,
                      player: CLLocationCoordinate2D(latitude: m.ball.lat, longitude: m.ball.lng),
                      green: CLLocationCoordinate2D(latitude: m.target.lat, longitude: m.target.lng),
                      playerElevationM: atGreen ? weather.playerElevation(near: CLLocationCoordinate2D(latitude: m.ball.lat, longitude: m.ball.lng)) : nil,   // v1943
                      greenElevationM: atGreen ? weather.greenElevationM : nil,
                      windMph: weather.windMph, windDirFromDeg: weather.windDirFrom, tempF: weather.tempF)
    }
}

// MARK: - Club picker for a tracked shot

private func columns(_ n: Int) -> [GridItem] { Array(repeating: GridItem(.flexible(), spacing: 4), count: n) }

private struct ClubPickerView: View {
    @EnvironmentObject var store: RoundStore
    let shot: ShotResult
    let onPick: (String) -> Void
    var body: some View {
        let likely = store.suggestedClub(for: shot.yards)
        NavigationStack {
            ScrollView {
                VStack(spacing: 6) {
                    Text("Which club?").font(Look.font(14)).foregroundStyle(Look.soft)
                    LazyVGrid(columns: columns(3), spacing: 4) {
                        ForEach(store.clubs, id: \.label) { c in
                            let on = c.label == likely
                            Button { onPick(c.label) } label: {
                                Text(c.label).font(Look.number(17)).lineLimit(1).minimumScaleFactor(0.6)
                            }
                            .buttonStyle(TileButtonStyle(fill: on ? Color.badGolfBlue : Look.tile,
                                                         text: on ? Look.onBlue : .white))
                        }
                    }
                    Button { onPick("") } label: { Text("No club").font(Look.font(14)) }
                        .buttonStyle(TileButtonStyle())
                }
                .padding(.horizontal, 6)
            }
            .watchPage()
            .inlineTitle("\(shot.yards) yards")
        }
    }
}

// MARK: - Pick a hole

struct HolePickerView: View {
    @EnvironmentObject var store: RoundStore
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            ScrollViewReader { reader in
                ScrollView {
                    LazyVGrid(columns: columns(4), spacing: 4) {
                        ForEach(1...max(1, store.holeCount), id: \.self) { h in cell(h) }
                    }
                    .padding(.horizontal, 6)
                }
                .onAppear { reader.scrollTo(store.currentHole, anchor: .center) }
            }
            .watchPage()
            .inlineTitle("Hole")
        }
    }
    private func cell(_ h: Int) -> some View {
        let here = h == store.currentHole
        let done = (store.me?.strokes(h) ?? 0) > 0 || store.score(for: h) > 0
        let fill: Color = here ? Color.badGolfBlue : (done ? Look.grass : Look.tile)
        let text: Color = here ? Look.onBlue : (done ? Look.good : Color.white)
        return Button { store.goTo(hole: h); wristTap(); dismiss() } label: {
            Text(String(h)).font(Look.number(18))
        }
        .buttonStyle(TileButtonStyle(fill: fill, text: text, radius: 14))
        .id(h)
    }
}

// MARK: - Tools

struct ToolsView: View {
    let showGreen: Bool
    let showArcs: Bool
    let showShot: Bool
    let canTrack: Bool
    let onArcs: () -> Void
    let onTrack: () -> Void

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 4) {
                    if showGreen {
                        NavigationLink { GreenDetailView() } label: { row("circle.dashed", "Green", "Slope and pin") }
                            .buttonStyle(TileButtonStyle())
                    }
                    if showArcs {
                        Button(action: onArcs) { row("dot.radiowaves.right", "Arcs", "Yards, then clubs") }
                            .buttonStyle(TileButtonStyle())
                    }
                    if showShot {
                        Button(action: onTrack) { row("flag.and.flag.filled.crossed", "Track shot", canTrack ? "Start from here" : "Finding GPS") }
                            .buttonStyle(TileButtonStyle())
                            .disabled(!canTrack)
                    }
                    NavigationLink { StatusView() } label: { row("wifi", "Connection", "Phone, GPS, scores") }
                        .buttonStyle(TileButtonStyle())
                }
                .padding(.horizontal, 6)
            }
            .watchPage()
            .inlineTitle("Tools")
        }
    }
    private func row(_ icon: String, _ title: String, _ sub: String) -> some View {
        HStack(spacing: 8) {
            Image(systemName: icon).font(.system(size: 18, weight: .semibold)).frame(width: 26)
            VStack(alignment: .leading, spacing: 0) {
                Text(title).font(Look.font(16, .heavy))
                Text(sub).font(Look.font(12, .semibold)).foregroundStyle(Look.soft)
            }
            .lineLimit(1)
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 10)
    }
}

// MARK: - Green view (outline, slope, today's pin)

struct GreenDetailView: View {
    @EnvironmentObject var store: RoundStore
    @EnvironmentObject var loc: LocationManager
    @EnvironmentObject var greens: GreenStore

    @State private var base: GeoPoint?          // where the new pin was tapped
    @State private var nudge: Double = 0        // metres along the approach line (crown)
    @FocusState private var crownFocused: Bool  // the crown nudges the pin once one is placed

    private var h: Int { store.currentHole }
    private var green: Green? { greens.greens[h] }
    private var gps: GpsInfo? { store.round?.gps }
    private var canMovePin: Bool { greens.live && (gps?.greenPin ?? true) && store.round != nil }

    var body: some View {
        GeometryReader { geo in
            ZStack {
                Color.black.ignoresSafeArea()
                if let g = green, let gf = greenFrame(g, geo.size) {
                    Canvas { ctx, _ in render(ctx, g, gf) }
                        .gesture(SpatialTapGesture().onEnded { v in tap(v.location, g, gf) })
                    hud(g)
                } else {
                    Text("No green for this hole").font(.system(size: 13)).foregroundStyle(.secondary)
                }
            }
        }
        .ignoresSafeArea(edges: .bottom)
        .focusable(true)
        .focused($crownFocused)
        .digitalCrownRotation($nudge, from: -25, through: 25, by: 0.5,
                              sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
    }

    private var mid: GeoPoint? { store.hole?.mid }
    private var approachBearing: Double {
        guard let m = mid else { return 0 }
        if let p = gp(loc.location), GeoMath.meters(p, m) > 8 { return GeoMath.bearing(p, m) }
        if let t = store.hole?.tee { return GeoMath.bearing(t, m) }
        return 0
    }
    /// The pin being placed: where it was tapped, nudged with the crown along the
    /// approach line (front ↔ back).
    private var candidate: GeoPoint? {
        guard let b = base else { return nil }
        return abs(nudge) < 0.01 ? b : GeoMath.offset(b, meters: nudge, bearing: approachBearing)
    }
    private var pin: GeoPoint? { candidate ?? store.pin(for: h) ?? mid }

    private func greenFrame(_ g: Green, _ size: CGSize) -> MapFrame? {
        guard g.ring.count >= 3 else { return nil }
        return MapFrame.fit(g.ring, bearing: approachBearing, width: size.width, height: size.height,
                            pad: 8, padBottom: 66 * Double(Look.k), minZoom: 15, maxZoom: 24)
    }

    private func render(_ ctx: GraphicsContext, _ g: Green, _ f: MapFrame) {
        var ring = Path()
        ring.addLines(g.ring.map { cg(f.screen($0)) }); ring.closeSubpath()
        var inner = ctx
        inner.clip(to: ring)
        if (gps?.greenSlope ?? true), let grid = g.grid, let p = pin {
            let pinZ = grid.z(at: p) ?? Double(grid.relief) / 2
            // v1943: shared painter (same blocks as before: full cells, 2x2 past 900) + palette
            paintSlope(inner, grid: grid, pinZ: pinZ, frame: f, cb: gps?.cb == true, minBlockPt: 0, maxCells: 900)
            // downhill arrows every 3 m
            var j2 = 1
            while j2 < grid.h - 1 {
                var i2 = 1
                while i2 < grid.w - 1 {
                    if let dh = grid.downhill(i2, j2) {
                        let c0 = grid.cellCenter(i2, j2)
                        let len = grid.stepM * (0.9 + min(dh.pct, 5) / 5 * 1.1)
                        let c1 = GeoMath.offset(c0, meters: len, bearing: dh.bearing)
                        var a = Path()
                        a.move(to: cg(f.screen(c0))); a.addLine(to: cg(f.screen(c1)))
                        inner.stroke(a, with: .color(.white.opacity(0.55)), lineWidth: 1)
                    }
                    i2 += 3
                }
                j2 += 3
            }
        } else {
            inner.fill(ring, with: .color(Color(red: 0.18, green: 0.6, blue: 0.3)))
        }
        ctx.stroke(ring, with: .color(.white), lineWidth: 1.5)
        // the current pin (red) and the one being placed (amber)
        if let cp = store.pin(for: h) ?? mid {
            let s = cg(f.screen(cp))
            ctx.fill(Path(ellipseIn: CGRect(x: s.x - 5, y: s.y - 5, width: 10, height: 10)), with: .color(.red))
            ctx.stroke(Path(ellipseIn: CGRect(x: s.x - 5, y: s.y - 5, width: 10, height: 10)), with: .color(.white), lineWidth: 1.2)
        }
        if let c = candidate {
            let s = cg(f.screen(c))
            ctx.stroke(Path(ellipseIn: CGRect(x: s.x - 8, y: s.y - 8, width: 16, height: 16)), with: .color(Color.badGolfAmber), lineWidth: 2.5)
        }
    }

    @ViewBuilder private func hud(_ g: Green) -> some View {
        VStack(spacing: 4) {
            Spacer(minLength: 0)
            if canMovePin, let c = candidate {
                let onGreen = GreenMapper.inside(c, ring: g.ring) && (mid.map { GeoMath.meters(c, $0) <= 45 } ?? false)
                Text(onGreen ? "Crown: front and back" : "Keep the pin on the green")
                    .font(Look.font(12, .semibold)).lineLimit(1).minimumScaleFactor(0.8)
                    .padding(.horizontal, 8).padding(.vertical, 2)
                    .background(Look.panel, in: Capsule())
                HStack(spacing: 5) {
                    Button { base = nil; nudge = 0 } label: { Text("Cancel").font(Look.font(14)) }
                        .buttonStyle(TileButtonStyle(height: Look.s(42)))
                    Button {
                        store.setPin(hole: h, at: c)
                        base = nil; nudge = 0; buzz()
                    } label: { Text("Set pin").font(Look.font(14)) }
                        .buttonStyle(TileButtonStyle(fill: Look.good, text: Look.onGood, height: Look.s(42)))
                        .disabled(!onGreen)
                }
                .padding(.horizontal, Look.s(14))
            } else {
                numbers
            }
        }
        .padding(.bottom, Look.s(8))
    }

    /// To today's pin, front and back. The green is tapped to move the pin, so the panel
    /// says so (nobody would find that tap otherwise).
    private var numbers: some View {
        let me = gp(loc.location)
        let hole = store.hole
        return VStack(spacing: 0) {
            if let me = me, let p = pin {
                HStack(spacing: 10) {
                    Text("\(DistUnit.show(GeoMath.yards(me, p)))").font(Look.number(30)).monospacedDigit()
                    if let fr = hole?.front, let bk = hole?.back {
                        VStack(alignment: .leading, spacing: 0) {
                            Text("Front \(DistUnit.show(GeoMath.yards(me, fr)))")
                            Text("Back \(DistUnit.show(GeoMath.yards(me, bk)))")
                        }
                        .font(Look.font(13, .semibold)).monospacedDigit()
                    }
                }
                .lineLimit(1)
            }
            if canMovePin {
                Text("Tap to move the pin").font(Look.font(12, .semibold)).foregroundStyle(Look.soft).lineLimit(1)
            }
        }
        .padding(.horizontal, 14).padding(.vertical, 3)
        .background(Look.panel, in: RoundedRectangle(cornerRadius: 18))
        .allowsHitTesting(false)
    }

    private func tap(_ pt: CGPoint, _ g: Green, _ f: MapFrame) {
        guard canMovePin else { return }
        let p = f.geo(XY(x: pt.x, y: pt.y))
        guard GreenMapper.inside(p, ring: g.ring) else { return }
        base = p; nudge = 0; crownFocused = true; buzz()
    }
}
