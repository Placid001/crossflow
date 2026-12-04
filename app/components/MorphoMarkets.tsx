
import { useCallback, useEffect, useRef, useState } from 'react';

type ApyWindows = {
  '6h'?: number;
  '24h'?: number;
  '7d'?: number;
  '30d'?: number;
  '90d'?: number;
  '1y'?: number;
};

type MorphoMarket = {
  chain_id: number;
  market_id: string;
  loan_token: string;
  collateral_token: string;
  oracle_address: string;
  irm_address: string;
  lltv_wad: string;
  state?: {
    total_supply_assets?: string;
    total_borrow_assets?: string;
    last_indexed_block?: string;
  } | null;
  apyAverages?: {
    supply_apy_averages?: ApyWindows;
    borrow_apy_averages?: ApyWindows;
    last_indexed_block?: string;
  } | null;
  liquidity?: {
    market_liquidity?: string;
    reallocatable_liquidity?: string;
    borrow_amount_to_target_utilization?: string;
  } | null;
  dataStatus?: {
    state: boolean;
    apy: boolean;
    liquidity: boolean;
  };
};

type ApiResponse = {
  success: boolean;
  markets?: MorphoMarket[];
  asOf?: string;
  error?: string;
  dataNote?: string;
};

type Props = {
  chainId: number | null;
  networkName: string;
};

const panelStyle: React.CSSProperties = {
  marginTop: 24,
  padding: 20,
  border: '1px solid var(--border, #293244)',
  borderRadius: 14,
  background: 'var(--card, #111827)',
  color: 'var(--foreground, #f8fafc)',
};

const mutedStyle: React.CSSProperties = {
  color: 'var(--muted-foreground, #94a3b8)',
  fontSize: 12,
};

const cellStyle: React.CSSProperties = {
  padding: '12px 14px',
  borderBottom: '1px solid var(--border, #293244)',
  textAlign: 'left',
  verticalAlign: 'middle',
  whiteSpace: 'nowrap',
};

