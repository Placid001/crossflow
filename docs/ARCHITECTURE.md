# Crossflow Architecture

Crossflow uses a modular architecture that connects its multi-chain interface, wallet infrastructure, protocol data sources, AI services, and on-chain policy evaluation into one application.

The architecture separates user-interface operations, external integrations, live blockchain data, and simulated account workflows.

## 1. System Architecture

The application is organized into four primary layers:

### Presentation Layer
The Next.js and React frontend provides:
- Public landing page and dashboard
- Wallet connection and network management
- Markets, portfolio, and protocol information
- Risk Centre and Opportunity Finder
- Strategy Simulator
- AI Copilot interface
- TapeOut circuit verification interface

### Application and API Layer
Next.js API routes coordinate requests between the frontend and external services.

Responsibilities include:
- Retrieving Aave V3 market and account information
- Fetching Morpho market and position data
- Retrieving token prices
- Processing AI Copilot requests
- Reading and evaluating TapeOut circuit information

### Blockchain and External Integration Layer
Crossflow connects to external ecosystems and services:

| Integration | Purpose |
|---|---|
| Aave V3 | Lending market and account data |
| Morpho Blue | Market and position intelligence |
| OKX X Layer | Blockchain network for TapeOut integration |
| TapeOut | On-chain circuit and policy evaluation |
| CoinGecko | Token price information |
| Groq | AI-powered Copilot responses |
| EVM wallet provider | Wallet connection and network interaction |

### Account and Simulation Layer
The demo account engine maintains simulated portfolio operations independently of the connected wallet.

It manages:
- Demo balances and positions
- Supply and borrowing simulations
- Repayment and withdrawal simulations
- Interest accrual calculations
- Simulated transaction history

These records are persisted in browser storage and are separate from blockchain state.

## 2. Application Request Flow

The typical data flow is:

1. A user interacts with the Crossflow dashboard.
2. The frontend identifies the required data or operation.
3. Requests are handled by application logic or Next.js API routes.
4. External services, protocol APIs, or blockchain RPC endpoints provide the requested information.
5. The application processes the response and presents it in the relevant dashboard component.

Simulated account operations follow a separate local application flow and do not submit lending transactions to external protocols.

## 3. Core Integration Routes

| Route | Responsibility |
|---|---|
| `/api/aave/[network]/markets` | Aave market data |
| `/api/aave/[network]/account` | Aave wallet account data |
| `/api/morpho/markets` | Morpho market information |
| `/api/morpho/users/[address]/positions` | Morpho wallet positions |
| `/api/prices` | Token price information |
| `/api/copilot` | AI Copilot requests |
| `/api/tapeout/*` | TapeOut circuit information and evaluation |

## 4. Data and Trust Boundaries

Crossflow keeps distinct data sources separate:

- **Wallet data:** Obtained from the connected EVM wallet and selected network.
- **Protocol data:** Retrieved through read-only Aave contract calls and Morpho API requests.
- **Market prices:** Retrieved from CoinGecko where available.
- **Simulated account data:** Stored locally in the browser; not authoritative blockchain records.
- **AI responses:** Generated using conversation context and optional application-provided account information.
- **TapeOut evaluations:** Results of configured on-chain circuit evaluations, not lending approvals or security certifications.

## 5. Key Repository Components

| Component | Location |
|---|---|
| Wallet and network configuration | `app/components/WalletProvider.tsx` |
| Aave deployments | `lib/aave/deployments.ts` |
| Aave RPC client | `lib/aave/client.ts` |
| X Layer configuration | `lib/blockchain/xlayer.ts` |
| Demo account engine | `lib/demo/engine.ts` |
| Demo ledger | `lib/demo/ledger.ts` |
| AI Copilot API | `app/api/copilot/route.ts` |
| Morpho integration | `app/api/morpho/` |
| TapeOut integration | `app/api/tapeout/` |

## 6. Architecture and Operational Considerations

- Live lending, borrowing, repayment, withdrawal, and bridge transaction execution are not currently implemented.
- Demo account data is persisted locally within the browser.
- Public RPC endpoints and third-party APIs may experience downtime, latency, or rate limits.
- AI-generated information may be incomplete and should be independently assessed.
- Crossflow has not undergone a formal security audit.
