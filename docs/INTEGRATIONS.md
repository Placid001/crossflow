# Integrations

This page records the integrations visible in the current `main` branch. A data integration or contract read must not be confused with a transaction integration.

## OKX X Layer

Crossflow defines X Layer as an EVM network with chain ID **196** in `lib/blockchain/xlayer.ts`. The wallet network selector also includes X Layer.

- RPC: `https://rpc.xlayer.tech`
- Explorer: [OKLink X Layer](https://www.oklink.com/xlayer)
- Native currency: OKB

### TapeOut circuit processor

The TapeOut API uses viem public-client contract reads against the processor contract:

`0xdc76f123838b5398A173D215a2c8338Ad189C9a8`

The verification route reads circuit metadata, evaluates test inputs, and retrieves transaction-receipt / token-event evidence associated with circuit registration. The borrowing comparator endpoint validates integer-cent input strings, enforces uint64 bounds, checks expected circuit metadata, encodes the two values as little-endian uint64 inputs, and calls the circuit's evaluation method.

A result of ALLOW or DENY is only the output of the comparator for those inputs. It does not submit a borrow transaction, transfer assets, or guarantee creditworthiness.

The associated transistor contract configured in the verification route is:

`0x05264cf3862266165401d3961935D0D230bC8fd6`

The `tapeout-design/` directory contains circuit source/design artifacts, netlists, simulation scripts, and verification helpers. Review those files alongside the on-chain evidence before making claims about circuit correctness.

## Aave V3

Aave integration is read-only in the current application:
- Market data is read through Aave protocol data-provider contracts.
- Wallet account data is read through the pool's `getUserAccountData` and reserve-level user data methods.
- Network deployment configuration is maintained in `lib/aave/deployments.ts`.

Configured networks: Ethereum, Arbitrum One, Optimism, Polygon, Base, BNB Chain, Avalanche, Scroll, and X Layer.

The UI checks that the connected wallet's active chain matches the selected Aave network before requesting wallet-specific account data. These reads do not submit supply, borrow, repay, or withdraw transactions.

## Morpho Blue

Crossflow calls the public Morpho API at `https://api.morpho.org` for listed market configurations, state, trailing APY averages, liquidity, and wallet positions.

Market details are fetched with bounded batches and independent request status. Raw asset quantities are not treated as USD values without token-decimal and price context. APY averages are trailing values, not guaranteed future yields.

## Token prices

The `/api/prices` route requests USD prices for OKB, ETH, BNB, and POL from CoinGecko's public simple-price endpoint. If the provider fails or a field is missing, the API returns null for that token rather than inventing a price.

## AI Copilot

The `/api/copilot` route calls Groq using the server-only `GROQ_API_KEY` environment variable. It validates message roles and content, limits the conversation history and message sizes, and bounds the supplied account context.

The Copilot can explain concepts and reason about supplied data. It does not sign or execute blockchain transactions, and it must not be presented as an oracle or a replacement for independent protocol checks.

## Wallet connectivity

The shared wallet provider uses the injected EVM provider interface. It requests account access, reads chain ID and native balance, listens for account/network changes, and supports switching to configured networks. Wallet connectivity is distinct from the simulated demo ledger.
