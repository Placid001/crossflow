import { NextRequest, NextResponse } from 'next/server';
import { isAddress } from 'viem';
import { getAaveAccount } from '../../../../../lib/aave/account';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get('address');

  if (!address || !isAddress(address)) {
    return NextResponse.json(
      { error: 'A valid wallet address is required.' },
      { status: 400 }
    );
  }

  try {
    const data = await getAaveAccount(
      'ethereum',
      address as `0x${string}`
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error('Aave Ethereum account API error:', error);

    return NextResponse.json(
      { error: 'Unable to retrieve Aave Ethereum account data.' },
      { status: 503 }
    );
  }
}
