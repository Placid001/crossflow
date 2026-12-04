# Crossflow

**Intelligent Finance. Connected Across Chains.**

Crossflow is an AI-powered, multi-chain DeFi lending and borrowing intelligence platform. It is designed to help users understand lending markets, monitor portfolio and borrowing risk, explore strategies, and evaluate programmable borrowing policies across blockchain networks from one workspace.

DeFi lending information is fragmented across protocols and chains. Users often have to move between separate dashboards to compare rates and liquidity, monitor collateral and debt, understand liquidation exposure, and evaluate potential strategies. Crossflow brings these activities together with live protocol data, AI-assisted explanations, risk analysis, scenario modelling, and an OKX X Layer TapeOut integration.

> **Implementation transparency:** Crossflow currently combines live wallet connectivity and read-only protocol integrations with clearly identified simulated workflows. Supply, Borrow, Repay, Withdraw, and cross-chain transfer flows do not currently execute lending or bridge transactions on-chain.

---

## 1. The Problem and Crossflow's Solution

### The problem

DeFi lending and borrowing opportunities are distributed across protocols and blockchain networks. This creates several practical challenges:

- **Fragmented market information:** users must navigate multiple protocol interfaces to compare lending markets, rates, and liquidity.
- **Complex risk decisions:** collateral, debt, loan-to-value (LTV), health factors, and liquidation exposure can be difficult to interpret together.
- **Disconnected portfolio visibility:** users may need separate tools to understand positions and activity across networks.
- **Difficult strategy evaluation:** comparing possible borrowing and lending scenarios requires users to assemble data and assumptions from different sources.

### The solution

Crossflow aims to provide a unified intelligence workspace for multi-chain lending and borrowing. It combines:

- Multi-chain market and protocol visibility.
- Wallet-aware portfolio and position context.
- AI-assisted explanations of DeFi metrics and risk factors.
- Risk analysis and scenario simulation.
- Opportunity discovery and cross-chain activity visibility.
- Programmable policy evaluation through TapeOut on OKX X Layer.

### Who Crossflow is designed for

1. **Individual DeFi users** who want a clearer view of markets, positions, and borrowing risk.
2. **Advanced DeFi strategists and active borrowers** who compare lending opportunities and model possible outcomes.
3. **DeFi funds and portfolio managers** who need consolidated monitoring and risk context across protocols and networks.
4. **Web3 developers and businesses** exploring programmable policy checks and DeFi intelligence integrations.

Crossflow is designed for a global DeFi audience. These are intended user segments; market demand and willingness to pay have not yet been established through paid-customer or interview validation.

---

## 2. Product and Innovation

Crossflow brings related lending-intelligence workflows into one interface rather than treating market data, portfolio context, risk, and strategy evaluation as separate tasks.

### Core product capabilities

**Unified multi-chain workspace**
- Overview and portfolio visibility.
- Markets, Supply, Borrow, Repay, and Withdraw interfaces.
- Positions and transaction history.
- Cross-chain activity tracking.
- Notifications and settings.

**Live protocol and market intelligence**
- **Aave V3:** read-only reserve and account data across the networks configured in the application.
- **Morpho Blue:** market configurations, supply and borrow rate information, liquidity data, and wallet positions through the Morpho API.
- **Token prices:** CoinGecko-powered price data where available.

**AI Copilot**
- Explains DeFi concepts and protocol metrics.
- Helps interpret supplied account and market context.
- Explains collateral, LTV, APY/APR, liquidity, and liquidation-risk concepts.
- Supports financial calculations with stated assumptions.
- Uses Groq through a server-side application endpoint.

AI responses are informational and may be incomplete or incorrect. The Copilot does not execute transactions or independently verify account data.

**Risk analysis and strategy simulation**
- Risk Centre for portfolio and borrowing-risk visibility.
- Health-factor and liquidation-risk context where data is available.
- Opportunity Finder for exploring lending and borrowing opportunities.
- Simulator for modelling borrowing scenarios and projected outcomes.

Simulations and illustrative comparisons are decision-support tools, not guaranteed forecasts or live protocol execution.

### What is live and what is simulated

Crossflow distinguishes real integrations from demo workflows so users and reviewers can understand exactly what the application currently does.

