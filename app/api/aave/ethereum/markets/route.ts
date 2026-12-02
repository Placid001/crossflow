import { NextResponse } from 'next/server';
import { getAaveMarkets } from '../../../../../lib/aave/markets';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getAaveMarkets('ethereum');
    return NextResponse.json(data);
  } catch (error) {
    console.error('Aave Ethereum markets API error:', error);

    return NextResponse.json(
      { error: 'Unable to retrieve Aave Ethereum market data.' },
      { status: 503 }
    );
  }
}
