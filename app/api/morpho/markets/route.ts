import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const SUPPORTED_CHAINS = new Set([
  1, 10, 56, 137, 196, 8453, 42161, 43114, 534352,
  5042, 999, 747474, 143, 4663, 130, 988, 4217, 480,
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const chainId = Number(searchParams.get('chainId'));
  const limit = Math.min(
    Math.max(Number(searchParams.get('limit') ?? 100), 1),
    1000
  );
  const cursor = searchParams.get('cursor');

  if (!Number.isInteger(chainId) || !SUPPORTED_CHAINS.has(chainId)) {
    return NextResponse.json(
      { error: 'Unsupported Morpho network.' },
      { status: 400 }
    );
  }

  try {
    const url = new URL('https://api.morpho.org/v0/blue/markets');
    url.searchParams.set('chain_id', String(chainId));
    url.searchParams.set('listed', 'true');
    url.searchParams.set('limit', String(limit));

    if (cursor) url.searchParams.set('cursor', cursor);

    const response = await fetch(url, {
      cache: 'no-store',
      headers: { accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Morpho API returned HTTP ${response.status}`);
    }

    const result = await response.json();

    return NextResponse.json({
      success: true,
      protocol: 'Morpho Blue',
      chainId,
      marketCount: result.data?.length ?? 0,
      markets: result.data ?? [],
      nextCursor: result.cursor ?? null,
      asOf: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Morpho markets API error:', error);
    return NextResponse.json(
      { error: 'Unable to retrieve Morpho market data.' },
      { status: 503 }
    );
  }
}