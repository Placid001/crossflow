# Security model and limitations

Crossflow is an experimental DeFi interface. This document describes current safeguards and boundaries; it is not a security audit or a claim that the application is production-safe for custody or lending.

## Secrets

- The Groq credential is read by the server-side Copilot route from `GROQ_API_KEY`.
- Configure secrets in the local environment or deployment environment; do not commit `.env.local`.
- Never expose API keys, private keys, seed phrases, or wallet passwords in source code, screenshots, logs, or issue reports.

## Input validation and bounded requests

- Aave account routes validate wallet addresses and reject unsupported network identifiers.
- Morpho routes validate supported chain IDs and wallet addresses, and bound requested result limits.
- The Copilot route validates message shape and role, bounds conversation history and content length, and bounds serialized account context.
- TapeOut borrow evaluation accepts non-negative integer strings in cents, checks uint64 bounds, validates expected circuit metadata, and rejects unexpected circuit outputs.

## Read-only vs simulated vs transaction execution

| Area | Trust boundary |
|---|---|
| Wallet | Reads the injected wallet account, chain, and native balance |
| Aave | Read-only protocol contract calls |
| Morpho | Read-only API requests |
| TapeOut | Read-only contract calls / circuit evaluation |
| Demo lending actions | Browser-local simulation only |
| Cross-chain transfer | Simulation record only |
| AI Copilot | Generated explanation based on supplied context |

No current user-facing flow should be described as executing a live supply, borrow, repay, withdraw, or bridge transaction.

## Data correctness

- Unavailable protocol data must remain unavailable; it must not be silently converted into zero balances or positions.
- APY and APR are distinct metrics.
- Morpho raw token units are not USD values.
- Demo market prices and rates are illustrative.
- AI responses may be incomplete or incorrect and should be checked against protocol sources.

## Operational risks and outstanding work

- Public RPC and data-provider uptime, rate limits, and correctness are external dependencies.
- Wallet-provider behavior varies across browsers and wallet extensions.
- Browser localStorage is user-controlled and is not a trusted financial database.
- The application has not undergone a formal independent security audit.
- TapeOut circuit metadata checks and test evaluations do not constitute formal verification.
- Production transaction execution would require a separate design, threat model, contract review, transaction simulation, monitoring, and security audit.

## Responsible use

Do not use demo balances or simulator projections as real financial positions. Verify protocol, network, token, market, and risk parameters independently before acting. Crossflow does not guarantee returns or prevent liquidation.
