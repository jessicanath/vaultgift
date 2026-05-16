# Local Setup Guide

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | ≥ 20 | [nodejs.org](https://nodejs.org) |
| npm | ≥ 10 | Bundled with Node |
| PostgreSQL | ≥ 14 | Or use Docker |
| Redis | ≥ 7 | Or use Docker |
| Rust + wasm32 | stable | For contract work only |
| Stellar CLI | latest | For contract work only |

## Option A — Docker (fastest)

```bash
git clone https://github.com/jessicanath/vaultgift.git
cd vaultgift
cp .env.local.example .env.local
# Fill in PAYSTACK_SECRET_KEY, TERMII_API_KEY, NEXTAUTH_SECRET, CRON_SECRET
docker-compose -f docker-compose.dev.yml up
```

The app runs at http://localhost:3000. PostgreSQL and Redis are started automatically.

## Option B — Manual

### 1. Clone and install

```bash
git clone https://github.com/jessicanath/vaultgift.git
cd vaultgift
npm install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in:

| Variable | Where to get it |
|----------|----------------|
| `NEXTAUTH_SECRET` | `openssl rand -hex 32` |
| `CRON_SECRET` | `openssl rand -hex 32` |
| `PAYSTACK_SECRET_KEY` | [dashboard.paystack.com](https://dashboard.paystack.com) |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Same Paystack dashboard |
| `PAYSTACK_WEBHOOK_SECRET` | Set in Paystack webhook settings |
| `TERMII_API_KEY` | [termii.com](https://termii.com) |
| `STELLAR_PLATFORM_SECRET_KEY` | Generate with `stellar keys generate` |

### 3. Database

```bash
createdb vaultgift
npm run db:migrate
```

### 4. Start dev server

```bash
npm run dev
```

Open http://localhost:3000.

## Smart Contract (optional)

### Install Rust

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup target add wasm32-unknown-unknown
```

### Build and test

```bash
npm run contract:build
npm run contract:test
```

### Deploy to testnet

```bash
# Fund your platform account on testnet first:
stellar keys generate platform --network testnet
stellar keys fund platform --network testnet

STELLAR_NETWORK=testnet npm run contract:deploy
# Copy the printed contract ID into .env.local
```

## Paystack Webhook (local testing)

Use [ngrok](https://ngrok.com) or [Stripe CLI](https://stripe.com/docs/stripe-cli) to expose your local server:

```bash
ngrok http 3000
# Set https://YOUR_NGROK_URL/api/payments/webhook in Paystack dashboard
```

## Cron Job

The unlock scheduler runs at `POST /api/cron/unlock` with the `x-cron-secret` header. In production, configure a cron service (e.g. Vercel Cron, GitHub Actions schedule, or a simple crontab) to call it every 5 minutes.

```bash
curl -X POST http://localhost:3000/api/cron/unlock \
  -H "x-cron-secret: YOUR_CRON_SECRET"
```
