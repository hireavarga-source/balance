# BALANCE iPad HealthKit companion — implementation scaffold

This folder contains the native HealthKit observer layer for the iPad companion app.

## What it covers
- Requests read access for body mass, BMI, body-fat percentage, height and lean body mass.
- Enables HealthKit background delivery for those data types.
- Registers observer queries and fetches recent samples when Apple Health reports a change.
- Exposes measurements through `onMeasurementsReceived`.

## What is still required before this can run on the iPad
1. Create/open an iOS app target in Xcode on a Mac.
2. Add the HealthKit capability and the `com.apple.developer.healthkit` entitlement.
3. Add the following Info.plist usage descriptions:
   - `NSHealthShareUsageDescription`: "BALANCE liest deine Körpermesswerte aus Apple Health, um deinen Fortschritt zu aktualisieren."
   - `NSHealthUpdateUsageDescription` is not required because BALANCE does not write to Health.
4. Add this Swift file to the iOS app target and call `requestAuthorization` after the user enables Health sync.
5. Implement `onMeasurementsReceived` using the signed-in BALANCE user's authenticated backend session. Merge samples by HealthKit UUID to prevent duplicates.
6. Keep the existing web app for desktop use; the native iPad companion must sync into the same user data model.

## Important platform limits
- HealthKit background delivery is best-effort; iPadOS may delay delivery or suspend the app.
- HealthKit does not reveal whether read permission was denied or simply no data exists.
- A native iOS build, signing and installation require Xcode on macOS and the user's explicit Health permissions.
- This scaffold is not yet a complete installable app and does not transmit health data until the authenticated sync handler is implemented.
