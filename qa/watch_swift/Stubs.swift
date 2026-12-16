// Linux-only stubs so the watch's model / parser / store logic can be type-checked.
import Foundation
struct CLLocation { init(latitude: Double, longitude: Double) {} }
protocol ObservableObject: AnyObject {}
final class StubWillChange { func send() {} }
extension ObservableObject { var objectWillChange: StubWillChange { StubWillChange() } }
@propertyWrapper struct Published<V> { var wrappedValue: V; init(wrappedValue: V) { self.wrappedValue = wrappedValue } }
final class WatchConnectivityManager {
    static let shared = WatchConnectivityManager()
    func requestRound() {}
    static var ack = true
    static var lastCells: [CellEdit] = []
    static var lastScores: [Int: HoleScore] = [:]
    static var actions: [String] = []
    func sendScores(roundId: String, scores: [Int: HoleScore], cells: [CellEdit] = [], completion: @escaping (Bool) -> Void) {
        WatchConnectivityManager.lastCells = cells; WatchConnectivityManager.lastScores = scores; completion(WatchConnectivityManager.ack)
    }
    static var lastExtra: [String: Any] = [:]
    func sendAction(_ action: String, roundId: String, extra: [String: Any] = [:], completion: @escaping (Bool) -> Void) { WatchConnectivityManager.actions.append(action + ":" + roundId); WatchConnectivityManager.lastExtra = extra; completion(WatchConnectivityManager.ack) }
}
final class WorkoutSessionManager { static let shared = WorkoutSessionManager(); func stop() {} }

// v2295: yards <-> meters for DistUnit (Geo.swift itself needs SwiftUI + CoreLocation)
enum Geo { static let metersToYards = 1.09361 }
// v2295: Keychain stand-ins (SessionStore keeps the login token there since v2000)
typealias OSStatus = Int32
typealias CFDictionary = [String: Any]
let kSecClass = "class", kSecClassGenericPassword = "genp", kSecAttrService = "svce", kSecAttrAccount = "acct"
let kSecValueData = "v_Data", kSecReturnData = "r_Data", kSecMatchLimit = "m_Limit", kSecMatchLimitOne = "m_LimitOne"
let kSecAttrAccessible = "pdmn", kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly = "cku"
let errSecSuccess: OSStatus = 0
nonisolated(unsafe) var stubKeychain: [String: Data] = [:]
@discardableResult func SecItemAdd(_ a: [String: Any], _ b: UnsafeMutablePointer<AnyObject?>?) -> OSStatus {
    stubKeychain[a[kSecAttrAccount] as? String ?? ""] = a[kSecValueData] as? Data; return 0
}
@discardableResult func SecItemDelete(_ a: [String: Any]) -> OSStatus {
    stubKeychain.removeValue(forKey: a[kSecAttrAccount] as? String ?? ""); return 0
}
func SecItemCopyMatching(_ a: [String: Any], _ b: UnsafeMutablePointer<AnyObject?>?) -> OSStatus {
    guard let d = stubKeychain[a[kSecAttrAccount] as? String ?? ""] else { return -25300 }
    b?.pointee = NSData(data: d); return 0
}
