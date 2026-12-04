# Crossflow

## Intelligent Finance. Connected Across Chains.

**Crossflow is an AI-powered, multi-chain DeFi intelligence platform designed to make decentralized lending and borrowing more connected, transparent, and understandable.**

DeFi liquidity and lending opportunities are spread across networks and protocols, leaving users to navigate fragmented markets, disconnected information, and complex risk decisions. Crossflow brings these pieces together in one intelligent workspace.

By combining live protocol intelligence, cross-chain market visibility, portfolio risk analysis, AI-powered financial guidance, strategy simulation, and programmable policy evaluation, Crossflow helps users move beyond simply viewing DeFi markets to understanding the opportunities and risks behind them.

Built with an ecosystem-oriented approach, Crossflow brings together integrations across Aave, Morpho, OKX X Layer, and TapeOut—connecting market intelligence with AI-assisted decision support and on-chain policy evaluation.

**Our vision is a more intelligent DeFi experience: one where users can understand markets across chains, evaluate financial strategies, and make better-informed lending and borrowing decisions from a unified interface.**

> **Project status:** Hackathon prototype / interactive DeFi workspace. Crossflow includes real wallet connectivity and read-only protocol integrations, alongside clearly separated simulated portfolio actions. It is not yet a production lending protocol and does not execute live lending, borrowing, repayment, withdrawal, or bridge transactions.

## What Makes Crossflow Different

Crossflow combines six connected capabilities to create a more intelligent DeFi experience.

### 1. A Unified Multi-Chain DeFi Workspace
Explore key lending and borrowing activities from one interface instead of navigating disconnected protocol dashboards.

- Overview and portfolio visibility
- Markets, Supply, Borrow, Repay, and Withdraw interfaces
- Cross-chain activity tracking
- Positions and transaction history
- Notifications and personalized settings

### 2. Live Protocol and Market Intelligence
Access real protocol information to better understand market conditions and lending opportunities.

- **Aave V3:** Read-only reserve data, supply and borrow rates, liquidity-related values, and connected-wallet account information across nine configured networks.
- **Morpho Blue:** Market configurations, trailing supply and borrow APY averages, liquidity information, and wallet positions through the public Morpho API.
- **Market prices:** CoinGecko-powered token price data where available.

### 3. AI-Powered DeFi Intelligence
Crossflow AI Copilot, powered by Groq, helps users interpret complex DeFi information and make more informed decisions.

- Explanations of DeFi concepts and protocol metrics
- Context-aware insights using supplied account information
- Guidance on collateral, LTV, APY/APR, liquidity, and liquidation risk
- Financial calculations with stated assumptions
- Explanations of market conditions and potential risk factors

The Copilot provides informational assistance. It does not execute transactions or independently verify account data.

### 4. Risk Analysis and Strategy Simulation
Understand potential outcomes before committing to a strategy.

- Risk Centre for portfolio and borrowing-risk visibility
- Health-factor and liquidation-risk context where data is available
- Opportunity Finder for exploring lending and borrowing opportunities
- Simulator for modelling borrowing scenarios and projected outcomes

Simulations and illustrative comparisons are decision-support tools, not guaranteed forecasts or live protocol execution.

### 5. OKX X Layer and TapeOut Integration
Crossflow incorporates an on-chain policy-evaluation component through TapeOut on OKX X Layer.

- Reads circuit metadata from deployed X Layer contracts
- Evaluates configured borrowing capacity and requested amounts
- Returns an on-chain **ALLOW** or **DENY** comparator result
- Provides access to circuit verification information

This connects programmable policy evaluation with the borrowing experience. It does not constitute loan approval, underwriting, or execution of a lending transaction.

### 6. Wallet Connectivity and Transparent Workflows
Connect an EVM-compatible wallet to access network and account context.

- Wallet connection and account detection
- Network switching across supported chains
- Native-token balance visibility
- Wallet-aware protocol data retrieval
- Clearly distinguished live data and simulated actions

**Important prototype distinction:** Crossflow's wallet connectivity and read-only integrations are real. Supply, Borrow, Repay, Withdraw, and cross-chain transfer tracking currently operate through simulated demo workflows. They do not execute live lending or bridge transactions.

## Important prototype boundaries

Crossflow deliberately separates live reads from simulated actions:

