
import {
  createPublicClient,
  createWalletClient,
  custom,
  formatEther,
  http,
  type Address,
} from 'viem';

import { xLayer } from './xlayer';

type InjectedProvider = {
  request: (args: {
    method: string;
    params?: unknown[] | object;
  }) => Promise<unknown>;
};

function getProvider() {
  if (typeof window === 'undefined' || !('ethereum' in window)) {
    throw new Error('No browser wallet detected. Please install MetaMask.');
  }

  return (window as Window & { ethereum: InjectedProvider }).ethereum;
}

export async function connectXLayerWallet(): Promise<Address> {
  const provider = getProvider();

  const walletClient = createWalletClient({
    chain: xLayer,
    transport: custom(provider),
  });

  const addresses = await walletClient.requestAddresses();

  if (!addresses.length) {
    throw new Error('No wallet account was selected.');
  }

  const chainId = await walletClient.getChainId();

  if (chainId !== xLayer.id) {
    try {
      await walletClient.switchChain({ id: xLayer.id });
    } catch {
      throw new Error('Please switch your wallet to X Layer Mainnet (Chain ID 196).');
    }
  }

  return addresses[0];
}

export async function getXLayerBalance(address: Address) {
  const publicClient = createPublicClient({
    chain: xLayer,
    transport: http(),
  });

  const balance = await publicClient.getBalance({ address });

  return formatEther(balance);
}
