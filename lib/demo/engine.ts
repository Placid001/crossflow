import {
  createLedgerEntry,
  createInterestLedgerEntries,
  type DemoLedgerEntry,
} from "./ledger";
export type DemoAsset = "USDC" | "ETH" | "WBTC";
export type DemoAction = "Supply" | "Withdraw" | "Borrow" | "Repay" | "Transfer";

export type DemoMarket = {
  asset: DemoAsset;
  name: string;
  priceUsd: number;
  collateralFactor: number;
  liquidationThreshold: number;
  network: string;
  apy: string;
  color: string;
};

export const demoMarkets: DemoMarket[] = [
 { asset: "USDC", name: "USD Coin", priceUsd: 1, collateralFactor: 0.9, liquidationThreshold: 0.95, network: "X Layer", apy: "5.42%", color: "blue" },
{ asset: "ETH", name: "Ethereum", priceUsd: 3000, collateralFactor: 0.8, liquidationThreshold: 0.85, network: "Ethereum", apy: "2.86%", color: "purple" },
{ asset: "WBTC", name: "Wrapped Bitcoin", priceUsd: 60000, collateralFactor: 0.75, liquidationThreshold: 0.8, network: "X Layer", apy: "1.94%", color: "orange" },
];

export type DemoPosition = {
  asset: DemoAsset;
  name: string;
  network: string;
  supplied: number;
  borrowed: number;
  accruedSupplyInterest: number;
  accruedBorrowInterest: number;
  apy: string;
  color: string;
};

export type DemoTransaction = {
  id: string;
  action: DemoAction;
  asset: DemoAsset;
  amount: number;
  usdValue: number;
  network: string;
  status: "completed";
  mode: "simulation";
  createdAt: string;
  description: string;
};

export type DemoAccount = {
  wallet: Record<DemoAsset, number>;
  networkWallet: Record<string, Record<DemoAsset, number>>;
  positions: DemoPosition[];
  transactions: DemoTransaction[];
  ledger: DemoLedgerEntry[];
  lastInterestAccrualAt: number;
};

export type ActionInput = {
  action: DemoAction;
  asset: DemoAsset;
  amount: number;
  sourceNetwork?: string;
  destinationNetwork?: string;
  network?: string;
};

export type ActionResult =
  | { ok: true; account: DemoAccount; transaction: DemoTransaction }
  | { ok: false; error: string };

const money = (n: number) =>
  Math.round((n + Number.EPSILON) * 100) / 100;

const quantity = (n: number) =>
  Math.round((n + Number.EPSILON) * 100000000) / 100000000;

