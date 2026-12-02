
'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  createPublicClient,
  defineChain,
  formatEther,
  http,
  type Address,
} from 'viem';

type TokenPrices = {
  OKB: number | null;
  ETH: number | null;
  BNB: number | null;
  POL: number | null;
};


type Network = {
  name: string;
  id: number;
  hex: string;
  symbol: string;
  rpc: string;
  explorer: string;
  logo: string;
};

const networks: Network[] = [
  {
    name: 'X Layer',
    id: 196,
    hex: '0xc4',
    symbol: 'OKB',
    rpc: 'https://rpc.xlayer.tech',
    explorer: 'https://www.oklink.com/xlayer',
    logo: 'https://brandlogos.sgp1.digitaloceanspaces.com/png/token-branded/x-layer-400.png',
  },
  {
    name: 'Ethereum',
    id: 1,
    hex: '0x1',
    symbol: 'ETH',
    rpc: 'https://cloudflare-eth.com',
    explorer: 'https://etherscan.io',
    logo: 'https://icons.llamao.fi/icons/chains/rsz_ethereum.jpg',
  },
  {
    name: 'BNB Smart Chain',
    id: 56,
    hex: '0x38',
    symbol: 'BNB',
    rpc: 'https://bsc-dataseed.binance.org',
    explorer: 'https://bscscan.com',
    logo: 'https://icons.llamao.fi/icons/chains/rsz_bsc.jpg',
  },
  {
    name: 'Polygon',
    id: 137,
    hex: '0x89',
    symbol: 'POL',
    rpc: 'https://polygon-bor-rpc.publicnode.com',
    explorer: 'https://polygonscan.com',
    logo: 'https://icons.llamao.fi/icons/chains/rsz_polygon.jpg',
  },
  {
    name: 'Arbitrum One',
    id: 42161,
    hex: '0xa4b1',
    symbol: 'ETH',
    rpc: 'https://arb1.arbitrum.io/rpc',
    explorer: 'https://arbiscan.io',
    logo: 'https://icons.llamao.fi/icons/chains/rsz_arbitrum.jpg',
  },
  {
    name: 'Optimism',
    id: 10,
    hex: '0xa',
    symbol: 'ETH',
    rpc: 'https://mainnet.optimism.io',
    explorer: 'https://optimistic.etherscan.io',
    logo: 'https://icons.llamao.fi/icons/chains/rsz_optimism.jpg',
  },
];

type EthereumProvider = {
  request: (args: {
    method: string;
    params?: unknown[];
  }) => Promise<unknown>;
  on?: (event: string, callback: (...args: unknown[]) => void) => void;
  removeListener?: (
    event: string,
    callback: (...args: unknown[]) => void
  ) => void;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export default function XLayerWallet() {
  const [address, setAddress] = useState<Address | null>(null);
  const [network, setNetwork] = useState<Network | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [prices, setPrices] = useState<TokenPrices | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
  async function loadPrices() {
    try {
      const response = await fetch('/api/prices');
      if (!response.ok) throw new Error('Price request failed');

      const data: TokenPrices = await response.json();
      setPrices(data);
    } catch (err) {
      console.error('Unable to load token prices:', err);
    }
  }

  void loadPrices();
}, []);

  const getWallet = () => {
    if (!window.ethereum) {
      throw new Error('MetaMask was not detected. Please install MetaMask.');
    }
    return window.ethereum;
  };

  const refreshWallet = useCallback(async () => {
    if (!window.ethereum) return;

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_accounts',
      }) as string[];

      const chainId = await window.ethereum.request({
        method: 'eth_chainId',
      }) as string;

      const activeNetwork = networks.find(
        item => item.hex.toLowerCase() === chainId.toLowerCase()
      );

      setAddress(accounts?.[0] as Address || null);
      setNetwork(activeNetwork ?? null);

      if (!accounts?.[0] || !activeNetwork) {
        setBalance(null);
        return;
      }

     const rawBalance = await window.ethereum.request({
  method: 'eth_getBalance',
  params: [accounts[0], 'latest'],
}) as string;

