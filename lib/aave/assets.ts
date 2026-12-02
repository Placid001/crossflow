import type { AaveNetwork } from './deployments';

export const AAVE_ASSETS_BY_NETWORK: Record<
  AaveNetwork,
  readonly { symbol: string; address: `0x${string}`; decimals: number }[]
> = {
  ethereum: [],
  arbitrum: [],
  optimism: [],
  polygon: [],
  base: [],
  bnb: [],
  avalanche: [],
  scroll: [],
  xlayer: [],
};
