import Foundation
import HealthKit

/// Receives new body measurements written to Apple Health and forwards them
/// to the BALANCE app layer. The host iOS app must provide the sync handler.
final class BalanceHealthKitSyncManager {
    static let shared = BalanceHealthKitSyncManager()

    private let store = HKHealthStore()
    private let types: [HKQuantityType] = [
        .quantityType(forIdentifier: .bodyMass)!,
        .quantityType(forIdentifier: .bodyMassIndex)!,
        .quantityType(forIdentifier: .bodyFatPercentage)!,
        .quantityType(forIdentifier: .height)!,
        .quantityType(forIdentifier: .leanBodyMass)!
    ]

    /// The native host app must implement this by merging measurements into
    /// the signed-in user's BALANCE data and syncing to the existing backend.
    var onMeasurementsReceived: (([BalanceHealthMeasurement]) -> Void)?

    private init() {}

    var isAvailable: Bool { HKHealthStore.isHealthDataAvailable() }

    func requestAuthorization(completion: @escaping (Result<Void, Error>) -> Void) {
        guard isAvailable else {
            completion(.failure(HealthSyncError.healthDataUnavailable))
            return
        }

        store.requestAuthorization(toShare: [], read: Set(types)) { [weak self] _, error in
            if let error {
                completion(.failure(error))
                return
            }
            self?.enableBackgroundDelivery(completion: completion)
        }
    }

    private func enableBackgroundDelivery(completion: @escaping (Result<Void, Error>) -> Void) {
        let group = DispatchGroup()
        var firstError: Error?

        for type in types {
            group.enter()
            store.enableBackgroundDelivery(for: type, frequency: .immediate) { _, error in
                if firstError == nil { firstError = error }
                group.leave()
            }
        }

        group.notify(queue: .main) {
            if let firstError {
                completion(.failure(firstError))
            } else {
                self.startObservers()
                completion(.success(()))
            }
        }
    }

    func startObservers() {
        for type in types {
            let query = HKObserverQuery(sampleType: type, predicate: nil) { [weak self] _, completion, error in
                guard let self else {
                    completion()
                    return
                }
                if error == nil {
                    self.fetchLatest(type: type) { measurements in
                        if !measurements.isEmpty {
                            DispatchQueue.main.async {
                                self.onMeasurementsReceived?(measurements)
                            }
                        }
                        completion()
                    }
                } else {
                    completion()
                }
            }
            store.execute(query)
        }
    }

    private func fetchLatest(type: HKQuantityType, completion: @escaping ([BalanceHealthMeasurement]) -> Void) {
        let sort = NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)
        let query = HKSampleQuery(sampleType: type, predicate: nil, limit: 20, sortDescriptors: [sort]) { _, samples, _ in
            let values = (samples as? [HKQuantitySample] ?? []).map {
                BalanceHealthMeasurement(
                    identifier: $0.uuid.uuidString,
                    metric: BalanceHealthMetric(identifier: type.identifier),
                    value: $0.quantity.doubleValue(for: Self.unit(for: type)),
                    unit: Self.unitName(for: type),
                    startDate: $0.startDate,
                    endDate: $0.endDate,
                    source: $0.sourceRevision.source.name
                )
            }
            completion(values)
        }
        store.execute(query)
    }

    private static func unit(for type: HKQuantityType) -> HKUnit {
        switch type.identifier {
        case HKQuantityTypeIdentifier.bodyMass.rawValue,
             HKQuantityTypeIdentifier.leanBodyMass.rawValue:
            return .gramUnit(with: .kilo)
        case HKQuantityTypeIdentifier.bodyMassIndex.rawValue:
            return .count()
        case HKQuantityTypeIdentifier.bodyFatPercentage.rawValue:
            return .percent()
        case HKQuantityTypeIdentifier.height.rawValue:
            return .meter()
        default:
            return .count()
        }
    }

    private static func unitName(for type: HKQuantityType) -> String {
        switch type.identifier {
        case HKQuantityTypeIdentifier.bodyMass.rawValue,
             HKQuantityTypeIdentifier.leanBodyMass.rawValue: return "kg"
        case HKQuantityTypeIdentifier.bodyMassIndex.rawValue: return "BMI"
        case HKQuantityTypeIdentifier.bodyFatPercentage.rawValue: return "%"
        case HKQuantityTypeIdentifier.height.rawValue: return "m"
        default: return ""
        }
    }
}

struct BalanceHealthMeasurement: Codable {
    let identifier: String
    let metric: BalanceHealthMetric
    let value: Double
    let unit: String
    let startDate: Date
    let endDate: Date
    let source: String
}

enum BalanceHealthMetric: String, Codable {
    case weight = "HKQuantityTypeIdentifierBodyMass"
    case bmi = "HKQuantityTypeIdentifierBodyMassIndex"
    case bodyFat = "HKQuantityTypeIdentifierBodyFatPercentage"
    case height = "HKQuantityTypeIdentifierHeight"
    case leanBodyMass = "HKQuantityTypeIdentifierLeanBodyMass"

    init(identifier: String) {
        self = BalanceHealthMetric(rawValue: identifier) ?? .weight
    }
}

enum HealthSyncError: Error {
    case healthDataUnavailable
}
