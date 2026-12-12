# SkyPulse Android & Google Play Store Release Guide

## 1. Application Identity
- **App Name:** `SkyPulse`
- **Tagline:** `Capturing Stories Beyond Sight.`
- **Android Application ID:** `com.skypulse.app`
- **Version:** `1.0.0` (`versionCode: 1`)
- **Modules Included in Single APK/AAB:**
  1. **Customer Experience (`#/`)**: Homepage, Services, Packages & Pricing, Booking Flow (`#/booking`), Booking Confirmation & Shareable TXT Receipt, Profile, Booking History
  2. **Admin Dashboard (`#/admin/login`)**: Overview & Analytics, Booking Management, Customer Management, Pilot Management, Services & Packages, Demo Payment Ledger, Reports CSV Export, Settings
  3. **Pilot Partner App (`#/pilot/login`)**: Pilot Cockpit, Assigned Jobs, Mission Details & Pre-Flight Checklist, Daily/Weekly/Monthly Schedule & Availability, Profile, Earnings Overview

---

## 2. Demo Data & Pre-Production Backend Checklist
Currently, all three modules operate frontend-only without backend APIs:
- **Customer module** stores profile, saved locations, and bookings in `localStorage` under `skypulse_customer_state_v1` (seeded from [src/data/sampleData.ts](src/data/sampleData.ts)).
- **Admin & Pilot modules** share `localStorage` under `skypulse_portal_state_v2` (seeded from [src/data/mockData.ts](src/data/mockData.ts)).

Before distributing to public Play Store users, connect:
1. Real user/admin/pilot authentication (`AdminLogin.tsx`, `PilotLogin.tsx`, `SkyPulseContext.tsx`) and remove the frontend demo quick-fill shortcuts and sample passwords.
2. Live backend APIs for bookings, dispatch assignments, DGCA airspace verification, GST payment gateway settlement, and real deliverable uploads (instead of local `localStorage` and object-URL previews).
3. Server-backed notifications (Firebase Cloud Messaging) if push notifications are required.

---

## 3. Security & Signing Setup
- **Network Security Config:** [android/app/src/main/res/xml/network_security_config.xml](android/app/src/main/res/xml/network_security_config.xml) disables unencrypted cleartext HTTP traffic (`cleartextTrafficPermitted="false"`).
- **Backup Disabled:** `android:allowBackup="false"` in `AndroidManifest.xml`.
- **Upload Signing Keystore Location (Outside Git Repository):**
  - Keystore: `~/.android/skypulse-upload-keystore.jks`
  - Properties: `~/.android/skypulse-signing.properties`
  - **CRITICAL:** Never commit `.jks` or `signing.properties` files to Git. Back up `~/.android/skypulse-upload-keystore.jks` and its passwords in a secure password manager/vault—losing the upload key prevents updating the app on Google Play unless Play App Signing key reset is used.

---

## 4. Build Commands

From the project root:

```powershell
# 1. Build React/Vite web bundle and sync into Android WebView
npm run cap:sync

# 2. Generate a signed release Android App Bundle (.aab)
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
cd android
.\gradlew.bat bundleRelease
```

Release `.aab` output path:
`android/app/build/outputs/bundle/release/app-release.aab`

Optional debug APK for sideloading on a connected phone/emulator:
```powershell
.\gradlew.bat assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 5. Google Play Console Publication Checklist
1. **Create App:** In Google Play Console, select **Create app** -> Name: `SkyPulse`, Default language: `English`, Type: `App`, Free/Paid.
2. **Play App Signing:** Enroll in **Play App Signing** (recommended) and upload `android/app/build/outputs/bundle/release/app-release.aab` (signed with your upload key) to an **Internal testing** track first.
3. **Store Listing Assets:**
   - App icon: 512x512 PNG (`resources/icon-only.png` scaled or direct 512 PNG)
   - Feature graphic: 1024x500 PNG featuring SkyPulse branding (`#14223D` Denim + aerial imagery)
   - Phone screenshots: 2–8 screenshots captured across Customer Home, Booking Wizard, Admin Dashboard, and Pilot Jobs
4. **App Content Declarations:**
   - **Privacy Policy URL:** Host your live Privacy Policy page matching the in-app Privacy Policy modal content and enter its HTTPS URL in **App content -> Privacy policy**.
   - **App Access:** Provide reviewer test credentials or instructions if Admin/Pilot login screens are audited during Play review, and clearly clarify role boundaries.
   - **Data Safety & Permissions:** Declare only network/connectivity usage (`INTERNET`, `ACCESS_NETWORK_STATE`) and user-initiated share/export usage; no background location, contacts, or intrusive permissions are declared in `AndroidManifest.xml`.
   - **Target Audience & Content Rating:** Complete IARC questionnaire.
5. **Internal -> Closed -> Production Rollout:** Validate startup, splash transition, hardware Back button navigation, soft keyboard scrolling, and all Customer/Admin/Pilot routes on a physical Android device or Play Pre-launch report before promoting to Production.