function shortAddress(value?: string) {
  if (!value) return '—';
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

function formatRawAmount(value?: string) {
  if (value === undefined || value === null || value === '') {
    return 'Unavailable';
  }

  try {
    return BigInt(value).toLocaleString('en-US');
  } catch {
    return 'Unavailable';
  }
}

function formatApy(value?: number) {
  if (value === undefined || value === null || !Number.isFinite(value)) {
    return 'Unavailable';
  }

  return `${(value * 100).toFixed(2)}%`;
}

function formatLltv(value?: string) {
  if (!value) return 'Unavailable';

  try {
    return `${(Number(BigInt(value)) / 1e18 * 100).toFixed(2)}%`;
  } catch {
    return 'Unavailable';
  }
}

function RateCell({ value }: { value?: number }) {
  return (
    <span style={{ fontWeight: 600, color: value == null ? 'inherit' : '#34d399' }}>
      {formatApy(value)}
    </span>
  );
}

function DataStatus({ available }: { available: boolean }) {
  return (
    <span style={{ color: available ? '#34d399' : '#fbbf24', fontSize: 11 }}>
      {available ? 'Live data' : 'Unavailable'}
    </span>
  );
}

export default function MorphoMarkets({ chainId, networkName }: Props) {
  const [markets, setMarkets] = useState<MorphoMarket[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [asOf, setAsOf] = useState('');
  const [dataNote, setDataNote] = useState('');

  const requestController = useRef<AbortController | null>(null);

  const loadMarkets = useCallback(async () => {
    requestController.current?.abort();

    if (!chainId) {
      setMarkets([]);
      setError('');
      setAsOf('');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    requestController.current = controller;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `/api/morpho/markets?chainId=${chainId}&limit=12`,
        {
          cache: 'no-store',
          signal: controller.signal,
        },
      );

      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to load Morpho markets.');
      }

      if (controller.signal.aborted) return;

      setMarkets(result.markets ?? []);
      setAsOf(result.asOf ?? '');
      setDataNote(result.dataNote ?? '');
    } catch (err) {
      if (controller.signal.aborted) return;

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Morpho markets.',
      );
      setMarkets([]);
      setAsOf('');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [chainId]);

  useEffect(() => {
    void loadMarkets();

    return () => {
      requestController.current?.abort();
    };
  }, [loadMarkets]);

  return (
    <section style={panelStyle}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 16,
        flexWrap: 'wrap',
        marginBottom: 16,
      }}>
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
            Morpho Blue Markets
          </h3>
          <p style={{ ...mutedStyle, marginTop: 6 }}>
            Live market configuration, trailing rates and liquidity · {networkName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadMarkets()}
          disabled={!chainId || loading}
          style={{
            padding: '8px 13px',
            borderRadius: 8,
            border: '1px solid var(--border, #334155)',
            background: 'transparent',
            color: 'inherit',
            cursor: !chainId || loading ? 'not-allowed' : 'pointer',
            opacity: !chainId || loading ? 0.55 : 1,
          }}
        >
          {loading ? 'Refreshing…' : 'Refresh markets'}
        </button>
      </div>

      {!chainId && (
        <p style={mutedStyle}>
          Connect a wallet and select a supported network to view its Morpho markets.
        </p>
      )}

      {loading && (
        <p style={mutedStyle}>Loading live market data from Morpho…</p>
      )}

      {error && (
        <div role="alert" style={{ color: '#fca5a5', fontSize: 13, padding: '10px 0' }}>
          {error}
        </div>
      )}

      {!loading && chainId !== null && !error && markets.length === 0 && (
        <p style={mutedStyle}>
          No listed Morpho Blue markets were returned for this network.
        </p>
      )}

      {markets.length > 0 && (
        <>
          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ color: 'var(--muted-foreground, #94a3b8)', fontSize: 11 }}>
                  {[
                    'Market / ID',
                    'Loan token',
                    'Collateral',
                    'Supply APY · 24h',
                    'Borrow APY · 24h',
                    'Total supplied (raw units)',
                    'Total borrowed (raw units)',
                    'Liquidity (raw units)',
                    'LLTV',
                  ].map((heading) => (
                    <th key={heading} style={{ ...cellStyle, fontWeight: 600 }}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {markets.map((market) => {
                  const stateAvailable =
                    market.dataStatus?.state ?? Boolean(market.state);

                  const apyAvailable =
                    market.dataStatus?.apy ?? Boolean(market.apyAverages);

                  const liquidityAvailable =
                    market.dataStatus?.liquidity ?? Boolean(market.liquidity);

                  return (
                    <tr key={`${market.chain_id}:${market.market_id}`}>
                      <td style={cellStyle}>
                        <div style={{ fontWeight: 600 }}>
                          {shortAddress(market.market_id)}
                        </div>
                        <div style={mutedStyle}>Chain {market.chain_id}</div>
                      </td>

                      <td style={cellStyle} title={market.loan_token}>
                        {shortAddress(market.loan_token)}
                      </td>

                      <td style={cellStyle} title={market.collateral_token}>
                        {shortAddress(market.collateral_token)}
                      </td>

                      <td style={cellStyle}>
                        <RateCell
                          value={
                            apyAvailable
                              ? market.apyAverages?.supply_apy_averages?.['24h']
                              : undefined
                          }
                        />
                        <div style={mutedStyle}>
                          7d {formatApy(
                            apyAvailable
                              ? market.apyAverages?.supply_apy_averages?.['7d']
                              : undefined,
                          )}
                        </div>
                        {!apyAvailable && <DataStatus available={false} />}
                      </td>

                      <td style={cellStyle}>
                        <RateCell
                          value={
                            apyAvailable
                              ? market.apyAverages?.borrow_apy_averages?.['24h']
                              : undefined
                          }
                        />
                        <div style={mutedStyle}>
                          7d {formatApy(
                            apyAvailable
                              ? market.apyAverages?.borrow_apy_averages?.['7d']
                              : undefined,
                          )}
                        </div>
                        {!apyAvailable && <DataStatus available={false} />}
                      </td>

                      <td style={cellStyle}>
                        {stateAvailable
                          ? formatRawAmount(market.state?.total_supply_assets)
                          : 'Unavailable'}
                        {!stateAvailable && <DataStatus available={false} />}
                      </td>

                      <td style={cellStyle}>
                        {stateAvailable
                          ? formatRawAmount(market.state?.total_borrow_assets)
                          : 'Unavailable'}
                        {!stateAvailable && <DataStatus available={false} />}
                      </td>

                      <td style={cellStyle}>
                        {liquidityAvailable
                          ? formatRawAmount(market.liquidity?.market_liquidity)
                          : 'Unavailable'}
                        {!liquidityAvailable && <DataStatus available={false} />}
                      </td>

                      <td style={cellStyle}>{formatLltv(market.lltv_wad)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ ...mutedStyle, marginTop: 14, lineHeight: 1.6 }}>
            {dataNote}
            <br />
            APY figures are trailing native averages, not instantaneous quotes, and exclude rewards.
            Amounts are raw token units, not human-readable token quantities or USD values.
            Token addresses identify assets until decimals and symbols are resolved.
            {asOf && <> · Retrieved {new Date(asOf).toLocaleTimeString()}</>}
          </div>
        </>
      )}
    </section>
  );
}
