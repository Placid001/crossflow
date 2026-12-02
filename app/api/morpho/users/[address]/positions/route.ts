import { NextResponse } from 'next/server';
import { isAddress } from 'viem';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ address: string }> }
) {
  const { address } = await context.params;
  const { searchParams } = new URL(request.url);

  if (!isAddress(address)) {
    return NextResponse.json(
      { error: 'Invalid wallet address.' },
      { status: 400 }
    );
  }

  const limit = Math.min(
    Math.max(Number(searchParams.get('limit') ?? 100), 1),
    100
  );
  const cursor = searchParams.get('cursor');
  const chainIds = searchParams.get('chainIds');

  try {
    const url = new URL(
      `https://api.morpho.org/v0/blue/users/${address}/positions`
    );

    url.searchParams.set('limit', String(limit));
    url.searchParams.set('active_only', 'true');

    if (cursor) url.searchParams.set('cursor', cursor);
    if (chainIds) url.searchParams.set('chain_ids', chainIds);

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
      address,
      positionCount: result.data?.length ?? 0,
      positions: result.data ?? [],
      nextCursor: result.cursor ?? null,
      asOf: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Morpho positions API error:', error);
    return NextResponse.json(
      { error: 'Unable to retrieve Morpho positions.' },
      { status: 503 }
    );
  }
}