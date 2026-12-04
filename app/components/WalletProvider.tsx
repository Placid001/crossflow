'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { formatEther, type Address } from 'viem';

export type WalletNetwork = {
  name: string;
  id: number;
  hex: string;
  symbol: string;
  rpc: string;
  explorer: string;
  logo: string;
};

export const walletNetworks: WalletNetwork[] = [
  { name: 'X Layer', id: 196, hex: '0xc4', symbol: 'OKB', rpc: 'https://rpc.xlayer.tech', explorer: 'https://www.oklink.com/xlayer', logo: 'https://brandlogos.sgp1.digitaloceanspaces.com/png/token-branded/x-layer-400.png' },
  { name: 'Ethereum', id: 1, hex: '0x1', symbol: 'ETH', rpc: 'https://cloudflare-eth.com', explorer: 'https://etherscan.io', logo: 'https://icons.llamao.fi/icons/chains/rsz_ethereum.jpg' },
  { name: 'BNB Smart Chain', id: 56, hex: '0x38', symbol: 'BNB', rpc: 'https://bsc-dataseed.binance.org', explorer: 'https://bscscan.com', logo: 'https://icons.llamao.fi/icons/chains/rsz_bsc.jpg' },
  { name: 'Polygon', id: 137, hex: '0x89', symbol: 'POL', rpc: 'https://polygon-bor-rpc.publicnode.com', explorer: 'https://polygonscan.com', logo: 'https://icons.llamao.fi/icons/chains/rsz_polygon.jpg' },
  { name: 'Arbitrum One', id: 42161, hex: '0xa4b1', symbol: 'ETH', rpc: 'https://arb1.arbitrum.io/rpc', explorer: 'https://arbiscan.io', logo: 'https://icons.llamao.fi/icons/chains/rsz_arbitrum.jpg' },
  { name: 'Optimism', id: 10, hex: '0xa', symbol: 'ETH', rpc: 'https://mainnet.optimism.io', explorer: 'https://optimistic.etherscan.io', logo: 'https://icons.llamao.fi/icons/chains/rsz_optimism.jpg' },
];

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, callback: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, callback: (...args: unknown[]) => void) => void;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

type WalletContextValue = {
  address: Address | null;
  network: WalletNetwork | null;
  balance: string | null;
  loading: boolean;
  error: string;
  connectWallet: () => Promise<void>;
  switchNetwork: (network: WalletNetwork) => Promise<void>;
  refreshWallet: () => Promise<void>;
  disconnectWallet: () => void;
};

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<Address | null>(null);
  const [network, setNetwork] = useState<WalletNetwork | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshWallet = useCallback(async () => {
    if (localStorage.getItem('crossflow-wallet-disconnected') === 'true') {
      setAddress(null);
      setNetwork(null);
      setBalance(null);
      setError('');
      return;
    }

    const provider = window.ethereum;

    if (!provider) {
      setAddress(null);
      setNetwork(null);
      setBalance(null);
      return;
    }

    try {
      const accounts = await provider.request({
        method: 'eth_accounts',
      }) as string[];

      const chainId = await provider.request({
        method: 'eth_chainId',
      }) as string;

      if (localStorage.getItem('crossflow-wallet-disconnected') === 'true') {
        setAddress(null);
        setNetwork(null);
        setBalance(null);
        setError('');
        return;
      }

      const activeAddress = accounts?.[0] as Address | undefined;
      const activeNetwork = walletNetworks.find(
        item => item.hex.toLowerCase() === chainId.toLowerCase()
      );

      setAddress(activeAddress ?? null);
      setNetwork(activeNetwork ?? null);
      setBalance(null);
      setError('');

      if (!activeAddress || !activeNetwork) return;

      const rawBalance = await provider.request({
        method: 'eth_getBalance',
        params: [activeAddress, 'latest'],
      }) as string;

      if (localStorage.getItem('crossflow-wallet-disconnected') === 'true') {
        setAddress(null);
        setNetwork(null);
        setBalance(null);
        setError('');
        return;
      }

      setBalance(formatEther(BigInt(rawBalance)));
    } catch (err) {
      setBalance(null);
      setError(
        err instanceof Error ? err.message : 'Unable to read wallet.'
      );
    }
  }, []);

  useEffect(() => {
    void refreshWallet();

    const provider = window.ethereum;
    if (!provider?.on) return;

    const handleAccountsChanged = () => {
      setBalance(null);
      void refreshWallet();
    };

    const handleChainChanged = () => {
      setBalance(null);
      void refreshWallet();
    };

    provider.on('accountsChanged', handleAccountsChanged);
    provider.on('chainChanged', handleChainChanged);

    return () => {
      provider.removeListener?.('accountsChanged', handleAccountsChanged);
      provider.removeListener?.('chainChanged', handleChainChanged);
    };
  }, [refreshWallet]);

  const connectWallet = useCallback(async () => {
    const provider = window.ethereum;

    if (!provider) {
      setError('No compatible browser wallet was detected.');
      return;
    }

    setLoading(true);
    setError('');
    localStorage.removeItem('crossflow-wallet-disconnected');

    try {
      await provider.request({ method: 'eth_requestAccounts' });
      await refreshWallet();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Wallet connection failed.'
      );
    } finally {
      setLoading(false);
    }
  }, [refreshWallet]);

  const switchNetwork = useCallback(async (item: WalletNetwork) => {
    const provider = window.ethereum;

    if (!provider) {
      setError('No compatible browser wallet was detected.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      try {
        await provider.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: item.hex }],
        });
      } catch (switchError) {
        if ((switchError as { code?: number }).code !== 4902) {
          throw switchError;
        }

        await provider.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: item.hex,
            chainName: item.name,
            nativeCurrency: {
              name: item.symbol,
              symbol: item.symbol,
              decimals: 18,
            },
            rpcUrls: [item.rpc],
            blockExplorerUrls: [item.explorer],
          }],
        });

        await provider.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: item.hex }],
        });
      }

      await refreshWallet();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Network switch failed.'
      );
    } finally {
      setLoading(false);
    }
  }, [refreshWallet]);

  const disconnectWallet = useCallback(() => {
    localStorage.setItem('crossflow-wallet-disconnected', 'true');
    setAddress(null);
    setBalance(null);
    setNetwork(null);
    setError('');
  }, []);

  return (
    <WalletContext.Provider
      value={{
        address,
        network,
        balance,
        loading,
        error,
        connectWallet,
        switchNetwork,
        refreshWallet,
        disconnectWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);

  if (!context) {
    throw new Error('useWallet must be used inside WalletProvider.');
  }

  return context;
}