export const initialDemoAccount: DemoAccount = {lastInterestAccrualAt: Date.now(),
  wallet: {
    USDC: 10000,
    ETH: 0.25,
    WBTC: 0.005,
  },
  networkWallet: {
  "X Layer": {
    USDC: 10000,
    ETH: 0,
    WBTC: 0.005,
  },
  Ethereum: {
    USDC: 0,
    ETH: 0.25,
    WBTC: 0,
  },
  Arbitrum: {
    USDC: 0,
    ETH: 0,
    WBTC: 0,
  },
},
  positions: [
    {
      asset: "USDC",
      name: "USD Coin",
      network: "X Layer",
      supplied: 8400,
borrowed: 0,
accruedSupplyInterest: 0,
accruedBorrowInterest: 0,
      apy: "5.42%",
      color: "blue",
    },
    {
      asset: "ETH",
      name: "Ethereum",
      network: "Ethereum",
      supplied: 1.5,
      borrowed: 0.4,
      accruedSupplyInterest: 0,
accruedBorrowInterest: 0,
      apy: "2.86%",
      color: "purple",
    },
    {
      asset: "WBTC",
      name: "Wrapped Bitcoin",
      network: "X Layer",
      supplied: 0.04,
      borrowed: 0,
      accruedSupplyInterest: 0,
      accruedBorrowInterest: 0,
      apy: "1.94%",
      color: "orange",
    },
  ],
   transactions: [],
  ledger: [],
};
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export function accrueDemoInterest(
  account: DemoAccount,
  now: number = Date.now()
): DemoAccount {
  const elapsed = Math.max(0, now - account.lastInterestAccrualAt);

  if (elapsed === 0) return account;

  const positions = account.positions.map((position) => {
    const market = demoMarkets.find(
      (item) => item.asset === position.asset
    );

    if (!market) return position;

    const supplyApy = Number(market.apy.replace("%", "")) / 100;
    const borrowApy = supplyApy * 1.5;
    const yearsElapsed = elapsed / YEAR_MS;

    const supplyInterest =
      (position.supplied + position.accruedSupplyInterest) *
      (Math.pow(1 + supplyApy, yearsElapsed) - 1);

    const borrowInterest =
      (position.borrowed + position.accruedBorrowInterest) *
      (Math.pow(1 + borrowApy, yearsElapsed) - 1);

    return {
      ...position,
      accruedSupplyInterest: quantity(
        position.accruedSupplyInterest + supplyInterest
      ),
      accruedBorrowInterest: quantity(
        position.accruedBorrowInterest + borrowInterest
      ),
    };
  });

  const nextAccount: DemoAccount = {
  ...account,
  positions,
  lastInterestAccrualAt: now,
};

const interestEntries = createInterestLedgerEntries(
  account,
  nextAccount,
  account.ledger.length + 1
);

return {
  ...nextAccount,
  ledger: [...account.ledger, ...interestEntries],
};
}

export function accountTotals(account: DemoAccount) {
  const walletUsd = money(
    demoMarkets.reduce(
      (sum, market) =>
        sum + account.wallet[market.asset] * market.priceUsd,
      0
    )
  );

  const supplied = money(
  account.positions.reduce((sum, position) => {
    const market = demoMarkets.find(m => m.asset === position.asset)!;
    return sum +
      (position.supplied + position.accruedSupplyInterest) *
      market.priceUsd;
  }, 0)
);

 const borrowed = money(
  account.positions.reduce((sum, position) => {
    const market = demoMarkets.find(m => m.asset === position.asset)!;
    return sum +
      (position.borrowed + position.accruedBorrowInterest) *
      market.priceUsd;
  }, 0)
);

 const collateralUsd = money(
  account.positions.reduce((sum, position) => {
    const market = demoMarkets.find(m => m.asset === position.asset)!;
    return sum +
      (position.supplied + position.accruedSupplyInterest) *
      market.priceUsd *
      market.collateralFactor;
  }, 0)
);

  const borrowCapacity = money(Math.max(0, collateralUsd - borrowed));
 const liquidationCollateralUsd = money(
  account.positions.reduce((sum, position) => {
    const market = demoMarkets.find(m => m.asset === position.asset)!;
    return sum +
      (position.supplied + position.accruedSupplyInterest) *
      market.priceUsd *
      market.liquidationThreshold;
  }, 0)
);

const healthFactor =
  borrowed > 0 ? liquidationCollateralUsd / borrowed : null;

  const ltv =
  collateralUsd > 0 ? (borrowed / collateralUsd) * 100 : 0;

  const netWorth = money(walletUsd + supplied - borrowed);

  return {
  walletUsd,
  supplied,
  borrowed,
  collateralUsd,
  borrowCapacity,
  liquidationCollateralUsd,
  healthFactor,
  ltv,
  netWorth,
};
}

