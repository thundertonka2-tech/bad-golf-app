// Bad Golf Watch — v1910 Phase 1: group scoring, hole stats, units, final card.
// v2295: the new look (look C). Same rules, same saves: every score still goes through
// RoundStore.setCell / setStrokes, the hole still rides in the link, and the watch still
// never clears a score.
//
// Scoring page:
//   * a group  -> one row per player (me first). Tap a row to score that player.
//   * solo     -> my own hole, inline.
//   * a phone build without the group hand-off -> ScoringView.
// Who can be scored comes from the phone (GroupPlayer.canScore): anyone in a casual
// round, only the group's scorekeeper in an event. Read-only rows still open, so
// everyone can see the card.
//
// Units page: the live standings the phone computes. The watch never does game math.
// Wording is units, never currency.

import SwiftUI

// MARK: - Scoring page

struct GroupScoringView: View {
    @EnvironmentObject var store: RoundStore

    var body: some View {
        if store.round?.players == nil {
            ScoringView()                                   // no group in the hand-off yet
        } else if !store.isGroup, let me = store.me {
            VStack(spacing: 0) {
                HoleHeader()
                ScrollView {
                    VStack(spacing: 8) {
                        PlayerHoleView(pid: me.id, embedded: true)
                        RoundActionsView()
                    }
                    .padding(.horizontal, 6)
                }
            }
            .watchPage()
            .inlineTitle("Score")
        } else {
            VStack(spacing: 0) {
                HoleHeader()
                ScrollView {
                    VStack(spacing: 8) {
                        CardBox {
                            ForEach(Array(store.orderedPlayers.enumerated()), id: \.element.id) { i, p in
                                if i > 0 { RowLine() }
                                // The hole rides in the link, so a hole change handed over
                                // from the phone can't move an edit that is in progress.
                                NavigationLink(value: "\(p.id)|\(store.currentHole)") { PlayerRow(player: p, index: i) }
                                    .buttonStyle(.plain)
                            }
                        }
                        RoundActionsView()
                    }
                    .padding(.horizontal, 6)
                }
            }
            .watchPage()
            .inlineTitle("Group")
            .navigationDestination(for: String.self) { v in
                let cut = v.lastIndex(of: "|")
                let pid = cut.map { String(v[..<$0]) } ?? v
                let hole = cut.flatMap { Int(v[v.index(after: $0)...]) }
                PlayerHoleView(pid: pid, fixedHole: hole)
            }
        }
    }
}

