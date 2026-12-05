# Crossflow demo walkthrough

This guide is for demonstrating the current application without implying that simulated actions move real assets.

## 1. Open the application

1. Open the deployed Crossflow website.
2. Review the landing page and choose **Launch App**.
3. Open the dashboard and point out the main workspace sections: Overview, Portfolio, Markets, Supply, Borrow, Cross-chain, Positions, Transactions, Risk Centre, Opportunity Finder, Simulator, AI Copilot, Notifications, and Settings.

## 2. Connect a wallet

1. Choose **Connect Wallet**.
2. Approve the connection in the wallet extension.
3. Show the connected address, selected network, and native-token balance.
4. Demonstrate switching between supported wallet networks if appropriate.

Wallet connection is real. It does not mean the demo lending actions are on-chain.

## 3. Explore live protocol data

- Open Markets and show the Aave V3 and Morpho Blue market information available for the selected network.
- Explain that Aave values are read from protocol contracts and Morpho market values come from the Morpho API.
- If wallet and selected Aave network match, show the available account snapshot.
- Point out timestamps, unavailable-data states, and unit labels.

Live data availability depends on public RPC and API providers.

## 4. Demonstrate the simulated lending journey

Use a small illustrative amount:
1. Open Supply and record a demo supply action.
2. Open Borrow and demonstrate the borrowing eligibility check where available.
3. Explain the TapeOut comparator result as a circuit evaluation, not a loan execution.
4. Open Positions and Transactions to show the resulting demo records.
5. Demonstrate Repay or Withdraw only as simulated ledger actions.

No lending or repayment transaction is submitted to Aave, Morpho, or another lending protocol.

## 5. Demonstrate cross-chain and risk features

- Open Cross-chain and show the route/transfer interface.
- Clearly state that the transfer tracker records simulated activity and does not bridge tokens.
- Open Risk Centre and explain which values are sourced from a live account snapshot versus demo assumptions.
- Open Opportunity Finder and call out any illustrative rates or assumptions.

## 6. Demonstrate the Simulator

Change the hypothetical supply, borrow, APY, duration, or collateral price assumptions. Explain how the projected outputs change. The simulator does not alter wallet balances, protocol positions, or blockchain state.

## 7. Demonstrate the AI Copilot

Ask a focused question such as:
- "Explain the difference between LTV and liquidation threshold."
- "What could happen to a collateralized position if collateral value falls?"
- "Summarize the account data currently available to Crossflow."

Explain that the Copilot uses the context supplied by the app and does not execute transactions. Do not present generated analysis as guaranteed financial advice.

## 8. Finish with the ecosystem integration

Open the TapeOut verification panel and refresh the report. Show the X Layer network, chain ID, processor, circuit metadata, test evaluations, and available registration evidence.

Explain the scope precisely: these are live on-chain reads and circuit evaluations on X Layer. They do not constitute formal verification or live lending execution.

## Suggested closing

"Crossflow brings multi-chain protocol visibility, risk-aware explanations, scenario modelling, and AI assistance into one DeFi workspace. It combines live read-only protocol integrations with transparent simulations, and demonstrates a TapeOut circuit evaluation on OKX X Layer—while making clear which actions are not yet on-chain."
