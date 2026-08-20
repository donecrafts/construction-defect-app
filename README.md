# SiteLedger — construction defect tracker

SiteLedger is an **Expo / React Native** punch-list app. Open it on your phone with **Expo Go**.

## Run on Windows PowerShell + Expo Go

Install [Git](https://git-scm.com), [Node.js LTS](https://nodejs.org), and **Expo Go** on your phone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) or [iOS](https://apps.apple.com/app/expo-go/id982107779)).

Then paste these commands in **PowerShell**:

```powershell
cd $HOME\Documents
git clone https://github.com/donecrafts/construction-defect-app.git
cd construction-defect-app
git checkout cursor/construction-defect-tracker-5644
npm install
npx expo start --tunnel
```

When the QR code appears:

1. **Android:** open **Expo Go** → tap **Scan QR code**.
2. **iPhone:** open the **Camera** app, scan the QR code, then open in **Expo Go**.

`--tunnel` is the reliable option on Windows so your phone can reach the packager even if LAN discovery is blocked.

If you already cloned the repo, skip clone and run:

```powershell
cd $HOME\Documents\construction-defect-app
git fetch origin
git checkout cursor/construction-defect-tracker-5644
git pull origin cursor/construction-defect-tracker-5644
npm install
npx expo start --tunnel
```

Same Wi‑Fi, no tunnel:

```powershell
npx expo start
```

## Scripts

```powershell
npm start              # expo start
npm run start:tunnel   # expo start --tunnel
npm test
```

Pick a persona on the login screen. **Trades → Reset demo data** restores the seed register.

## Stack

Expo SDK 57, React Native, React Navigation, Zustand (persisted), Vitest for domain tests.