/// ‹ Hole 7 · Par 4 ›
/// v1501: the arrows were 16-point glyphs and most taps missed. Keep the full 44 x 44
/// target and the contentShape whatever the drawn circle measures.
struct HoleHeader: View {
    @EnvironmentObject var store: RoundStore
    var body: some View {
        HStack(spacing: 0) {
            arrow("chevron.left", "Previous hole") { store.prev() }
            Spacer(minLength: 0)
            HStack(alignment: .firstTextBaseline, spacing: 5) {
                Text("Hole \(store.currentHole)").font(Look.font(16, .heavy))
                if let p = store.parFor(hole: store.currentHole) {
                    Text("Par \(p)").font(Look.font(13, .semibold)).foregroundStyle(Look.soft)
                }
            }
            .lineLimit(1)
            Spacer(minLength: 0)
            arrow("chevron.right", "Next hole") { store.next() }
        }
        .padding(.horizontal, 6)
    }
    private func arrow(_ icon: String, _ label: String, _ go: @escaping () -> Void) -> some View {
        Button { go(); wristTap() } label: {
            Image(systemName: icon)
                .font(.system(size: 17, weight: .heavy))
                .foregroundStyle(Color.badGolfBlue)
                .frame(width: 34, height: 34)
                .background(Look.tile, in: Circle())
                .frame(width: 48, height: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }
}

struct PlayerRow: View {
    @EnvironmentObject var store: RoundStore
    let player: GroupPlayer
    let index: Int
    var body: some View {
        let h = store.currentHole
        HStack(spacing: 7) {
            Avatar(name: player.name, index: index, size: max(24, Look.s(27)))
            Text(player.name.isEmpty ? "Player" : player.name)
                .font(Look.font(16, player.me ? .heavy : .semibold))
                .lineLimit(1).minimumScaleFactor(0.8)
            Spacer(minLength: 2)
            Text(store.toPar(player))
                .font(Look.number(15)).monospacedDigit()
                .foregroundStyle(Look.soft)
                .lineLimit(1).fixedSize()
            if !player.canScore {
                Image(systemName: "lock.fill").font(.system(size: 11)).foregroundStyle(Look.soft)
                    .accessibilityLabel("Locked")
            }
            ScoreMark(strokes: player.strokes(h), par: store.parFor(hole: h))
        }
        .frame(minHeight: 44)
        .contentShape(Rectangle())
    }
}

// MARK: - The score buttons (shared by the group screen and ScoringView)

enum ScoreName {
    static func text(_ n: Int, par: Int?) -> String {
        guard let par = par else { return "" }
        if n == 1 { return "Ace" }
        switch n - par {
        case -2: return "Eagle"
        case -1: return "Birdie"
        case 0:  return "Par"
        case 1:  return "Bogey"
        case 2:  return "Double"
        case 3:  return "Triple"
        default: return n > par ? "+\(n - par)" : "\u{2212}\(par - n)"
        }
    }
    /// The five on the first page: two under par up to double bogey.
    static func firstFive(par: Int?) -> [Int] {
        let p = max(3, par ?? 4)
        return Array((p - 2)...(p + 2))
    }
    /// Everything else up to 15, the most a watch score could ever be.
    static func rest(par: Int?) -> [Int] {
        let first = firstFive(par: par)
        return (1...15).filter { !first.contains($0) }
    }
}

struct ScoreGrid: View {
    let par: Int?
    let current: Int?
    let enabled: Bool
    let pick: (Int) -> Void
    @State private var showMore = false

    var body: some View {
        let first = ScoreName.firstFive(par: par)
        let other = current.flatMap { first.contains($0) ? nil : $0 }
        LazyVGrid(columns: ScoreGrid.three, spacing: 5) {
            ForEach(first, id: \.self) { n in
                ScoreButton(n: n, par: par, on: n == current) { choose(n) }
            }
            Button { showMore = true } label: {
                VStack(spacing: 0) {
                    if let n = other { Text(String(n)).font(Look.number(26)) }
                    Text("More").font(Look.font(other == nil ? 16 : 12, .heavy))
                }
            }
            .buttonStyle(TileButtonStyle(fill: other == nil ? Look.tile : Color.badGolfBlue,
                                         text: other == nil ? .white : Look.onBlue,
                                         height: ScoreGrid.cell))
            .accessibilityLabel("More scores")
        }
        .disabled(!enabled)
        .sheet(isPresented: $showMore) {
            NavigationStack {
                ScrollView {
                    LazyVGrid(columns: ScoreGrid.three, spacing: 5) {
                        ForEach(ScoreName.rest(par: par), id: \.self) { n in
                            ScoreButton(n: n, par: par, on: n == current) { choose(n); showMore = false }
                        }
                    }
                    .padding(.horizontal, 6)
                }
                .watchPage()
                .inlineTitle("Score")
            }
        }
    }

    private func choose(_ n: Int) {
        if n != current { pick(n) }
        wristTap()
    }
    static let three: [GridItem] = Array(repeating: GridItem(.flexible(), spacing: 5), count: 3)
    static var cell: CGFloat { max(44, Look.s(50)) }
}

struct ScoreButton: View {
    let n: Int
    let par: Int?
    let on: Bool
    let action: () -> Void
    var body: some View {
        let name = ScoreName.text(n, par: par)
        Button(action: action) {
            VStack(spacing: -1) {
                Text(String(n)).font(Look.number(27)).monospacedDigit()
                if !name.isEmpty { Text(name).font(Look.font(12)).lineLimit(1) }
            }
        }
        .buttonStyle(TileButtonStyle(fill: on ? Color.badGolfBlue : Look.tile,
                                     text: on ? Look.onBlue : .white,
                                     height: ScoreGrid.cell))
        .accessibilityLabel("\(n) \(name)")
        .accessibilityAddTraits(on ? [.isSelected] : [])
    }
}

// MARK: - One player's hole

struct PlayerHoleView: View {
    @EnvironmentObject var store: RoundStore
    @Environment(\.dismiss) private var dismiss
    let pid: String
    var embedded: Bool = false
    var fixedHole: Int? = nil
    /// "Next: Riley" swaps the player in place. The hole stays the one this screen opened on.
    @State private var movedTo: String?

    private var who: String { movedTo ?? pid }
    private var h: Int { fixedHole ?? store.currentHole }
    private var par: Int? { store.parFor(hole: h) }
    private var p: GroupPlayer? { store.player(who) }
    private var canEdit: Bool { p?.canScore == true }
    private var order: Int { store.orderedPlayers.firstIndex(where: { $0.id == who }) ?? 0 }

    var body: some View {
        if embedded {
            content
        } else {
            ScrollView { content.padding(.horizontal, 6) }
                .id(who)                                     // a new player starts at the top
                .watchPage()
                .inlineTitle("Hole \(h)")
        }
    }

    @ViewBuilder private var content: some View {
        if let p = p {
            VStack(spacing: 6) {
                if !embedded { nameRow(p) }
                ScoreGrid(par: par, current: p.strokes(h), enabled: canEdit) { n in
                    store.setCell(pid: who, hole: h, field: "s", int: n)
                }
                if store.track.putts { puttsRow(p) }
                if store.track.fairways, let par = par, par >= 4 { fairwayRow(p) }
                if store.track.penalties { penaltyRow(p) }
                if store.track.gir, let g = p.girOn(h) {
                    Text(g ? "Green in regulation" : "Missed the green")
                        .font(Look.font(13)).foregroundStyle(g ? Look.good : Look.soft)
                }
                if !canEdit {
                    Text("Scored by your group's scorekeeper")
                        .font(Look.font(12, .semibold)).foregroundStyle(Look.soft)
                        .multilineTextAlignment(.center)
                }
                if !embedded && canEdit { nextButton }
            }
        } else {
            Text("Player not on this card").foregroundStyle(.secondary)
        }
    }

    /// Whose score this is, always in full view above the buttons.
    private func nameRow(_ p: GroupPlayer) -> some View {
        HStack(spacing: 6) {
            Avatar(name: p.name, index: order, size: 22)
            Text(p.name.isEmpty ? "Player" : p.name).font(Look.font(15, .heavy)).lineLimit(1).minimumScaleFactor(0.8)
            Spacer(minLength: 2)
            if let par = par { Text("Par \(par)").font(Look.font(13, .semibold)).foregroundStyle(Look.soft) }
        }
        .padding(.horizontal, 6)
    }

    private var nextPlayer: GroupPlayer? {
        let list = store.orderedPlayers
        guard let i = list.firstIndex(where: { $0.id == who }) else { return nil }
        return list[(i + 1)...].first(where: { $0.canScore })
    }

    @ViewBuilder private var nextButton: some View {
        if let n = nextPlayer {
            let i = store.orderedPlayers.firstIndex(where: { $0.id == n.id }) ?? 0
            Button { movedTo = n.id; wristTap() } label: {
                HStack(spacing: 7) {
                    Avatar(name: n.name, index: i, size: 24)
                    Text("Next: \(n.name.isEmpty ? "Player" : n.name)").font(Look.font(15, .heavy)).lineLimit(1).minimumScaleFactor(0.7)
                    Image(systemName: "chevron.right").font(.system(size: 13, weight: .heavy))
                }
                .padding(.horizontal, 8)
            }
            .buttonStyle(TileButtonStyle(fill: Look.action))
        } else if store.isGroup {
            Button { dismiss() } label: { Text("Done").font(Look.font(15, .heavy)) }
                .buttonStyle(TileButtonStyle(fill: Look.action))
        }
    }

    // Putts: one tap. 3+ goes up one on every further tap (to 10). Tapping the chosen
    // 0, 1 or 2 again takes it off, the way the − button used to.
    private func puttsRow(_ p: GroupPlayer) -> some View {
        let cur = p.puttsOn(h)
        return statRow("Putts") {
            ForEach(0..<3, id: \.self) { n in
                chip(String(n), label: "Putts \(n)", on: cur == n) {
                    store.setCell(pid: who, hole: h, field: "p", int: cur == n ? nil : n)
                }
            }
            chip((cur ?? 0) >= 3 ? String(cur ?? 3) : "3+", label: "3 or more putts", on: (cur ?? 0) >= 3) {
                let c = cur ?? 0
                store.setCell(pid: who, hole: h, field: "p", int: c < 3 ? 3 : min(10, c + 1))
            }
        }
    }

    private func penaltyRow(_ p: GroupPlayer) -> some View {
        let cur = p.penalties(h) ?? 0
        return statRow("Penalties") {
            ForEach(0..<4, id: \.self) { n in
                chip(String(n), label: "Penalties \(n)", on: cur == n) {
                    if n != cur { store.setCell(pid: who, hole: h, field: "pen", int: n) }
                }
            }
        }
    }

    // Fairway: Left · Hit · Right. Tapping the chosen one clears it.
    private func fairwayRow(_ p: GroupPlayer) -> some View {
        let cur = p.fairway(h)
        return statRow(cur == "M" ? "Fairway \u{00B7} missed" : "Fairway") {
            fairway("L", "Left", cur)
            fairway("H", "Hit", cur)
            fairway("R", "Right", cur)
        }
    }
    private func fairway(_ code: String, _ text: String, _ cur: String?) -> some View {
        let on = cur == code
        return chip(text, label: "Fairway \(text)", on: on, size: 15,
                    fill: code == "H" ? Look.good : Color.badGolfAmber, ink: Look.onGood) {
            store.setCell(pid: who, hole: h, field: "fw", str: on ? nil : code)
        }
    }

    private func statRow<C: View>(_ title: String, @ViewBuilder _ buttons: () -> C) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(title).font(Look.font(13)).foregroundStyle(Look.soft).padding(.leading, 6)
            HStack(spacing: 4) { buttons() }
        }
        .disabled(!canEdit)
    }
    private func chip(_ text: String, label: String, on: Bool, size: CGFloat = 19,
                      fill: Color = Color.badGolfBlue, ink: Color = Look.onBlue,
                      _ action: @escaping () -> Void) -> some View {
        Button { action(); wristTap() } label: {
            Text(text).font(Look.number(size)).lineLimit(1).minimumScaleFactor(0.7)
        }
        .buttonStyle(TileButtonStyle(fill: on ? fill : Look.tile, text: on ? ink : .white, radius: 14))
        .accessibilityLabel(label)
        .accessibilityAddTraits(on ? [.isSelected] : [])
    }
}

