# Changelog

All notable changes to Vaultgift will be documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versioning follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Initial project scaffold
- Soroban time-locked escrow contract with `initialize`, `fund`, `claim`, `refund`
- Next.js 14 App Router with TypeScript
- Phone OTP authentication via Termii SMS
- Gift creation flow with Paystack NGN on-ramp
- Gift claim flow with Stellar address input
- Sender dashboard with gift status tracking
- PostgreSQL schema with 4 migrations
- Redis rate limiting for OTP endpoints
- Cron scheduler for unlock and expiry processing
- Docker Compose setup for local development
- GitHub Actions CI (lint, type-check, build, contract tests)
- CodeQL security scanning
