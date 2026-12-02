
import { NextResponse } from 'next/server';
import { createPublicClient, http, parseAbi } from 'viem';
import { xLayer } from '../../../lib/blockchain/xlayer';
export const dynamic = 'force-dynamic';

const PROCESSOR = '0xdc76f123838b5398A173D215a2c8338Ad189C9a8' as const;
const CIRCUIT_ID = BigInt(1);
const TEST_INPUT = '0xc40f' as const;

const abi = parseAbi([
  'function circuitInfo(uint256 id) view returns (uint32 nIn, uint32 nOut, uint32 nState, uint32 gateCount)',
  'function eval(uint256 id, bytes inputs) view returns (bytes outputs)',
]);

const client = createPublicClient({
  chain: xLayer,
  transport: http('https://rpc.xlayer.tech'),
});

export async function GET() {
  try {
    const [info, output] = await Promise.all([
      client.readContract({
        address: PROCESSOR,
        abi,
        functionName: 'circuitInfo',
        args: [CIRCUIT_ID],
      }),
      client.readContract({
        address: PROCESSOR,
        abi,
        functionName: 'eval',
        args: [CIRCUIT_ID, TEST_INPUT],
      }),
    ]);

    const allowed = output === '0x01';

    return NextResponse.json({
      success: true,
      network: 'X Layer',
      chainId: 196,
      processor: PROCESSOR,
      circuitId: Number(CIRCUIT_ID),
      metadata: {
        inputs: Number(info[0]),
        outputs: Number(info[1]),
        stateBits: Number(info[2]),
        gates: Number(info[3]),
      },
      test: {
        input: TEST_INPUT,
        output,
        result: allowed ? 'ALLOW' : 'DENY',
        description: 'Controlled demonstration input; not a borrower approval.',
      },
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('TapeOut read failed:', error);

    return NextResponse.json(
      { success: false, error: 'Unable to read the TapeOut circuit.' },
      { status: 502 },
    );
  }
}