// MARK: - Scores that haven't reached the phone

/// Shows only when scores have really been waiting a few seconds: every tap is "queued"
/// for a moment before it is sent, and that must not flash on screen.
struct WaitingBanner: View {
    @EnvironmentObject var store: RoundStore
    @State private var shown = 0

    var body: some View {
        Group {
            if shown > 0 {
                VStack(alignment: .leading, spacing: 1) {
                    Text(shown == 1 ? "1 score waiting" : "\(shown) scores waiting")
                        .font(Look.font(15, .heavy)).foregroundStyle(Color.badGolfAmber)
                    Text("They send when your phone is back in range.")
                        .font(Look.font(12, .semibold))
                        .fixedSize(horizontal: false, vertical: true)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 11).padding(.vertical, 7)
                .background(Color(red: 0x4a/255, green: 0x3a/255, blue: 0x08/255), in: RoundedRectangle(cornerRadius: 16))
            } else {
                Color.clear.frame(height: 0)
            }
        }
        .task(id: waiting) {
            if waiting < 0 { return }                        // sending: keep what is showing until it settles
            if waiting > 0 && shown == 0 {
                try? await Task.sleep(nanoseconds: 3_000_000_000)
                if Task.isCancelled { return }
            }
            shown = waiting
        }
    }

    /// How many are queued; 0 when all sent; -1 while a send is in progress.
    private var waiting: Int {
        switch store.syncState {
        case .idle, .synced:   return 0
        case .queued(let n):   return n
        case .syncing, .error: return -1
        }
    }
}

