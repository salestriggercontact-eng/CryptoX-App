# CryptoX Backend

Real database (SQLite by default, easy to swap to Postgres), JWT auth, wallets, trading, orders, alerts.

## Setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env and set a real JWT_SECRET

npx prisma migrate dev --name init
npm run dev
```

Server runs at `http://localhost:4000`. Health check: `GET /health`.

## Switching to Postgres (recommended for production)

1. In `prisma/schema.prisma` change `provider = "sqlite"` to `provider = "postgresql"`.
2. In `.env` set `DATABASE_URL="postgresql://user:password@localhost:5432/cryptox"`.
3. Run `npx prisma migrate dev --name init` again.

## API Overview

| Method | Endpoint                  | Auth | Description                     |
|--------|----------------------------|------|----------------------------------|
| POST   | /api/auth/register         | No   | Create account, returns JWT      |
| POST   | /api/auth/login            | No   | Login, returns JWT               |
| GET    | /api/auth/me               | Yes  | Current user profile             |
| GET    | /api/wallet                | Yes  | All wallet balances              |
| POST   | /api/wallet/deposit        | Yes  | Add funds (demo deposit)         |
| POST   | /api/wallet/withdraw       | Yes  | Withdraw funds                   |
| GET    | /api/wallet/history        | Yes  | Transaction history              |
| GET    | /api/market/prices         | No   | Live prices for supported coins  |
| GET    | /api/market/chart/:symbol  | No   | Historical chart data            |
| POST   | /api/trade/buy             | Yes  | Buy crypto with fiat/stablecoin  |
| POST   | /api/trade/sell            | Yes  | Sell crypto for fiat/stablecoin  |
| POST   | /api/trade/convert         | Yes  | Convert one coin to another      |
| GET    | /api/orders                | Yes  | List orders                      |
| POST   | /api/orders                | Yes  | Place limit/market order         |
| DELETE | /api/orders/:id            | Yes  | Cancel one order                 |
| DELETE | /api/orders                | Yes  | Cancel all open orders           |
| GET    | /api/alerts                | Yes  | List price alerts                |
| POST   | /api/alerts                | Yes  | Create price alert               |
| PATCH  | /api/account/profile       | Yes  | Update name/phone/avatar         |
| PATCH  | /api/account/security      | Yes  | Toggle 2FA / biometric           |
| POST   | /api/account/change-password | Yes | Change password                |

All authenticated routes need header: `Authorization: Bearer <token>`

## Notes for going to production

- Move JWT_SECRET to a proper secrets manager, never commit `.env`.
- Real deposits/withdrawals require integrating a custody provider or your own
  blockchain node + webhook listeners — this demo simulates them directly.
- KYC/AML compliance is required by law in most jurisdictions before you can
  legally operate a crypto exchange. This codebase does not include that.
