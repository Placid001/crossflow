
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const apiKey = process.env.COINGECKO_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Price API key is not configured.' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=okb,ethereum,binancecoin,polygon-ecosystem-token&vs_currencies=usd',
      {
        headers: {
          'x-cg-demo-api-key': apiKey,
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Unable to retrieve market prices.' },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      OKB: data.okb?.usd ?? null,
      ETH: data.ethereum?.usd ?? null,
      BNB: data.binancecoin?.usd ?? null,
      POL: data['polygon-ecosystem-token']?.usd ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: 'Market price service is temporarily unavailable.' },
      { status: 503 }
    );
  }
}
