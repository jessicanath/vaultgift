# Contributing to Vaultgift

Thank you for your interest in contributing! This document covers the process for submitting changes.

## Before You Start

- Check [open issues](https://github.com/jessicanath/vaultgift/issues) to avoid duplicate work.
- For significant changes, open an issue first to discuss the approach.
- Security issues must be reported privately — see [SECURITY.md](SECURITY.md).

## Local Setup

See [SETUP.md](SETUP.md) for the full environment setup guide.

```bash
git clone https://github.com/jessicanath/vaultgift.git
cd vaultgift
npm install
cp .env.local.example .env.local
```

## Development Workflow

1. Fork the repo and create a branch from `main`:
   ```bash
   git checkout -b feat/your-feature
   ```

2. Make your changes. Keep commits focused and atomic.

3. Run all checks before pushing:
   ```bash
   npm run lint
   npm run type-check
   npm run format:check
   npm run build
   ```

4. For contract changes, also run:
   ```bash
   npm run contract:test
   ```

5. Push and open a pull request against `main`.

## Commit Style

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add gift expiry notification
fix: correct OTP rate limit window
docs: update architecture diagram
chore: bump stellar-sdk to 13.2
```

## Pull Request Guidelines

- Keep PRs focused — one feature or fix per PR.
- Fill in the PR template completely.
- All CI checks must pass before merge.
- At least one maintainer review is required.

## Code Style

- TypeScript strict mode — no `any` without justification.
- Zod for all external input validation.
- Server-only secrets must never appear in client bundles.
- SQL queries use parameterized statements — no string interpolation.

## Database Migrations

Add new migrations as `migrations/NNNN_description.sql` where `NNNN` is the next sequential number. Migrations must be idempotent where possible.

## Smart Contract Changes

- All contract logic changes require corresponding tests in `contracts/escrow/src/lib.rs`.
- Run `cargo clippy` and `cargo fmt` before submitting.

## License

By contributing, you agree your contributions will be licensed under the [MIT License](LICENSE).
