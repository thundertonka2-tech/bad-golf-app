// Bad Golf Watch — Scoring for my own card only.
// Used when the phone's hand-off carries no group (an older phone build). Same score
// buttons as the group screen; saves through RoundStore.setStrokes as it always has.

import SwiftUI

struct ScoringView: View {
    @EnvironmentObject var store: RoundStore

    var body: some View {
        let h = store.currentHole
        let cur = store.score(for: h)
        VStack(spacing: 0) {
            HoleHeader()
            ScrollView {
                VStack(spacing: 8) {
                    ScoreGrid(par: store.parFor(hole: h), current: cur > 0 ? cur : nil, enabled: true) { n in
                        store.setStrokes(n, hole: h)
                    }
                    Text(store.scoreToParText()).font(Look.number(15)).foregroundStyle(Color.badGolfBlue)
                    WaitingBanner()
                    CloseOnWatchButton(title: "Close on watch") { store.closeOnWatch() }
                }
                .padding(.horizontal, 6)
            }
        }
        .watchPage()
        .inlineTitle("Score")
    }
}
