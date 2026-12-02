'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  accountTotals,
  accrueDemoInterest,
  applyDemoAction,
  initialDemoAccount,
  type ActionInput,
  type DemoAccount,
} from './engine';

const STORAGE_KEY = 'crossflow-demo-v3';

export function useDemoAccount() {
  const [account, setAccount] = useState<DemoAccount>(initialDemoAccount);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);

      if (raw) {
        const parsed: unknown = JSON.parse(raw);

        if (isDemoAccount(parsed)) {
 const migratedAccount: DemoAccount = {
  ...parsed,
  networkWallet: parsed.networkWallet ?? {
    "X Layer": {
      USDC: parsed.wallet.USDC,
      ETH: 0,
      WBTC: parsed.wallet.WBTC,
    },
    Ethereum: {
      USDC: 0,
      ETH: parsed.wallet.ETH,
      WBTC: 0,
    },
    Arbitrum: {
      USDC: 0,
      ETH: 0,
      WBTC: 0,
    },
  },
  positions: parsed.positions.map((position) => ({
    ...position,
    accruedSupplyInterest: position.accruedSupplyInterest ?? 0,
    accruedBorrowInterest: position.accruedBorrowInterest ?? 0,
  })),
  ledger: parsed.ledger ?? [],
  lastInterestAccrualAt: parsed.lastInterestAccrualAt ?? Date.now(),
};
  setAccount(accrueDemoInterest(migratedAccount, Date.now()));
}
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(account));
    }
  }, [account, hydrated]);
  useEffect(() => {
  if (!hydrated) return;

  const intervalId = window.setInterval(() => {
    setAccount((currentAccount) =>
      accrueDemoInterest(currentAccount)
    );
  }, 60_000);

  return () => window.clearInterval(intervalId);
}, [hydrated]);

  const totals = useMemo(() => accountTotals(account), [account]);
const execute = (input: ActionInput) => {
  const accruedAccount = accrueDemoInterest(account);

  const result = applyDemoAction(accruedAccount, input);

  setAccount(result.ok ? result.account : accruedAccount);

  return result;
};
  const reset = () => setAccount(initialDemoAccount);

  return { account, totals, hydrated, execute, reset };
}


function isDemoAccount(value: unknown): value is DemoAccount {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Partial<DemoAccount>;

  const validAssets = ["USDC", "ETH", "WBTC"];
  const validActions = ["Supply", "Withdraw", "Borrow", "Repay", "Transfer"];
  const validLedgerActions = [
  ...validActions,
  "InterestAccrual",
];

  const isFiniteNumber = (n: unknown) =>
    typeof n === "number" && Number.isFinite(n);

  const isAsset = (asset: unknown) =>
    typeof asset === "string" && validAssets.includes(asset);

  if (!candidate.wallet || typeof candidate.wallet !== "object") {
    return false;
  }
  if (candidate.networkWallet !== undefined) {
  if (!candidate.networkWallet || typeof candidate.networkWallet !== "object") {
    return false;
  }

  const validNetworkWallet = Object.values(candidate.networkWallet).every(
    (balances) =>
      balances &&
      typeof balances === "object" &&
      validAssets.every((asset) =>
        isFiniteNumber(balances[asset as keyof typeof balances])
      )
  );

  if (!validNetworkWallet) return false;
}

  if (
    !validAssets.every((asset) =>
      isFiniteNumber(
        candidate.wallet?.[asset as keyof typeof candidate.wallet]
      )
    )
  ) {
    return false;
  }

  if (!Array.isArray(candidate.positions)) return false;
  if (!Array.isArray(candidate.transactions)) return false;

  const validPositions = candidate.positions.every((position) =>
    position &&
    typeof position === "object" &&
    isAsset(position.asset) &&
    typeof position.name === "string" &&
    typeof position.network === "string" &&
    isFiniteNumber(position.supplied) &&
    isFiniteNumber(position.borrowed) &&
    (isFiniteNumber(position.accruedSupplyInterest) ||
  position.accruedSupplyInterest === undefined) &&
(isFiniteNumber(position.accruedBorrowInterest) ||
  position.accruedBorrowInterest === undefined) &&
    typeof position.apy === "string" &&
    typeof position.color === "string"
  );

  if (!validPositions) return false;

  const validTransactions = candidate.transactions.every((tx) =>
    tx &&
    typeof tx === "object" &&
    typeof tx.id === "string" &&
    validActions.includes(tx.action) &&
    isAsset(tx.asset) &&
    isFiniteNumber(tx.amount) &&
    isFiniteNumber(tx.usdValue) &&
    typeof tx.network === "string" &&
    tx.status === "completed" &&
    tx.mode === "simulation" &&
    typeof tx.createdAt === "string" &&
    typeof tx.description === "string"
  );

  if (!validTransactions) return false;

  // Older saved accounts may not have a ledger.
  if (candidate.ledger === undefined) return true;
  if (!Array.isArray(candidate.ledger)) return false;

  return candidate.ledger.every((entry) =>
    entry &&
    typeof entry === "object" &&
    typeof entry.id === "string" &&
    isFiniteNumber(entry.sequence) &&
    validLedgerActions.includes(entry.action) &&
    isAsset(entry.asset) &&
    isFiniteNumber(entry.amount) &&
    isFiniteNumber(entry.usdValue) &&
    typeof entry.network === "string" &&
    entry.status === "completed" &&
    entry.mode === "simulation" &&
    typeof entry.createdAt === "string" &&
    typeof entry.description === "string" &&
    entry.walletBalancesAfter &&
    validAssets.every((asset) =>
      isFiniteNumber(
        entry.walletBalancesAfter[asset as keyof typeof entry.walletBalancesAfter]
      )
    ) &&
    entry.positionAfter &&
    isFiniteNumber(entry.positionAfter.supplied) &&
    isFiniteNumber(entry.positionAfter.borrowed)
  );
}