// MARK: - Finish / Close

struct RoundActionsView: View {
    @EnvironmentObject var store: RoundStore
    @State private var showFinish = false

    var body: some View {
        VStack(spacing: 6) {
            WaitingBanner()
            if store.canFinish {
                Button { showFinish = true } label: {
                    Label("Finish round", systemImage: "checkmark").font(Look.font(15, .heavy))
                }
                .buttonStyle(TileButtonStyle(fill: Look.good, text: Look.onGood))
                .sheet(isPresented: $showFinish) { FinishView() }
            }
            if let note = store.finishNote {
                Text(note)
                    .font(Look.font(12, .semibold))
                    .foregroundStyle(Look.soft)
                    .multilineTextAlignment(.center)
            }
            CloseOnWatchButton(title: "Close on watch") { store.closeOnWatch() }
        }
        .frame(maxWidth: .infinity)
        .padding(.bottom, 6)
    }
}

/// v926: the escape hatch. Closes the round on the watch only; the phone is untouched.
struct CloseOnWatchButton: View {
    let title: String
    let close: () -> Void
    @State private var confirm = false
    var body: some View {
        Button { confirm = true } label: { Text(title).font(Look.font(14)) }
            .buttonStyle(TileButtonStyle())
            .confirmationDialog("Close this round on the watch?", isPresented: $confirm, titleVisibility: .visible) {
                Button("Close on watch", role: .destructive) { close() }
                Button("Cancel", role: .cancel) {}
            } message: {
                Text("Your scores stay safe on your phone. The watch clears until a new round starts \u{2014} or tap Check again to reattach.")
            }
    }
}

