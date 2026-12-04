# Crossflow Security and Trust Model

This document describes the security practices, data boundaries, and operational limitations of Crossflow. It distinguishes application-level safeguards from protocol-level security and identifies areas that require additional review before enabling live financial transactions.

Crossflow does not claim to be independently security-audited or formally verified.

## 1. Security Principles

Crossflow follows four core principles:

- **Separation of concerns:** Wallet connectivity, external protocol data, AI services, and simulated portfolio operations have distinct responsibilities.
- **Input validation:** User-supplied values and API request parameters are checked before processing.
- **Transparent data handling:** Missing or unavailable information should not be presented as verified financial data.
- **Clear execution boundaries:** Read-only integrations and simulated workflows must not be represented as live financial transactions.

## 2. Secrets and Credential Management

The AI Copilot uses a Groq API credential through the server-side `GROQ_API_KEY` environment variable.

Security practices include:

- Keep API credentials in local or deployment environment variables.
- Do not commit `.env.local` or other secret-bearing files to the repository.
- Do not expose API keys in client-side code.
- Never share private keys, seed phrases, wallet passwords, or other wallet credentials through the application, screenshots, logs, or issue reports.

Wallet connection uses the injected wallet provider. Crossflow does not require users to provide their private keys or seed phrases to the application.

## 3. Input Validation and Request Controls

Crossflow applies validation and request limits at important application boundaries.

### Aave V3

- Validates wallet address inputs.
- Rejects unsupported network identifiers.
- Uses configured network deployment information for protocol reads.

### Morpho Blue

- Validates wallet addresses and supported chain identifiers.
- Bounds requested result limits.
- Handles market-data requests with bounded batches and independent request status.

### AI Copilot

- Validates message structure, roles, and content.
- Limits conversation history and message size.
- Bounds serialized account context supplied to the AI service.

### TapeOut

- Accepts non-negative integer-cent input strings for the borrowing comparator.
- Enforces uint64 input bounds.
- Checks expected circuit metadata.
- Validates circuit evaluation outputs before returning a result.

These controls reduce invalid-input and request-handling risks; they do not establish that every application or external integration is free of vulnerabilities.

## 4. Integration Trust Boundaries

| Component | Current interaction | Trust boundary |
|---|---|---|
| EVM wallet | Account, chain ID, and native balance reads | Wallet provider controls signing and account authorization |
| Aave V3 | Read-only contract calls | External network and protocol data |
| Morpho Blue | Read-only API requests | External API availability and response correctness |
| TapeOut | Contract reads and circuit evaluation | Circuit output is limited to the supplied inputs and configured logic |
| Groq AI | AI-generated explanations | Responses may be incomplete or incorrect |
| CoinGecko | External token-price requests | Price availability and accuracy depend on the provider |
| Demo lending workflows | Browser-local simulation | Local data is user-controlled and not an on-chain position |
| Cross-chain tracker | Simulated transfer records | Does not represent a completed bridge transaction |

## 5. Live Operations and Simulated Workflows

Crossflow distinguishes between real network interactions and demonstration workflows.

**Live or externally connected capabilities:**
- EVM wallet connection and network context.
- Read-only Aave V3 market and account data.
- Morpho market and wallet-position data.
- CoinGecko token-price requests.
- TapeOut contract metadata reads and circuit evaluations.
- Groq-powered AI Copilot responses.

**Simulated capabilities:**
- Supply, Borrow, Repay, and Withdraw actions.
- Demo balances, positions, and transaction history.
- Cross-chain transfer tracking.
- Illustrative strategy and opportunity projections.

The simulated workflows do not submit live lending transactions or move user funds. A connected wallet does not change this execution boundary.

## 6. Data Integrity and AI Limitations

Crossflow aims to preserve the distinction between verified external data, unavailable data, and illustrative values.

- Unavailable protocol data should remain unavailable rather than being silently converted into zero balances or positions.
- APR and APY are different metrics and should not be treated as interchangeable.
- Raw Morpho token quantities are not USD values without appropriate token-decimal and price conversion.
- Simulator projections and demo market assumptions are illustrative, not guaranteed outcomes.
- AI Copilot responses are generated explanations based on supplied context. They are not an independent source of truth, a financial guarantee, or a substitute for checking protocol data.
- TapeOut ALLOW/DENY results describe comparator evaluation, not creditworthiness or loan approval.

Users should independently verify important market, network, token, and risk information.

## 7. Requirements Before Live Financial Execution

Enabling real supply, borrowing, repayment, withdrawal, or bridge transactions would require additional engineering and security work, including:

1. A documented transaction architecture and threat model.
2. Smart-contract and integration security reviews.
3. Transaction simulation and explicit user authorization.
4. Robust error handling and transaction-state reconciliation.
5. Monitoring, incident response, and operational controls.
6. Independent security audits appropriate to the contracts and transaction flows.

These requirements are separate from the read-only integrations and simulated workflows currently implemented.

## 8. Responsible Use

Crossflow is an informational DeFi platform with AI-assisted decision support. It does not guarantee returns, eliminate protocol risk, or prevent liquidation.

Do not treat demo balances, simulated transactions, or strategy projections as real financial positions. Verify relevant protocol and market information independently before making financial decisions.
