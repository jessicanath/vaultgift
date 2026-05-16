# Vaultgift

**Time-locked cash gifts on the Stellar blockchain.**

Send money that stays completely hidden until a surprise unlock date. Built on Stellar Soroban.

[![CI](https://github.com/jessicanath/vaultgift/actions/workflows/ci.yml/badge.svg)](https://github.com/jessicanath/vaultgift/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Built on Stellar](https://img.shields.io/badge/built%20on-Stellar-black.svg)](https://stellar.org)
[![Soroban](https://img.shields.io/badge/smart%20contracts-Soroban-purple.svg)](https://soroban.stellar.org)

---

## What is Vaultgift?

Vaultgift lets anyone send a cash gift that is locked on-chain until a chosen date. The recipient cannot access the funds until the unlock moment — creating genuine surprise and anticipation.

**Use cases:** birthdays, anniversaries, Valentine's Day, graduations, holiday surprises.

**Target market:** Nigerians sending to Nigerians, with NGN on-ramp via Paystack and USDC settlement on Stellar.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Next.js App                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Pages       │  │  API Routes  │  │  Server Services │  │
│  │  /send       │  │  /api/gifts  │  │  gift.service    │  │
│  │  /dashboard  │  │  /api/auth   │  │  claim.service   │  │
│  │  /auth/login │  │  /api/cron   │  │  scheduler       │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
   Paystack (NGN)       PostgreSQL DB         Stellar Network
   on-ramp              gift records          USDC + Soroban
                                                    │
                                          ┌─────────────────┐
                                          │  Escrow Contract │
                                          │  (Soroban/Rust)  │
                                          │  Time-locked USDC│
                                          └─────────────────┘
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Auth | NextAuth.js v4, Phone OTP via Termii |
| Blockchain | Stellar, Soroban smart contracts (Rust) |
| Stablecoin | USDC on Stellar |
| Payments | Paystack (NGN on-ramp) |
| Database | PostgreSQL (raw SQL migrations) |
| Cache/Queue | Redis (rate limiting, session) |

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Landing page
│   ├── send/               # Gift creation flow
│   ├── dashboard/          # Sender dashboard
│   ├── claim/[token]/      # Gift claim page
│   ├── auth/login/         # Phone OTP login
│   └── api/                # Route handlers
│       ├── gifts/          # Gift CRUD + claim
│       ├── auth/           # OTP + NextAuth
│       ├── payments/       # Paystack callback + webhook
│       └── cron/           # Unlock scheduler
├── server/
│   ├── services/           # Core business logic
│   └── middleware/         # Auth, rate limiting
├── components/
│   ├── ui/                 # Button, Input, Badge
│   ├── gift/               # GiftCard, CreateGiftForm, ClaimGiftForm
│   └── layout/             # Navbar
├── lib/                    # Stellar SDK, Paystack, Termii, Redis, DB
└── types/                  # TypeScript types + Zod schemas
contracts/
└── escrow/                 # Soroban escrow contract (Rust)
migrations/                 # PostgreSQL SQL migrations
scripts/                    # deploy-contract.ts, migrate.js
```

## Quick Start

### Docker (recommended)

```bash
git clone https://github.com/jessicanath/vaultgift.git
cd vaultgift
cp .env.local.example .env.local
# Edit .env.local with your API keys
docker-compose up
```

Open [http://localhost:3000](http://localhost:3000).

### Manual

```bash
git clone https://github.com/jessicanath/vaultgift.git
cd vaultgift
npm install

# Start PostgreSQL and Redis, then:
cp .env.local.example .env.local
npm run db:migrate
npm run dev
```

### Smart Contract

```bash
# Build WASM
npm run contract:build

# Run tests
npm run contract:test

# Deploy to testnet
STELLAR_NETWORK=testnet npm run contract:deploy
```

## Benefits to the Stellar Ecosystem

- **Stablecoin utility** — USDC preserves gift value from creation to unlock
- **Soroban adoption** — real-world time-locking use case for smart contracts
- **Financial inclusion** — NGN on-ramp connects Nigerian users to global stablecoin rails
- **Low fees** — Stellar's near-zero fees mean more money reaches recipients

## Documentation

- [Architecture](docs/architecture.md) — system design, flows, env vars
- [Setup](SETUP.md) — step-by-step local setup
- [Contributing](CONTRIBUTING.md) — how to contribute
- [Security](SECURITY.md) — responsible disclosure

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a PR.

All PRs must pass `npm run lint`, `npm run type-check`, and `npm run build`.

## License

MIT © 2024 Vaultgift
