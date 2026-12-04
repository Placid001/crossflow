import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const MORPHO_API = 'https://api.morpho.org';
const SUPPORTED_CHAINS = new Set([
  1, 10, 56, 137, 196, 8453, 42161, 43114, 534352, 5042,
  999, 747474, 143, 4663, 130, 988, 4217, 480,
]);

type ApiEnvelope = {
  data?: Record<string, unknown> | Record<string, unknown>[];
  cursor?: string | null;
};

type MarketConfig = {
  chain_id: number;
  market_id: string;
  loan_token: string;
  collateral_token: string;
  oracle_address: string;
  irm_address: string;
  lltv_wad: string;
  creation_block_number?: string;
  creation_timestamp?: number;
};

async function getJson(url: string): Promise<ApiEnvelope> {
  const response = await fetch(url, {
    headers: { accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(`Morpho API returned HTTP ${response.status}`);
  }

  return response.json() as Promise<ApiEnvelope>;
}

async function getMarketDetails(chainId: number, market: MarketConfig) {
  const selector = `${chainId}:${market.market_id}`;
  const base = `${MORPHO_API}/v0/blue/markets/${selector}`;

  const [stateResult, apyResult, liquidityResult] = await Promise.allSettled([
    getJson(`${base}/state`),
    getJson(`${base}/apy-averages`),
    getJson(`${base}/liquidity`),
  ]);

  const readData = (result: PromiseSettledResult<ApiEnvelope>) => {
    if (result.status !== 'fulfilled') return null;
    const value = result.value.data;
    return value && !Array.isArray(value) ? value : null;
  };

  return {
    ...market,
    state: readData(stateResult),
    apyAverages: readData(apyResult),
    liquidity: readData(liquidityResult),
    dataStatus: {
      state: stateResult.status === 'fulfilled',
      apy: apyResult.status === 'fulfilled',
      liquidity: liquidityResult.status === 'fulfilled',
    },
  };
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const chainId = Number(params.get('chainId'));
  const requestedLimit = Number(params.get('limit') ?? '12');
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(12, Math.max(1, Math.floor(requestedLimit)))
    : 12;
  const cursor = params.get('cursor');

  if (!Number.isInteger(chainId) || !SUPPORTED_CHAINS.has(chainId)) {
    return NextResponse.json(
      { success: false, error: 'Unsupported or invalid chainId.' },
      { status: 400 },
    );
  }

  try {
    const url = new URL(`${MORPHO_API}/v0/blue/markets`);
    url.searchParams.set('chain_id', String(chainId));
    url.searchParams.set('listed', 'true');
    url.searchParams.set('limit', String(limit));
    if (cursor) url.searchParams.set('cursor', cursor);

    const result = await getJson(url.toString());
    const rawMarkets = Array.isArray(result.data) ? result.data : [];

   const validMarkets = rawMarkets.filter(
  (item): item is MarketConfig =>
    typeof item === 'object' &&
    item !== null &&
    typeof (item as MarketConfig).market_id === 'string' &&
    (item as MarketConfig).market_id.length > 0,
);

const markets: Awaited<ReturnType<typeof getMarketDetails>>[] = [];

for (let i = 0; i < validMarkets.length; i += 3) {
  const batch = validMarkets.slice(i, i + 3);

  const results = await Promise.all(
    batch.map((market) => getMarketDetails(chainId, market)),
  );

  markets.push(...results);
}    return NextResponse.json({
      success: true,
      protocol: 'Morpho Blue',
      chainId,
      marketCount: markets.length,
      markets,
      nextCursor: result.cursor ?? null,
      asOf: new Date().toISOString(),
      dataNote: 'APY values are trailing native averages and exclude rewards. Asset and liquidity amounts are raw token units because token decimals and USD prices are not assumed.',
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        protocol: 'Morpho Blue',
        chainId,
        error: error instanceof Error
          ? error.message
          : 'Unable to retrieve Morpho markets.',
      },
      { status: 503 },
    );
  }
}