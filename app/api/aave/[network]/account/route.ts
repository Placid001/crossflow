import { NextResponse } from 'next/server';
import { isAddress } from 'viem';
import { getAaveAccount } from '../../../../../lib/aave/account';
import { AAVE_DEPLOYMENTS, type AaveNetwork } from '../../../../../lib/aave/deployments';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ network: string }> }
) {
  const { network } = await params;
  const address = new URL(request.url).searchParams.get('address');

  if (!Object.prototype.hasOwnProperty.call(AAVE_DEPLOYMENTS, network)) {
    return NextResponse.json({ error: 'Unsupported Aave network.' }, { status: 404 });
  }

  if (!address || !isAddress(address)) {
    return NextResponse.json({ error: 'A valid wallet address is required.' }, { status: 400 });
  }

  try {
    return NextResponse.json(await getAaveAccount(network as AaveNetwork, address));
  } catch (error) {
    console.error(`Aave ${network} account API error:`, error);
    return NextResponse.json({ error: `Unable to retrieve Aave ${network} account data.` }, { status: 503 });
  }
}