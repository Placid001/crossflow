'use client';

import { useEffect, useRef, useState } from 'react';
import { useWallet, walletNetworks } from './WalletProvider';

type TokenPrices = {
  OKB: number | null;
  ETH: number | null;
  BNB: number | null;
  POL: number | null;
};

export default function XLayerWallet() {
  const {
    address,
    network,
    balance,
    loading,
    error,
    connectWallet,
    switchNetwork,
    refreshWallet,
    disconnectWallet,
  } = useWallet();

  const [prices, setPrices] = useState<TokenPrices | null>(null);
  const [open, setOpen] = useState(false);
  const walletRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutsidePointer = (event: PointerEvent) => {
      if (walletRef.current && !walletRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [open]);

useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
}, [open]);

  useEffect(() => {
    let cancelled = false;

    async function loadPrices() {
      try {
        const response = await fetch('/api/prices', { cache: 'no-store' });
        if (!response.ok) throw new Error('Price request failed');

        const data: TokenPrices = await response.json();
        if (!cancelled) setPrices(data);
      } catch (err) {
        console.error('Unable to load token prices:', err);
      }
    }

    void loadPrices();

    return () => {
      cancelled = true;
    };
  }, []);

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '';

  const tokenPrice =
    network && prices
      ? prices[network.symbol as keyof TokenPrices]
      : null;

  const usdValue =
    balance !== null && typeof tokenPrice === 'number'
      ? Number(balance) * tokenPrice
      : null;

  return (
    <div className="cf-wallet" ref={walletRef}>
      {!address ? (
        <button
          className="connect-button"
          onClick={() => void connectWallet()}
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
              src={network?.logo ?? 'https://raw.githubusercontent.com/MetaMask/brand-resources/master/SVG/metamask-fox.svg'}
              alt={network?.name ?? 'MetaMask'}
              className="cf-wallet-fox" onError={(event) => { event.currentTarget.style.display = 'none'; }}
            />

            <span className="cf-wallet-trigger-text">
              <strong>
                {balance === null
                  ? 'Loading...'
                  : `${Number(balance).toFixed(4)} ${network?.symbol ?? ''}`}
              </strong>
              <small>{shortAddress}</small>
            </span>

            <span className="cf-wallet-chevron">v</span>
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
                    className="cf-wallet-fox large" onError={(event) => { event.currentTarget.style.display = 'none'; }}
                  />

                  <div>
                    <strong>Wallet connected</strong>
                    <small>{shortAddress}</small>
                  </div>

                  <button
                    className="cf-wallet-copy"
                    onClick={() => {
                      void navigator.clipboard.writeText(address);
                    }}
                    title="Copy address"
                  >
                    Copy
                  </button>
                </div>

                <div className="cf-wallet-balance">
                  <small>Native token balance</small>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}>
                    <strong>
                      {balance === null
                        ? 'Loading...'
                        : `${Number(balance).toFixed(6)} ${network?.symbol ?? ''}`}
                    </strong>

                    <strong style={{ color: '#A3E635' }}>
                      {usdValue === null
                        ? 'USD value unavailable'
                        : `~ $${usdValue.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}`}
                    </strong>
                  </div>

                  <small>Live on-chain balance | Estimated USD value</small>
                </div>

                <div className="cf-wallet-section-title">
                  SWITCH NETWORK
                </div>

                <div className="cf-wallet-networks">
                  {walletNetworks.map(item => (
                    <button
                      key={item.id}
                      className={`cf-wallet-network ${network?.id === item.id ? 'selected' : ''}`}
                      onClick={async () => {
        try {
            await switchNetwork(item);
        } finally {
            setOpen(false);
        }
    }}
                      disabled={loading}
                    >
                      <img src={item.logo} alt="" />

                      <span>
                        <strong>{item.name}</strong>
                        <small>Chain ID {item.id}</small>
                      </span>

                      {network?.id === item.id && (
                        <span className="cf-wallet-current">
                          Connected
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {error && (
                  <p className="cf-wallet-error">{error}</p>
                )}

                <div className="cf-wallet-footer">
                  <button
                    onClick={() => void refreshWallet()}
                    disabled={loading}
                  >
                    Refresh
                  </button>

                  <button
                    onClick={() => {
                      disconnectWallet();
                      setOpen(false);
                    }}
                  >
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
