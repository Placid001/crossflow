# Crossflow architecture

This document describes the current repository implementation. It distinguishes live read integrations from the browser-persisted demo account and from the TapeOut circuit evaluation service.

## High-level structure

```text
Browser
├── Public landing page (app/page.tsx)
└── Dashboard (app/dashboard/page.tsx)
    ├── WalletProvider / XLayerWallet
    ├── Aave market and account views
    ├── Morpho market and position views
    ├── Simulated demo account and ledger
    ├── Simulator and opportunity views
    ├── AI Copilot UI
    └── TapeOut verification UI

Next.js route handlers (app/api)
├── /api/aave/[network]/markets
├── /api/aave/[network]/account
├── /api/morpho/markets
├── /api/morpho/users/[address]/positions
├── /api/prices
├── /api/copilot
└── /api/tapeout/*
       │
       ├── Aave V3 contracts / public RPCs
       ├── Morpho public API
       ├── CoinGecko public API
       ├── Groq API
       └── OKX X Layer RPC and deployed TapeOut contracts
```

## Frontend

- Next.js App Router provides the landing page, dashboard route, and server API routes.
- React components manage wallet state, market data loading, dashboard navigation, and user interactions.
- The dashboard's simulated account engine is in `lib/demo/`. It maintains demo balances, positions, transactions, interest accrual, and ledger snapshots in browser storage through its account hook.
- The wallet context is separate from the simulated account. A connected wallet does not convert demo ledger actions into blockchain transactions.

## Server/API layer

Route handlers isolate third-party and blockchain reads from the browser UI:
- Aave routes validate the requested network and wallet address before reading protocol data.
- Morpho routes validate chain IDs or wallet addresses and call the Morpho API.
- The price route calls CoinGecko and returns nullable prices when provider data is unavailable.
- The Copilot route validates conversation input and calls Groq with a server-side API key.
- TapeOut routes read circuit metadata and evaluate inputs through the X Layer public RPC.

## Data and trust boundaries

1. **Wallet state:** sourced from the injected browser wallet and the currently selected EVM network.
2. **Protocol state:** sourced from read-only Aave contract calls and Morpho API responses; it may be unavailable or stale.
3. **Demo state:** browser-local simulated data; it is not a chain state or a financial record.
4. **AI output:** generated from the conversation and optional account snapshot supplied by the application; it is not an independent oracle.
5. **TapeOut result:** an on-chain circuit evaluation result for the submitted inputs; it is not a loan execution or a security certification.

## Key configuration locations

| Concern | Source |
|---|---|
| Wallet network definitions | `app/components/WalletProvider.tsx` |
| Aave deployments | `lib/aave/deployments.ts` |
| Aave RPC client | `lib/aave/client.ts` |
| X Layer chain definition | `lib/blockchain/xlayer.ts` |
| Demo account logic | `lib/demo/engine.ts`, `lib/demo/ledger.ts` |
| Copilot API | `app/api/copilot/route.ts` |
| Morpho API | `app/api/morpho/markets/route.ts` |
| TapeOut endpoints | `app/api/tapeout/` |

## Current architecture limitations

- Live lending, borrowing, repayment, withdrawal, and bridge execution are not implemented as user transaction flows.
- Demo account persistence is local to a browser.
- Public RPC and third-party API dependencies can fail or rate-limit.
- The application has not undergone a formal security audit.
