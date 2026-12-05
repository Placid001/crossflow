# Crossflow Integrations

Crossflow connects DeFi protocols, blockchain infrastructure, AI services, and programmable circuit technology in a unified application. This document describes each integration's role and distinguishes live data access and contract evaluation from simulated portfolio workflows.

## 1. OKX X Layer

### Role in Crossflow

OKX X Layer is one of the EVM networks supported by Crossflow. It provides the network environment for the platform's TapeOut-related contract interactions and is included in the wallet's network configuration.

### Network configuration

- **Network:** OKX X Layer
- **Chain ID:** `196`
- **RPC endpoint:** `https://rpc.xlayer.tech`
- **Native currency:** OKB
- **Block explorer:** [OKLink X Layer](https://www.oklink.com/xlayer)
- **Configuration:** `lib/blockchain/xlayer.ts`

## 2. TapeOut

### Role in Crossflow

Crossflow integrates TapeOut for programmable, on-chain policy evaluation. The integration exposes circuit metadata and evaluates supplied inputs against the configured circuit. It demonstrates how deterministic circuit logic can complement DeFi risk and decision-support workflows.

### Contract integration

- **Processor contract:** `0xdc76f123838b5398A173D215a2c8338Ad189C9a8`
- **Transistor contract:** `0x05264cf3862266165401d3961935D0D230bC8fd6`

The application uses viem public-client reads to retrieve circuit metadata and evaluate test inputs. The verification flow also retrieves transaction-receipt and token-event evidence associated with circuit registration.

The borrowing comparator endpoint validates integer-cent input strings, enforces uint64 bounds, checks the expected circuit metadata, encodes the two values as little-endian uint64 inputs, and calls the circuit evaluation method.

### Circuit artifacts

The `tapeout-design/` directory contains circuit design artifacts, netlists, simulation scripts, and verification helpers. These materials complement the on-chain integration and should be reviewed when assessing circuit behavior.

### Important interpretation

An **ALLOW** or **DENY** result represents only the comparator's output for the supplied inputs. It is not a loan approval, a creditworthiness guarantee, an asset transfer, or execution of a borrowing transaction. The comparator does not independently establish the correctness of all financial or risk assumptions.

## 3. Aave V3

### Role in Crossflow

Aave V3 supplies live, read-only lending-market and connected-wallet account information. Crossflow uses these reads to present market conditions and relevant account metrics in its multi-chain interface.

### Supported networks

Deployment configuration is maintained in `lib/aave/deployments.ts`. The configured networks are:

- Ethereum
- Arbitrum One
- Optimism
- Polygon
- Base
- BNB Chain
- Avalanche
- Scroll
- OKX X Layer

### Data access

Crossflow reads market and reserve information through Aave protocol data-provider contracts. For a connected wallet, it reads account data through the Pool's `getUserAccountData` method and reserve-level user data methods.

Wallet-specific reads require the connected wallet's active chain to match the selected Aave network.

### Transaction boundary

The Aave integration described here is read-only. The Supply, Borrow, Repay, and Withdraw interfaces in Crossflow do not currently submit Aave transactions on-chain.

## 4. Morpho Blue

### Role in Crossflow

Morpho provides market and position information that broadens Crossflow's view of DeFi lending opportunities beyond a single protocol.

### Data access

Crossflow queries the public Morpho API:

- API endpoint: [https://api.morpho.org](https://api.morpho.org)
- Market configurations and state
- Market liquidity information
- Trailing APY averages
- Connected-wallet positions

Market details are requested in bounded batches, with request status tracked independently so that one failed request does not have to be interpreted as valid market data.

### Data interpretation

Raw asset quantities are not USD values unless token decimals and price context are applied. Trailing APY figures describe historical periods and are not guaranteed future yields.

Morpho integration is used for data retrieval and display; it does not mean Crossflow submits Morpho lending transactions.

## 5. Groq AI

### Role in Crossflow

Groq powers the Crossflow AI Copilot. The Copilot helps users interpret DeFi concepts and supplied platform context, understand risk-related information, and explore market and strategy questions.

### Application integration

The server-side `/api/copilot` route sends requests to Groq. The API key is supplied through the server-only `GROQ_API_KEY` environment variable and should not be exposed in client-side code.

The route validates message roles and content, limits conversation history and message sizes, and bounds the account context supplied to the model.

### Operational boundary

The Copilot provides AI-generated explanations and decision support. It does not sign transactions, execute blockchain actions, or act as an independent market-data oracle. Users should verify important information against the relevant protocol and data sources.

## 6. CoinGecko

### Role in Crossflow

CoinGecko supplies token price information used by Crossflow's market and portfolio presentation.

The `/api/prices` route requests USD prices from CoinGecko's public simple-price endpoint for:

- OKB
- ETH
- BNB
- POL

If the provider request fails or a token price is missing, the API returns a null value for that token rather than fabricating a price.

## 7. EVM Wallet Connectivity

### Role in Crossflow

Crossflow supports injected EVM wallets, allowing users to connect an account and view relevant network and wallet context within the application.

The shared wallet provider:

- Requests account access from the injected wallet.
- Reads the connected account and active chain ID.
- Reads the account's native-token balance.
- Listens for account and network changes.
- Supports switching to configured networks.

Wallet connectivity provides account and network context for supported reads. It is separate from Crossflow's simulated demo ledger and does not imply that the application's lending or bridge workflows execute transactions on-chain.

## Integration Summary

| Integration | Crossflow capability | Execution boundary |
|---|---|---|
| OKX X Layer | EVM network configuration and TapeOut contract environment | Network support does not itself execute lending or bridge transactions |
| TapeOut | Circuit metadata reads and on-chain input evaluation | Comparator output only; no loan approval or borrowing execution |
| Aave V3 | Live market and connected-wallet account reads | Read-only |
| Morpho Blue | Live market and wallet-position data through the public API | Data integration; no lending transaction execution |
| Groq | AI Copilot explanations and decision support | Does not sign or execute transactions |
| CoinGecko | Token price data | External market-data source; values may be unavailable |
| EVM wallet | Account connection, chain context, and native balance | Wallet connection is distinct from simulated portfolio actions |

---

Crossflow combines these integrations to provide a connected view of multi-chain DeFi markets, AI-assisted interpretation, risk analysis, and programmable policy evaluation. The application distinguishes live protocol and network interactions from simulated lending, borrowing, and cross-chain workflows.