| Capability | Current status |
|---|---|
| EVM wallet connection and account detection | Live wallet interaction |
| Supported network switching | Live wallet interaction |
| Native-token balances | Read from connected network |
| Aave V3 market and account information | Live, read-only blockchain calls |
| Morpho markets and positions | Live, read-only API requests |
| Token prices | CoinGecko API, where available |
| TapeOut circuit metadata and evaluation | X Layer contract interactions |
| AI Copilot | Groq-powered responses using supplied application context |
| Supply, Borrow, Repay, Withdraw | Simulated account operations |
| Cross-chain transfers | Simulated workflow; no assets are bridged |
| Transaction history and some portfolio positions | May include locally stored simulated records |
| Simulator and opportunity comparisons | Illustrative scenarios, assumptions, or comparisons |

Simulated account balances, positions, interest accruals, and transaction records are stored in browser `localStorage`; they are not authoritative on-chain financial records. Aave and Morpho integrations currently provide read-only data and do not submit live lending transactions.

### Differentiation and innovation

Crossflow's product direction is to connect four activities that are often handled separately: multi-chain lending-market intelligence, portfolio risk interpretation, AI-assisted decision support, and programmable policy evaluation. Its goal is not simply to display wallet balances, but to help users understand the context and potential implications of lending and borrowing decisions.

Relevant products in the wider DeFi information landscape include DeFiLlama, DeBank, Zerion, Nansen, and Dune. They provide useful market analytics, wallet visibility, portfolio experiences, on-chain intelligence, or custom analytics. Crossflow's intended distinction is its focused combination of lending and borrowing workflows, risk explanations, scenario modelling, and TapeOut-based policy evaluation. This is a product-positioning comparison, not a claim that these products lack all overlapping features.

---

## 3. OKX X Layer and TapeOut Integration

Crossflow incorporates TapeOut-based programmable policy evaluation using deployed contracts on OKX X Layer.

### How the integration is used

- The application reads circuit-related metadata from deployed X Layer contracts.
- It submits configured policy inputs for evaluation.
- The circuit returns an on-chain **ALLOW** or **DENY** comparator result.
- The interface presents the result as policy-evaluation information within the borrowing experience.
- Circuit source and verification materials are maintained in the repository's `tapeout-design/` directory.

This integration demonstrates how programmable policy checks can be connected to a DeFi lending-intelligence workflow. It gives users a way to inspect a policy result alongside other borrowing context.

### What the result means

An **ALLOW** or **DENY** result is the output of the configured circuit comparison. It is not a loan approval, credit underwriting decision, guarantee of repayment, security certification, or execution of a lending transaction. The circuit does not itself supply a live lending or bridge operation.

### X Layer configuration

- **Network:** OKX X Layer
- **Chain ID:** `196`
- **RPC endpoint:** `https://rpc.xlayer.tech`
- **Processor contract:** `0xdc76f123838b5398A173D215a2c8338Ad189C9a8`
- **Circuit-related contract and source artifacts:** see `tapeout-design/` and the application configuration.

Crossflow's TapeOut integration is intended as a meaningful policy-evaluation component of the product, rather than a claim that the full lending lifecycle is executed by TapeOut.

---

## 4. Market Opportunity and Business Model

### Market opportunity

Crossflow addresses a problem created by the multi-chain DeFi environment: lending markets, portfolio positions, and risk information are distributed across different protocols and networks. As users interact with more protocols and chains, the work required to compare opportunities and monitor exposure can become more complex.

The initial audience is global and includes individual users, advanced strategists, funds and portfolio managers, and Web3 developers or businesses. Crossflow's initial product focus is on active DeFi users and borrowers, with professional and business use cases as longer-term opportunities.

### Competitive landscape

The following projects are relevant reference points in the broader DeFi analytics and intelligence landscape:

- **DeFiLlama:** DeFi protocol, chain, and market analytics.
- **DeBank:** wallet and on-chain portfolio visibility.
- **Zerion:** wallet and multi-chain portfolio experience.
- **Nansen:** on-chain and wallet intelligence.
- **Dune:** customizable blockchain analytics and dashboards.

Crossflow does not claim to replace every capability offered by these products. Its intended positioning is a focused lending and borrowing intelligence workspace that combines market visibility, risk interpretation, AI assistance, scenario modelling, and programmable policy evaluation.

### Proposed business model

Crossflow's commercial model is a proposal and has not yet been validated through paying customers or revenue.

