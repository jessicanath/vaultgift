# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| `main` branch | ✅ |
| Older tags | ❌ |

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Email: **security@vaultgift.app**

Please include:
- A description of the vulnerability
- Steps to reproduce
- Potential impact
- Any suggested mitigations

We will acknowledge receipt within **48 hours** and aim to provide a fix or mitigation within **7 days** for critical issues.

## Scope

In scope:
- Smart contract vulnerabilities (fund theft, unauthorized claims/refunds)
- Authentication bypass (OTP, session)
- Server-side injection (SQL, command)
- Secrets exposure in client bundles
- Webhook signature bypass

Out of scope:
- Denial of service via rate limiting
- Issues requiring physical access to a device
- Social engineering

## Disclosure Policy

We follow coordinated disclosure. Once a fix is deployed, we will publish a security advisory crediting the reporter (unless they prefer anonymity).
