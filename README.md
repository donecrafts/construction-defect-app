# SiteLedger — construction defect tracker

SiteLedger is an **Expo / React Native** punch-list app. Open it on your phone with **Expo Go**.

## Test on your PC (localhost)

In PowerShell:

```powershell
cd $HOME\Documents\construction-defect-app
git pull origin cursor/construction-defect-tracker-5644
npm install
npx expo start --web --localhost --port 8081
```

Then open this in Chrome or Edge:

**http://localhost:8081**

If PowerShell says port 8081 is already in use and switches to 8082, use:

**http://localhost:8082**

Press `Ctrl+C` in PowerShell to stop it.

## Expo Go stuck at Bundling 99%

Use **production mode**. The normal debug bundle often hangs at 99% on Windows + tunnel.

Fully close Expo Go on the phone (swipe it away), then paste this in PowerShell:

```powershell
cd $HOME\Documents\construction-defect-app
git pull origin cursor/construction-defect-tracker-5644
npm install

Get-NetTCPConnection -LocalPort 8081,8082 -ErrorAction SilentlyContinue |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }

npx expo start --tunnel --no-dev --minify --port 8081 -c
```

Wait until the QR code appears, then open Expo Go and scan **that new** QR.

Same Wi‑Fi as the PC, no tunnel:

```powershell
npx expo start --lan --no-dev --minify --port 8081 -c
```

Android USB (most reliable on Windows): enable USB debugging, plug the phone in, then:

```powershell
adb reverse tcp:8081 tcp:8081
npx expo start --localhost --no-dev --minify --port 8081 -c
```

Update **Expo Go** from the Play Store so it matches SDK 57.

## Fresh clone

```powershell
cd $HOME\Documents
git clone https://github.com/donecrafts/construction-defect-app.git
cd construction-defect-app
git checkout cursor/construction-defect-tracker-5644
npm install
npx expo start --tunnel --no-dev --minify --port 8081 -c
```

## Scripts

```powershell
npm start              # tunnel, production bundle (recommended for Expo Go)
npm run start:lan      # same Wi-Fi
npm run start:usb      # USB + adb reverse
npm test
```

Pick a persona on the login screen. **Trades → Reset demo data** restores the seed register.
