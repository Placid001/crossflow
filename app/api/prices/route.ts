import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const emptyPrices = {
  OKB: null,
  ETH: null,
  BNB: null,
  POL: null,
};

export async function GET() {
  const url =
    'https://api.coingecko.com/api/v3/simple/price?ids=okb,ethereum,binancecoin,polygon-ecosystem-token&vs_currencies=usd';

  try {
    const response = await fetch(url, {
      headers: { accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(7000),
    });

    if (!response.ok) {
      console.warn('Price provider returned:', response.status);
      return NextResponse.json(emptyPrices);
    }

    const data = await response.json();

    return NextResponse.json({
      OKB: typeof data.okb?.usd === 'number' ? data.okb.usd : null,
      ETH: typeof data.ethereum?.usd === 'number' ? data.ethereum.usd : null,
      BNB: typeof data.binancecoin?.usd === 'number' ? data.binancecoin.usd : null,
      POL: typeof data['polygon-ecosystem-token']?.usd === 'number'
        ? data['polygon-ecosystem-token'].usd
        : null,
    });
  } catch (error) {
    console.warn('Token prices temporarily unavailable:', error);
    return NextResponse.json(emptyPrices);
  }
}
