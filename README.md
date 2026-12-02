# Crossflow

Crossflow is an early-stage cross-chain lending and borrowing interface. The current build is a **paper-trading prototype**, not a live DeFi application.

## Current functionality
- Dark responsive dashboard shell and navigation.
- Local browser persistence for a virtual demo account.
- Simulation-only Supply, Withdraw, Borrow, Repay and Transfer action records.
- Immutable account state transitions and input/balance validation.
- A simulated 75% account-level loan-to-value ceiling for borrowing and collateral withdrawals.
- Positions and Transactions views backed by the same persisted demo account.

## Important limitations
- No wallet adapter is connected; wallet buttons are explanatory UI only.
- No smart contracts, bridge, X Layer transaction, TapeOut circuit, oracle, live market feed or backend is integrated.
- Market rates and chart history are illustrative. They are not investment quotes or live data.
- Transfer currently creates a simulation ledger entry only. It does not bridge tokens or change real network balances.
- Demo account data is stored in this browser's localStorage and is not an authoritative financial record.

## Run locally

```bash
npm install
npm run dev
```

The project uses Next.js 15, React 19, TypeScript, Tailwind CSS, Recharts and Lucide icons.

## Next engineering milestones
1. Add automated unit tests for ledger transitions and risk rules.
2. Complete dedicated Markets, Supply, Borrow and Risk Centre views.
3. Add market data adapters and explicit source/freshness labels.
4. Select and implement a genuine, tested X Layer/TapeOut integration before describing the project as ecosystem-integrated.
5. Add wallet connection and contract interactions only after the on-chain design and security review.