struct FinishView: View {
    @EnvironmentObject var store: RoundStore
    @Environment(\.dismiss) private var dismiss

    /// Holes with a score missing for anyone on the card.
    private var blanks: Int {
        let holes = 1...max(1, store.holeCount)
        if store.players.isEmpty { return holes.filter { store.score(for: $0) <= 0 }.count }
        return holes.filter { h in store.players.contains { ($0.strokes(h) ?? 0) <= 0 } }.count
    }
    private var line: String {
        let b = blanks
        if b == 0 { return "All \(store.holeCount) holes are in. If your phone has a question, answer it there." }
        return (b == 1 ? "1 hole is" : "\(b) holes are") + " missing a score. Your phone asks about it."
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 7) {
                Text("Finish round?").font(Look.font(19, .heavy))
                Text(line)
                    .font(Look.font(13, .semibold)).foregroundStyle(Look.soft)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
                Button {
                    Task { await store.requestFinish() }
                    dismiss()
                } label: { Label("Finish", systemImage: "checkmark").font(Look.font(16, .heavy)) }
                    .buttonStyle(TileButtonStyle(fill: Look.good, text: Look.onGood))
                CloseOnWatchButton(title: "Close on watch only") {
                    // Let this sheet go first; closing the round removes the page under it.
                    let st = store
                    dismiss()
                    Task { @MainActor in
                        try? await Task.sleep(nanoseconds: 400_000_000)
                        st.closeOnWatch()
                    }
                }
            }
            .padding(.horizontal, 8)
        }
        .watchPage()
    }
}

