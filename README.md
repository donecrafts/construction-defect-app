# SiteLedger — construction defect tracker

SiteLedger is an **Expo / React Native** punch-list app. Open it on your phone with **Expo Go**.

## Run on Windows PowerShell + Expo Go

Install [Git](https://git-scm.com), [Node.js LTS](https://nodejs.org), and **Expo Go** on your phone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) or [iOS](https://apps.apple.com/app/expo-go/id982107779)).

### If the project is already cloned

Do **not** install `@expo/ngrok` globally. Install it in the project, free port 8081, then start the tunnel:

```powershell
cd $HOME\Documents\construction-defect-app
git fetch origin
git checkout cursor/construction-defect-tracker-5644
git pull origin cursor/construction-defect-tracker-5644
npm install

Get-NetTCPConnection -LocalPort 8081,8082 -ErrorAction SilentlyContinue |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }

npx expo start --tunnel --port 8081 -c
```

`-c` clears the Metro cache. Fully close Expo Go on the phone (swipe it away), then scan the new QR code.

If it still sits on **Bundling 99%**, use LAN instead of the tunnel (same Wi‑Fi as the PC):

```powershell
npx expo start --lan --port 8081 -c
```

Also update **Expo Go** from the Play Store / App Store so it matches SDK 57.

When Metro is up you should see a **QR code** in the terminal (or press **`c`** to show it).

- **Android:** open **Expo Go** → **Scan QR code**
- **iPhone:** scan with the **Camera** app → open in **Expo Go**

If PowerShell does not draw the QR code, look for a line starting with `exp://` and in Expo Go choose **Enter URL manually**.

### Fresh clone

```powershell
cd $HOME\Documents
git clone https://github.com/donecrafts/construction-defect-app.git
cd construction-defect-app
git checkout cursor/construction-defect-tracker-5644
npm install
npx expo start --tunnel
```

### Same Wi‑Fi, skip tunnel

Phone and PC must be on the same Wi‑Fi. Allow Node.js through Windows Firewall if asked.

```powershell
npx expo start --lan
```

## Scripts

```powershell
npm start              # expo start
npm run start:tunnel   # expo start --tunnel (uses local @expo/ngrok)
npm test
```

Pick a persona on the login screen. **Trades → Reset demo data** restores the seed register.

## Stack

Expo SDK 57, React Native, React Navigation, Zustand (persisted), Vitest for domain tests.