/** Paper-trading ledger only. This function never sends a blockchain transaction. */
export function applyDemoAction(
  account: DemoAccount,
  input: ActionInput
): ActionResult {
  const market = demoMarkets.find(m => m.asset === input.asset);

  if (!market) {
    return { ok: false, error: "This asset is not available." };
  }

  const amount = quantity(input.amount);

  if (!Number.isFinite(input.amount) || amount <= 0) {
    return { ok: false, error: "Enter a valid token quantity greater than zero." };
  }

  const wallet = { ...account.wallet };
  const networkWallet = Object.fromEntries(
    Object.entries(account.networkWallet).map(([network, balances]) => [
      network,
      { ...balances },
    ])
  ) as DemoAccount["networkWallet"];

  const positions = account.positions.map(p => ({ ...p }));
  const operationNetwork = input.network ?? market.network;
  let position = positions.find(
    p => p.asset === input.asset && p.network === operationNetwork
  );

  let description = "";
  let transactionNetwork = market.network;

  if (input.action === "Transfer") {
    const sourceNetwork = input.sourceNetwork;
    const destinationNetwork = input.destinationNetwork;

    if (!sourceNetwork || !destinationNetwork) {
      return { ok: false, error: "Select both source and destination networks." };
    }

    if (sourceNetwork === destinationNetwork) {
      return { ok: false, error: "Choose two different networks." };
    }

    if (!networkWallet[sourceNetwork] || !networkWallet[destinationNetwork]) {
      return { ok: false, error: "One of the selected networks is not supported." };
    }

    if (amount > networkWallet[sourceNetwork][input.asset]) {
      return {
        ok: false,
        error: `Insufficient ${input.asset} balance on ${sourceNetwork}.`,
      };
    }

    networkWallet[sourceNetwork][input.asset] = quantity(
      networkWallet[sourceNetwork][input.asset] - amount
    );

    networkWallet[destinationNetwork][input.asset] = quantity(
      networkWallet[destinationNetwork][input.asset] + amount
    );

    description = `Transferred ${amount} ${input.asset} from ${sourceNetwork} to ${destinationNetwork} (simulation)`;
    transactionNetwork = sourceNetwork;
  } else {
    if (!networkWallet[operationNetwork]) {
      networkWallet[operationNetwork] = {
        USDC: 0,
        ETH: 0,
        WBTC: 0,
      };
    }

    const networkBalances = networkWallet[operationNetwork];

    if (!position && (input.action === "Supply" || input.action === "Borrow")) {
      position = {
        asset: input.asset,
        name: market.name,
        network: operationNetwork,
        supplied: 0,
        borrowed: 0,
        accruedSupplyInterest: 0,
        accruedBorrowInterest: 0,
        apy: market.apy,
        color: market.color,
      };
      positions.push(position);
    }

    if (!position) {
      return { ok: false, error: `No ${input.asset} position exists on ${operationNetwork}.` };
    }

    switch (input.action) {
      case "Supply":
        if (amount > networkBalances[input.asset]) {
          return {
            ok: false,
            error: `Insufficient ${input.asset} balance on ${operationNetwork}.`,
          };
        }

        networkBalances[input.asset] = quantity(
          networkBalances[input.asset] - amount
        );
        position.supplied = quantity(position.supplied + amount);
        description = `Supplied ${amount} ${input.asset} to ${operationNetwork}`;
        break;

      case "Withdraw": {
        if (amount > position.supplied) {
          return { ok: false, error: "Amount exceeds your supplied token balance." };
        }

        const remainingPositions = positions.map(p =>
          p.asset === input.asset && p.network === operationNetwork
            ? { ...p, supplied: quantity(p.supplied - amount) }
            : p
        );

        const remainingTotals = accountTotals({
          ...account,
          positions: remainingPositions,
        });

        if (remainingTotals.borrowed > remainingTotals.collateralUsd) {
          return {
            ok: false,
            error: "Withdrawal denied: it would exceed your simulated collateral borrowing limit.",
          };
        }

        position.supplied = quantity(position.supplied - amount);
        networkBalances[input.asset] = quantity(
          networkBalances[input.asset] + amount
        );
        description = `Withdrew ${amount} ${input.asset} from ${operationNetwork}`;
        break;
      }

      case "Borrow": {
        const networkPositions = positions.filter(
          p => p.network === operationNetwork
        );
        const currentTotals = accountTotals({
          ...account,
          wallet,
          positions: networkPositions,
        });
        const requestedUsd = amount * market.priceUsd;

        if (requestedUsd > currentTotals.borrowCapacity) {
          return {
            ok: false,
            error: `Borrow denied. Your remaining simulated borrowing capacity is $${currentTotals.borrowCapacity.toLocaleString("en-US")}.`,
          };
        }

        position.borrowed = quantity(position.borrowed + amount);
        networkBalances[input.asset] = quantity(
          networkBalances[input.asset] + amount
        );
        description = `Borrowed ${amount} ${input.asset} against demo collateral on ${operationNetwork}`;
        break;
      }

      case "Repay":
        if (amount > networkBalances[input.asset]) {
          return {
            ok: false,
            error: `Insufficient ${input.asset} balance on ${operationNetwork} to repay.`,
          };
        }

        if (amount > position.borrowed) {
          return {
            ok: false,
            error: "Repayment exceeds your outstanding token debt.",
          };
        }

        networkBalances[input.asset] = quantity(
          networkBalances[input.asset] - amount
        );
        position.borrowed = quantity(position.borrowed - amount);
        description = `Repaid ${amount} ${input.asset} demo debt on ${operationNetwork}`;
        break;
    }
  }

  // Recalculate aggregate wallet balances from the network balances.
  for (const asset of ["USDC", "ETH", "WBTC"] as DemoAsset[]) {
    wallet[asset] = quantity(
      Object.values(networkWallet).reduce(
        (sum, balances) => sum + (balances[asset] ?? 0),
        0
      )
    );
  }

  const transaction: DemoTransaction = {
    id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action: input.action,
    asset: input.asset,
    amount,
    usdValue: money(amount * market.priceUsd),
    network: transactionNetwork,
    status: "completed",
    mode: "simulation",
    createdAt: new Date().toISOString(),
    description,
  };

  const nextAccount: DemoAccount = {
    wallet,
    networkWallet,
    positions,
    transactions: [transaction, ...account.transactions].slice(0, 100),
    ledger: account.ledger,
    lastInterestAccrualAt: account.lastInterestAccrualAt,
  };

  const ledgerEntry = createLedgerEntry(
    transaction,
    nextAccount,
    account.ledger.length + 1
  );

  nextAccount.ledger = [...account.ledger, ledgerEntry];

  return {
    ok: true,
    account: nextAccount,
    transaction,
  };
}

