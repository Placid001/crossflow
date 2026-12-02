import { NextResponse } from 'next/server';
import { getAaveMarkets } from '../../../../../lib/aave/markets';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getAaveMarkets('arbitrum');
    return NextResponse.json(data);
  } catch (error) {
    console.error('Aave Arbitrum markets API error:', error);

    return NextResponse.json(
      { error: 'Unable to retrieve Aave Arbitrum market data.' },
      { status: 503 }
    );
  }
}