| Capability | Current implementation |
|---|---|
| Wallet connection and network switching | Live injected-wallet interaction |
| Native-token balance | Read from the connected network |
| Aave V3 markets and account positions | Live, read-only protocol contract calls |
| Morpho Blue markets and wallet positions | Live, read-only Morpho API requests |
| Token price display | Public CoinGecko price endpoint; values may be unavailable |
| TapeOut circuit metadata and evaluation | Live, read-only calls to deployed X Layer contracts |
| Supply, Borrow, Repay, Withdraw actions | Simulated demo-account ledger |
| Cross-chain transfer action and tracker | Simulated; does not bridge or move tokens |
| Simulator and demo opportunity comparisons | Illustrative assumptions and demo-market data |
| AI Copilot | Groq-generated assistance using only the context supplied to it |

### What this means
- Demo balances, positions, accrued interest, and transaction records are stored in the browser's `localStorage`. They are not on-chain balances or authoritative financial records.
- Demo-market prices, APYs, collateral factors, and opportunity comparisons are illustrative. They are not live protocol quotes.
- A successful cross-chain route or transfer simulation does not mean a bridge transaction was submitted.
- The TapeOut comparator performs a policy calculation on X Layer, but does not move assets or execute an Aave/Morpho lending operation.
- Aave and Morpho integrations currently provide protocol data reads; the app does not submit live supply, borrow, repay, or withdraw transactions.
- The project has not been formally audited. TapeOut circuit test results and metadata checks are not formal verification or a security audit.

Use the live protocol data and simulated workspace with those distinctions in mind.

## Technology stack

- **Framework:** Next.js 15 (App Router)
- **UI:** React 19, TypeScript, Tailwind CSS
- **Charts and icons:** Recharts, Lucide React
- **EVM connectivity and contract reads:** viem
- **AI:** Groq SDK
- **Protocol data:** Aave V3 contracts, Morpho API
- **Token prices:** CoinGecko public API
- **Blockchain ecosystem:** OKX X Layer
- **Circuit integration:** TapeOut processor and circuit artifacts

## Repository structure

```text
crossflow/
├── app/
│   ├── api/
│   │   ├── aave/          # Aave V3 market and account data routes
│   │   ├── copilot/       # Server-side Groq Copilot endpoint
│   │   ├── morpho/        # Morpho Blue markets and positions routes
│   │   ├── prices/        # Token price endpoint
│   │   └── tapeout/       # X Layer circuit evaluation and verification
│   ├── components/        # Wallet, market, and TapeOut UI components
│   ├── dashboard/         # Main Crossflow application
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx           # Public landing page
├── components/            # Shared brand components
├── lib/
│   ├── aave/               # Aave clients, deployments, markets, account reads
│   ├── blockchain/         # Wallet and X Layer configuration
│   └── demo/               # Simulated account engine and ledger
├── tapeout-design/         # Circuit source, netlists, and verification scripts
├── package.json
└── README.md
```

## Getting started

### Requirements
- Node.js 20 or later
- npm
- An EVM-compatible browser wallet for wallet-connected features

### Install dependencies

```bash
npm install
```

### Configure the AI Copilot

Create a `.env.local` file in the project root and add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key
```

Keep this key private. Do not commit `.env.local` or expose the key in browser-side code. The Copilot endpoint reads it on the server.

The rest of the application can be explored without configuring the Copilot key, but AI responses will not be available.

### Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production checks

```bash
npm run lint
npm run build
npm run start
```

## Configuration notes

- Wallet network definitions are maintained in `app/components/WalletProvider.tsx`.
- Aave deployment addresses and RPC endpoints are maintained in `lib/aave/deployments.ts`.
- X Layer chain configuration is maintained in `lib/blockchain/xlayer.ts`.
- The Copilot API key is server-only and must be configured in the deployment environment.
- Public RPC and third-party API availability can affect live data. The interface reports unavailable data rather than treating a failed request as a zero balance.

## Security and responsible use

- Never share a seed phrase, private key, wallet password, or API key.
- Crossflow does not custody user assets.
- Verify protocol, network, token, and market details independently before making financial decisions.
- Market data and AI-generated explanations can be delayed, incomplete, or unavailable.
- Do not interpret simulated positions or scenario outputs as real financial positions or guaranteed outcomes.
- This project is an experimental software prototype, not financial advice.

## Contributing

Issues and pull requests are welcome. When proposing changes:
1. Describe the problem and the affected user flow.
2. Keep live protocol data clearly distinguished from simulated data.
3. Include relevant validation steps.
4. Never include secrets, private keys, or production credentials in commits.

## License

No open-source license has been added yet. Unless and until a license is added to this repository, all rights are reserved by the copyright holder.
