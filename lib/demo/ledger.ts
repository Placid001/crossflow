
import type {
  DemoAccount,
  DemoAsset,
  DemoTransaction,
} from "./engine";

export type DemoLedgerEntry = Readonly<{
  id: string;
  sequence: number;
  action: DemoTransaction["action"] | "InterestAccrual";
  asset: DemoAsset;
  amount: number;
  usdValue: number;
  network: string;
  status: "completed";
  mode: "simulation";
  createdAt: string;
  description: string;

  walletBalancesAfter: Readonly<Record<DemoAsset, number>>;
  networkWalletAfter?: Readonly<
  Record<string, Readonly<Record<DemoAsset, number>>>
>;

  positionAfter: Readonly<{
    supplied: number;
    borrowed: number;
    accruedSupplyInterest: number;
    accruedBorrowInterest: number;
  }>;
}>;

export function createLedgerEntry(
  transaction: DemoTransaction,
  account: DemoAccount,
  sequence: number
): DemoLedgerEntry {
  const position = account.positions.find(
    (item) => item.asset === transaction.asset
  );

  if (!position) {
    throw new Error("Cannot create ledger entry: position not found.");
  }

  const networkWalletAfter = Object.fromEntries(
    Object.entries(account.networkWallet).map(([network, balances]) => [
      network,
      Object.freeze({ ...balances }),
    ])
  );

  return Object.freeze({
    ...transaction,
    sequence,
    walletBalancesAfter: Object.freeze({ ...account.wallet }),
    networkWalletAfter: Object.freeze(networkWalletAfter),
    positionAfter: Object.freeze({
      supplied: position.supplied,
      borrowed: position.borrowed,
      accruedSupplyInterest: position.accruedSupplyInterest,
      accruedBorrowInterest: position.accruedBorrowInterest,
    }),
  });
}
export function createInterestLedgerEntries(
  previousAccount: DemoAccount,
  nextAccount: DemoAccount,
  startingSequence: number
): DemoLedgerEntry[] {
  const entries: DemoLedgerEntry[] = [];

  for (const position of nextAccount.positions) {
    const previous = previousAccount.positions.find(
      (item) => item.asset === position.asset
    );

    if (!previous) continue;

    const supplyInterest =
      position.accruedSupplyInterest - previous.accruedSupplyInterest;

    const borrowInterest =
      position.accruedBorrowInterest - previous.accruedBorrowInterest;

    if (
      Math.abs(supplyInterest) < 0.00000001 &&
      Math.abs(borrowInterest) < 0.00000001
    ) continue;

    const networkWalletAfter = Object.fromEntries(
      Object.entries(nextAccount.networkWallet).map(([network, balances]) => [
        network,
        Object.freeze({ ...balances }),
      ])
    );

    entries.push(
      Object.freeze({
        id: `interest-${position.network}-${position.asset}-${nextAccount.lastInterestAccrualAt}`,
        sequence: startingSequence + entries.length,
        action: "InterestAccrual",
        asset: position.asset,
        amount: supplyInterest + borrowInterest,
        usdValue: 0,
        network: position.network,
        status: "completed",
        mode: "simulation",
        createdAt: new Date(
          nextAccount.lastInterestAccrualAt
        ).toISOString(),
        description: `Interest adjustment: supply ${supplyInterest.toFixed(8)}, borrow ${borrowInterest.toFixed(8)} ${position.asset}`,
        walletBalancesAfter: Object.freeze({
          ...nextAccount.wallet,
        }),
        networkWalletAfter: Object.freeze(networkWalletAfter),
        positionAfter: Object.freeze({
          supplied: position.supplied,
          borrowed: position.borrowed,
          accruedSupplyInterest: position.accruedSupplyInterest,
          accruedBorrowInterest: position.accruedBorrowInterest,
        }),
      })
    );
  }

  return entries;
}