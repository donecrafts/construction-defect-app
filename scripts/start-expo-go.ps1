# Stop leftover Metro, then start Expo Go in production mode (avoids 99% hang).
Get-NetTCPConnection -LocalPort 8081,8082 -ErrorAction SilentlyContinue |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }

npx expo start --tunnel --no-dev --minify --port 8081 -c
