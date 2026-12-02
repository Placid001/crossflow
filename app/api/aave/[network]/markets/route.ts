import { NextResponse } from 'next/server';
import { getAaveMarkets } from '../../../../../lib/aave/markets';
import { AAVE_DEPLOYMENTS, type AaveNetwork } from '../../../../../lib/aave/deployments';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ network: string }> }
) {
  const { network } = await params;

  if (!Object.prototype.hasOwnProperty.call(AAVE_DEPLOYMENTS, network)) {
    return NextResponse.json({ error: 'Unsupported Aave network.' }, { status: 404 });
  }

  try {
    return NextResponse.json(await getAaveMarkets(network as AaveNetwork));
  } catch (error) {
    console.error(`Aave ${network} markets API error:`, error);
    return NextResponse.json({ error: `Unable to retrieve Aave ${network} market data.` }, { status: 503 });
  }
}