export function accountTotalsForNetwork(account: DemoAccount, network: string) {
  const positions = account.positions.filter(
    (position) => position.network === network
  );

  let supplied = 0;
  let borrowed = 0;
  let collateralUsd = 0;
  let liquidationCollateralUsd = 0;

  for (const position of positions) {
    const market = demoMarkets.find(
      (item) => item.asset === position.asset
    );

    if (!market) continue;

    const suppliedAmount =
      position.supplied + (position.accruedSupplyInterest ?? 0);
    const borrowedAmount =
      position.borrowed + (position.accruedBorrowInterest ?? 0);

    const suppliedUsd = suppliedAmount * market.priceUsd;

    supplied += suppliedAmount;
    borrowed += borrowedAmount;
    collateralUsd += suppliedUsd * market.collateralFactor;
    liquidationCollateralUsd += suppliedUsd * market.liquidationThreshold;
  }

  const borrowedUsd = positions.reduce((total, position) => {
    const market = demoMarkets.find(
      (item) => item.asset === position.asset
    );
    if (!market) return total;

    return total +
      (position.borrowed + (position.accruedBorrowInterest ?? 0)) *
      market.priceUsd;
  }, 0);

  return {
    supplied,
    borrowed,
    collateralUsd,
    borrowCapacity: Math.max(0, collateralUsd - borrowedUsd),
    liquidationCollateralUsd,
    healthFactor:
      borrowedUsd > 0 ? liquidationCollateralUsd / borrowedUsd : null,
    ltv: collateralUsd > 0 ? borrowedUsd / collateralUsd : 0,
  };
}