| Offering | Intended value |
|---|---|
| **Free** | Core market visibility and limited portfolio intelligence to make the product accessible and support adoption. |
| **Pro** | More advanced AI assistance, risk monitoring, scenario modelling, and opportunity analysis for active DeFi users. |
| **Institutional** | Expanded monitoring, portfolio-level intelligence, and team-oriented capabilities for funds and professional operators. |
| **Developer / Business** | Potential API access or selected intelligence and policy-evaluation integrations for Web3 products. |

### Acquisition, retention, and growth

**Acquisition:** reach DeFi users through educational content, X, Telegram and Discord communities, developer communities, ecosystem events, and relevant integrations or partnerships.

**Retention:** users may return as market conditions, rates, liquidity, and collateral positions change. Ongoing portfolio context, risk monitoring, AI explanations, and scenario analysis are intended to make Crossflow useful beyond a one-time market lookup.

**Growth:** establish value with active individual users, deepen advanced capabilities for professional users, and explore institutional and developer-facing offerings as product functionality and demand mature.

These are proposed go-to-market and growth strategies, not evidence of existing partnerships, customer traction, or commercial validation.

---

## 5. Product Readiness and Getting Started

### Current readiness and limitations

Crossflow is a working application with live wallet connectivity, read-only integrations, AI assistance, and X Layer contract interactions. Some user-facing lending and cross-chain workflows remain simulations.

- Crossflow does not custody user assets.
- Supply, Borrow, Repay, and Withdraw do not currently execute on-chain.
- Cross-chain transfer tracking does not bridge or move assets.
- Simulated portfolio records are local demo data, not on-chain positions.
- Market data can be delayed, incomplete, or unavailable when external APIs or RPC endpoints fail.
- TapeOut circuit evaluation is a configured policy comparator, not loan underwriting or transaction execution.
- Crossflow has not undergone a formal security audit. Circuit tests and metadata checks are not a formal security audit or proof of protocol security.

Users should independently verify protocol, network, token, and market details before making financial decisions. Crossflow is an informational software platform and does not provide financial advice.

### Technology stack

- **Framework:** Next.js 15 App Router
- **UI:** React 19, TypeScript, Tailwind CSS
- **Charts and icons:** Recharts, Lucide React
- **EVM connectivity and contract reads:** viem
- **AI:** Groq SDK
- **Protocol data:** Aave V3 contracts and Morpho API
- **Token prices:** CoinGecko public API
- **Blockchain ecosystem:** OKX X Layer
- **Circuit integration:** TapeOut processor and circuit artifacts

### Run locally

**Requirements**
- Node.js 20 or later
- npm
- An EVM-compatible browser wallet for wallet-connected features

**Install dependencies**
```bash
npm install
```

**Configure the AI Copilot**

Create a `.env.local` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
```

Keep this key private. Do not commit `.env.local` or expose the key in browser-side code. The Copilot endpoint reads it on the server. The rest of the application can be explored without the key, but AI responses will not be available.

**Start the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Run production checks**
```bash
npm run lint
npm run build
npm run start
```

### Configuration and repository map

- Wallet network definitions: `app/components/WalletProvider.tsx`
- Aave deployment addresses and RPC endpoints: `lib/aave/deployments.ts`
- X Layer configuration: `lib/blockchain/xlayer.ts`
- TapeOut circuit source and verification materials: `tapeout-design/`
- Simulated account engine and ledger: `lib/demo/`

The application is organized around `app/` for routes and dashboard UI, `components/` for shared components, `lib/` for integrations and application logic, and `tapeout-design/` for circuit artifacts.

### Security and responsible use

- Never share a seed phrase, private key, wallet password, or API key.
- Keep server-side credentials in environment variables.
- Treat AI-generated explanations and external market data as informational inputs that may require independent verification.
- Do not interpret simulated positions or scenario outputs as real financial positions or guaranteed outcomes.

### Demo and project links

- **Source code:** https://github.com/Placid001/crossflow
- **Hackathon information:** https://web3.okx.com/xlayer/build-x-series

For the hackathon demo, show the user problem, a focused walkthrough of the working product, the TapeOut/X Layer integration, the intended users and proposed business model, and clearly distinguish live functionality from simulated workflows.

---

## Contributing

Issues and pull requests are welcome. When proposing changes:

1. Describe the problem and the affected user flow.
2. Keep live protocol data clearly distinguished from simulated data.
3. Include relevant validation steps.
4. Never include secrets, private keys, or production credentials in commits.

## License

No open-source license has been added yet. Unless and until a license is added to this repository, all rights are reserved by the copyright holder.
