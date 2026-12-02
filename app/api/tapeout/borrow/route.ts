import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http, parseAbi } from 'viem';
import { xLayer } from '../../../../lib/blockchain/xlayer';

export const dynamic = 'force-dynamic';

const PROCESSOR = '0xdc76f123838b5398A173D215a2c8338Ad189C9a8' as const;
const CIRCUIT_ID = BigInt(2);
const MAX_UINT64 = BigInt('18446744073709551615');

const abi = parseAbi([
  'function circuitInfo(uint256 id) view returns (uint32 nIn, uint32 nOut, uint32 nState, uint32 gateCount)',
  'function eval(uint256 id, bytes inputs) view returns (bytes outputs)',
]);

const client = createPublicClient({
  chain: xLayer,
  transport: http('https://rpc.xlayer.tech'),
});

function encodeUint64LE(value: bigint): string {
  let remaining = value;
  let hex = '';

  for (let i = 0; i < 8; i++) {
    hex += Number(remaining & BigInt(255)).toString(16).padStart(2, '0');
    remaining = remaining >> BigInt(8);
  }

  return hex;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { capacityCents, requestedCents } = body;

    if (
      typeof capacityCents !== 'string' ||
      typeof requestedCents !== 'string' ||
      !/^\d+$/.test(capacityCents) ||
      !/^\d+$/.test(requestedCents)
    ) {
      return NextResponse.json(
        { success: false, error: 'Amounts must be non-negative integer strings in cents.' },
        { status: 400 },
      );
    }

    const capacity = BigInt(capacityCents);
    const requested = BigInt(requestedCents);

    if (
      capacity > MAX_UINT64 ||
      requested > MAX_UINT64
    ) {
      return NextResponse.json(
        { success: false, error: 'Amount exceeds the circuit uint64 limit.' },
        { status: 400 },
      );
    }

    const info = await client.readContract({
      address: PROCESSOR,
      abi,
      functionName: 'circuitInfo',
      args: [CIRCUIT_ID],
    });

    if (
      info[0] !== 128 ||
      info[1] !== 1 ||
      info[2] !== 0 ||
      info[3] !== 571
    ) {
      return NextResponse.json(
        { success: false, error: 'Circuit #2 metadata does not match the expected configuration.' },
        { status: 503 },
      );
    }

    const inputs = `0x${encodeUint64LE(capacity)}${encodeUint64LE(requested)}` as `0x${string}`;

    const output = await client.readContract({
      address: PROCESSOR,
      abi,
      functionName: 'eval',
      args: [CIRCUIT_ID, inputs],
    });

    if (output !== '0x01' && output !== '0x00') {
      return NextResponse.json(
        { success: false, error: 'Circuit returned an invalid output.' },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      network: 'X Layer',
      chainId: 196,
      processor: PROCESSOR,
      circuitId: Number(CIRCUIT_ID),
      capacityCents,
      requestedCents,
      output,
      decision: output === '0x01' ? 'ALLOW' : 'DENY',
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Borrow eligibility evaluation failed:', error);

    return NextResponse.json(
      { success: false, error: 'Unable to evaluate borrowing eligibility on X Layer.' },
      { status: 502 },
    );
  }
}