setBalance(formatEther(BigInt(rawBalance)));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to read wallet balance.'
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

  async function connectWallet() {
    setLoading(true);
    setError('');

    try {
      const provider = getWallet();

      await provider.request({
        method: 'eth_requestAccounts',
      });

      await refreshWallet();
      setOpen(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Wallet connection failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function switchNetwork(item: Network) {
    setLoading(true);
    setError('');

    try {
      const provider = getWallet();

      try {
        await provider.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: item.hex }],
        });
      } catch (switchError) {
        const code = (switchError as { code?: number }).code;

        if (code !== 4902) throw switchError;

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
      }

      await refreshWallet();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Network switch failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  function disconnectWallet() {
    // MetaMask controls account permissions. This disconnects
    // Crossflow's local display without pretending to revoke MetaMask access.
    setAddress(null);
    setBalance(null);
    setNetwork(null);
    setOpen(false);
    setError('');
  }

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '';

      const tokenPrice =
    network && prices
      ? prices[network.symbol as keyof TokenPrices]
      : null;

  const usdValue =
    balance !== null && tokenPrice !== null
      ? Number(balance) * tokenPrice
      : null;

  return (
    <div className="cf-wallet">
      {!address ? (
        <button
          className="connect-button"
          onClick={connectWallet}
          disabled={loading}
        >
          {loading ? 'Connecting...' : 'Connect Wallet'}
        </button>
      ) : (
        <>
          <button
            className="cf-wallet-trigger"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
          >
            <img
  src={network?.logo ?? "https://raw.githubusercontent.com/MetaMask/brand-resources/master/SVG/metamask-fox.svg"}
  alt={network?.name ?? "MetaMask"}
  className="cf-wallet-fox"
/>
         <span className="cf-wallet-trigger-text">
  <strong>
    {balance === null
      ? 'Loading...'
      : `${Number(balance).toFixed(4)} ${network?.symbol ?? ''}`}
  </strong>
  <small>{shortAddress}</small>
</span>
            <span className="cf-wallet-chevron">⌄</span>
          </button>

          {open && (
            <>
              <button
                className="cf-wallet-dismiss"
                aria-label="Close wallet menu"
                onClick={() => setOpen(false)}
              />

              <div className="cf-wallet-menu">
                <div className="cf-wallet-account">
                  <img
                    src="https://raw.githubusercontent.com/MetaMask/brand-resources/master/SVG/metamask-fox.svg"
                    alt=""
                    className="cf-wallet-fox large"
                  />
                  <div>
                    <strong>MetaMask connected</strong>
                    <small>{shortAddress}</small>
                  </div>
                  <button
                    className="cf-wallet-copy"
                    onClick={() => void navigator.clipboard.writeText(address)}
                    title="Copy address"
                  >
                    Copy
                  </button>
                </div>

                <div className="cf-wallet-balance">
  <small>Native token balance</small>

  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
    <strong>
      {balance === null
        ? 'Loading...'
        : `${Number(balance).toFixed(6)} ${network?.symbol ?? ''}`}
    </strong>

    <strong style={{ color: '#A3E635' }}>
      {usdValue === null
        ? '—'
        : `≈ $${usdValue.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
    </strong>
  </div>

  <small>Live on-chain balance · Estimated USD value</small>
</div>

                <div className="cf-wallet-section-title">
                  SWITCH NETWORK
                </div>

                <div className="cf-wallet-networks">
                  {networks.map(item => (
                    <button
                      key={item.id}
                      className={`cf-wallet-network ${network?.id === item.id ? 'selected' : ''}`}
                      onClick={() => void switchNetwork(item)}
                      disabled={loading}
                    >
                      <img src={item.logo} alt="" />
                      <span>
                        <strong>{item.name}</strong>
                        <small>Chain ID {item.id}</small>
                      </span>
                      {network?.id === item.id && (
                        <span className="cf-wallet-current">Connected</span>
                      )}
                    </button>
                  ))}
                </div>

                {error && (
                  <p className="cf-wallet-error">{error}</p>
                )}

                <div className="cf-wallet-footer">
                  <button onClick={() => void refreshWallet()}>
                    Refresh
                  </button>
                  <button onClick={disconnectWallet}>
                    Disconnect
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {error && !open && (
        <span className="cf-wallet-error">{error}</span>
      )}
    </div>
  );
}