// MARK: - Units page

struct UnitsView: View {
    @EnvironmentObject var store: RoundStore

    var body: some View {
        Group {
            if let st = store.round?.standings, !st.games.isEmpty {
                ScrollView {
                    VStack(spacing: 8) {
                        if let chips = st.chips, !chips.isEmpty { matches(chips) }
                        Text(store.round?.isEvent == true ? "Group units \u{00B7} thru \(st.thru)" : "Thru \(st.thru)")
                            .font(Look.font(13)).foregroundStyle(Look.soft)
                            .frame(maxWidth: .infinity, alignment: .leading).padding(.leading, 8)
                        CardBox {
                            ForEach(Array(board(st).enumerated()), id: \.element.id) { i, row in
                                if i > 0 { RowLine() }
                                UnitsRow(row: row)
                            }
                        }
                        Text("Your games").font(Look.font(13)).foregroundStyle(Look.soft)
                            .frame(maxWidth: .infinity, alignment: .leading).padding(.leading, 8)
                        ForEach(st.games) { g in
                            NavigationLink(value: g.key) { gameRow(g) }
                                .buttonStyle(TileButtonStyle())
                        }
                    }
                    .padding(.horizontal, 6)
                }
            } else {
                VStack(spacing: 6) {
                    Image(systemName: "list.number").font(.system(size: 26)).foregroundStyle(Color.badGolfBlue)
                    Text("No games this round").font(Look.font(16, .heavy))
                    Text("Just keeping score.").font(Look.font(13, .semibold)).foregroundStyle(Look.soft)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .watchPage()
        .inlineTitle("Units")
        .navigationDestination(for: String.self) { key in GameUnitsView(key: key) }
    }

    // v1911: the GPS screen's match chips ("vs KW · 2 UP")
    private func matches(_ chips: [MatchChip]) -> some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 5), count: chips.count == 1 ? 1 : 2), spacing: 5) {
            ForEach(Array(chips.enumerated()), id: \.offset) { _, c in
                VStack(alignment: .leading, spacing: 0) {
                    Text(c.label).font(Look.font(12)).foregroundStyle(Look.soft)
                    Text(c.text).font(Look.number(18))
                        .foregroundStyle(c.cls == "pos" ? Look.good : (c.cls == "neg" ? Look.bad : Color.white))
                }
                .lineLimit(1).minimumScaleFactor(0.7)
                .frame(maxWidth: .infinity, minHeight: Look.s(48), alignment: .leading)
                .padding(.horizontal, 10)
                .background(Look.tile, in: RoundedRectangle(cornerRadius: 16))
            }
        }
    }

    private func gameRow(_ g: GameUnits) -> some View {
        HStack(spacing: 6) {
            Text(g.label).font(Look.font(15, .heavy)).lineLimit(1).minimumScaleFactor(0.8)
            Spacer(minLength: 4)
            if let meId = store.me?.id {
                let u = g.units[meId] ?? 0
                Text(UnitsFormat.text(u)).font(Look.number(18)).monospacedDigit().foregroundStyle(Look.units(u))
            }
            Image(systemName: "chevron.right").font(.system(size: 12, weight: .heavy)).foregroundStyle(Look.soft)
        }
        .padding(.horizontal, 12)
    }

    private func board(_ st: Standings) -> [BoardRow] {
        let all: [BoardRow] = store.players.map { p in
            BoardRow(id: p.id, name: p.name, units: st.units[p.id] ?? 0, me: p.me)
        }
        return all.sorted { $0.units > $1.units }
    }
}

