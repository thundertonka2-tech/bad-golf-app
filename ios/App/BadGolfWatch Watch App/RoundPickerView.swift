// Bad Golf Watch — Launch / empty states
// Shown only when there's no active round to display. The common case
// (active round) skips straight to Distance.

import SwiftUI

struct RoundPickerView: View {
    @EnvironmentObject var store: RoundStore
    @State private var loading = false

    var body: some View {
        ScrollView {
            VStack(spacing: 6) {
                Image("WatchLogo").resizable().scaledToFit()
                    .frame(width: Look.s(98), height: Look.s(61))
                    .accessibilityLabel("Bad Golf")

                if !store.signedIn {
                    Text("Open Bad Golf on your phone to sign in.")
                        .font(Look.font(15, .semibold)).multilineTextAlignment(.center)
                        .foregroundStyle(Look.soft)
                } else {
                    Text("No round yet").font(Look.font(18, .heavy))
                    Text("Start one on your phone.")
                        .font(Look.font(14, .semibold)).multilineTextAlignment(.center)
                        .foregroundStyle(Look.soft)
                    Button {
                        loading = true
                        // v926: an explicit "Check again" is the user asking to
                        // reattach — lift any "closed on watch" dismissal, then
                        // ask the phone AND Supabase for the current round.
                        store.clearDismissal()
                        WatchConnectivityManager.shared.requestRound()
                        Task { await store.refreshFromSupabase(); loading = false }
                    } label: {
                        if loading { ProgressView() } else { Text("Check again").font(Look.font(15, .heavy)) }
                    }
                    .buttonStyle(TileButtonStyle(fill: Look.action))
                    .padding(.top, 4)
                    .padding(.horizontal, Look.s(20))
                }
            }
            .frame(maxWidth: .infinity)
            .padding(.horizontal, 8)
        }
        .background(Color.black.ignoresSafeArea())
        .onAppear { WatchConnectivityManager.shared.requestRound() }
    }
}
