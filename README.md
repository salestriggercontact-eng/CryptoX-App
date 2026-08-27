# CryptoX — Full Crypto Exchange App

Two folders:

- **backend/** — Node.js + Express + Prisma + SQLite. Real accounts, JWT auth,
  wallets, trades, orders, price alerts, live prices from CoinGecko.
- **mobile/** — React Native (Expo) app matching the CryptoX UI: onboarding,
  home, markets, trade (buy/sell/convert), wallet, deposit/withdraw, history,
  orders, coin detail with live chart, P2P (UI demo), account/security,
  settings, price alerts, help center.

## 1. Start the backend

```bash
cd backend
npm install
cp .env.example .env
# open .env and set JWT_SECRET to any long random string

npx prisma migrate dev --name init
npm run dev
```

You should see: `CryptoX backend running on http://localhost:4000`
Test it: open `http://localhost:4000/health` in a browser — should return `{"status":"ok"}`.

## 2. Point the mobile app at your backend

Open `mobile/src/api/client.js` and change:

```js
export const API_BASE_URL = 'http://localhost:4000/api';
```

- **Testing in a simulator on the same machine**: `localhost` works.
- **Testing on a real phone with Expo Go**: replace `localhost` with your
  computer's LAN IP (e.g. `http://192.168.1.5:4000/api`). Find it with
  `ipconfig` (Windows) or `ifconfig`/`ipconfig getifaddr en0` (Mac).
  Phone and computer must be on the same Wi-Fi network.

## 3. Start the mobile app

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with the **Expo Go** app (iOS/Android) or press `a`/`i` for
an emulator.

## 4. Try it out

1. Sign up with any email/password (min 8 characters) — this creates a real
   user row in the database with empty wallets.
2. Go to **Wallet → Deposit** and simulate a deposit (e.g. 1000 USDT) to fund
   the account — a real transaction row + balance update happens.
3. Go to **Trade → Buy** and buy some BTC at the live market price.
4. Check **Wallet** — your BTC balance updates for real, pulled from the DB.
5. Check **Wallet → History** — see your deposit and buy transactions.

## What's real vs. simulated

| Feature | Status |
|---|---|
| Signup/login, password hashing, JWT | Real |
| Wallet balances stored in database | Real |
| Buy/Sell/Convert math using live prices | Real (CoinGecko public API) |
| Transaction history | Real |
| Limit/market order placement | Real (orders saved, not matched against a live order book) |
| Price alerts | Real (saved; no push-notification trigger wired up yet) |
| Deposits | Simulated — a real exchange needs blockchain-node integration or a custody provider (e.g. Fireblocks) with webhook confirmations |
| Withdrawals | Simulated — same as above, no funds actually leave anywhere |
| P2P trading | UI only — needs its own marketplace/escrow backend |
| KYC / identity verification | Not implemented — legally required before operating a real exchange in most countries |

## Going further

- Swap SQLite for Postgres for production (`backend/README.md` has the steps).
- Add a real order-matching engine if you want actual limit-order execution.
- Add push notifications (Expo Notifications) for price alerts.
- Add proper KYC (e.g. Sumsub, Onfido) and AML compliance before handling real funds.