struct UnitsRow: View {
    @EnvironmentObject var store: RoundStore
    let row: BoardRow
    var body: some View {
        HStack(spacing: 7) {
            Avatar(name: row.name, index: store.orderedPlayers.firstIndex(where: { $0.id == row.id }) ?? 0, size: 23)
            Text(row.name).font(Look.font(15, row.me ? .heavy : .semibold)).lineLimit(1).minimumScaleFactor(0.8)
            Spacer(minLength: 4)
            Text(UnitsFormat.text(row.units)).font(Look.number(18)).monospacedDigit()
                .foregroundStyle(Look.units(row.units))
        }
        .frame(minHeight: Look.s(35))
    }
}

struct GameUnitsView: View {
    @EnvironmentObject var store: RoundStore
    let key: String
    private var game: GameUnits? { store.round?.standings?.games.first(where: { $0.key == key }) }
    private var rows: [BoardRow] {
        let g = game
        let all: [BoardRow] = store.players.map { p in
            BoardRow(id: p.id, name: p.name, units: g?.units[p.id] ?? 0, me: p.me)
        }
        return all.sorted { $0.units > $1.units }
    }
    var body: some View {
        ScrollView {
            CardBox {
                ForEach(Array(rows.enumerated()), id: \.element.id) { i, row in
                    if i > 0 { RowLine() }
                    UnitsRow(row: row)
                }
            }
            .padding(.horizontal, 6)
        }
        .watchPage()
        .inlineTitle(game?.label ?? "Game")
    }
}

// MARK: - Final card

struct SummaryView: View {
    @EnvironmentObject var store: RoundStore
    let summary: RoundSummary

    var body: some View {
        ScrollView {
            VStack(spacing: 6) {
                Text(summary.course).font(Look.font(14, .heavy)).lineLimit(2).multilineTextAlignment(.center)
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text("\(summary.strokes)").font(Look.number(56)).monospacedDigit()
                    Text(toParText).font(Look.number(24)).foregroundStyle(Color.badGolfBlue)
                }
                if summary.holes > 0 && summary.holes != 18 {
                    Text("\(summary.holes) holes").font(Look.font(12, .semibold)).foregroundStyle(Look.soft)
                }
                HStack(spacing: 4) {
                    if let p = summary.putts { stat("Putts", "\(p)") }
                    if let f = summary.fairways { stat("Fairways", f) }
                    if let g = summary.girs { stat("Greens", g) }
                }
                if let u = summary.units {
                    HStack {
                        Text("Your units").font(Look.font(15, .heavy))
                        Spacer(minLength: 4)
                        Text(UnitsFormat.text(u)).font(Look.number(20)).monospacedDigit().foregroundStyle(Look.units(u))
                    }
                    .padding(.horizontal, 12)
                    .frame(minHeight: Look.s(37))
                    .background(Look.tile, in: RoundedRectangle(cornerRadius: 14))
                }
                Button { store.dismissSummary() } label: { Text("Done").font(Look.font(15, .heavy)) }
                    .buttonStyle(TileButtonStyle(fill: Look.action))
                    .padding(.horizontal, Look.s(16))
                if !summary.board.isEmpty {
                    CardBox {
                        ForEach(Array(summary.board.prefix(6).enumerated()), id: \.element.id) { i, row in
                            if i > 0 { RowLine() }
                            UnitsRow(row: row)
                        }
                    }
                    .padding(.top, 4)
                }
            }
            .padding(.horizontal, 6)
        }
        .watchPage()
    }

    private var toParText: String {
        summary.toPar == 0 ? "E" : (summary.toPar > 0 ? "+\(summary.toPar)" : "\(summary.toPar)")
    }
    private func stat(_ k: String, _ v: String) -> some View {
        VStack(spacing: 0) {
            Text(v).font(Look.number(16)).monospacedDigit()
            Text(k).font(Look.font(12, .semibold)).foregroundStyle(Look.soft)
        }
        .lineLimit(1).minimumScaleFactor(0.7)
        .frame(maxWidth: .infinity, minHeight: Look.s(42))
        .background(Look.tile, in: RoundedRectangle(cornerRadius: 14))
    }
}
