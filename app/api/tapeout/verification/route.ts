import { NextResponse } from 'next/server';
import { createPublicClient, http, parseAbi } from 'viem';
import { xLayer } from '../../../../lib/blockchain/xlayer';

export const dynamic = 'force-dynamic';

const PROCESSOR = '0xdc76f123838b5398A173D215a2c8338Ad189C9a8' as const;
const TRANSISTOR = '0x05264cf3862266165401d3961935D0D230bC8fd6' as const;

const CIRCUIT_2_REGISTRATION_TX =
  '0x60446adb166477279f062165c92e0940a265dbcacfbdd682b700109ef00bccdc';

const TRANSFER_SINGLE_TOPIC =
  '0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62';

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
    remaining >>= BigInt(8);
  }

  return hex;
}

async function readMetadata(circuitId: bigint) {
  const info = await client.readContract({
    address: PROCESSOR,
    abi,
    functionName: 'circuitInfo',
    args: [circuitId],
  });

  return {
    inputs: Number(info[0]),
    outputs: Number(info[1]),
    stateBits: Number(info[2]),
    gates: Number(info[3]),
  };
}

async function evaluate(circuitId: bigint, inputs: `0x${string}`) {
  return client.readContract({
    address: PROCESSOR,
    abi,
    functionName: 'eval',
    args: [circuitId, inputs],
  });
}

async function readRegistrationEvidence() {
  const receipt = await client.getTransactionReceipt({
    hash: CIRCUIT_2_REGISTRATION_TX as `0x${string}`,
  });

  const mintLog = receipt.logs.find((log) =>
    log.address.toLowerCase() === TRANSISTOR.toLowerCase() &&
    log.topics[0]?.toLowerCase() === TRANSFER_SINGLE_TOPIC
  );

  let mintedTokenId: string | null = null;
  let mintedAmount: string | null = null;

  if (mintLog && mintLog.topics[3]) {
    mintedTokenId = BigInt(mintLog.topics[3]).toString();

    if (mintLog.data.length >= 130) {
      mintedAmount = BigInt(
        `0x${mintLog.data.slice(66, 130)}`
      ).toString();
    }
  }

  const successful = receipt.status === 'success';

  return {
    transactionHash: CIRCUIT_2_REGISTRATION_TX,
    transactionFound: true,
    status: successful ? 'SUCCESS' : 'FAILED',
    receiptStatus: receipt.status,
    blockNumber: receipt.blockNumber.toString(),
    gasUsed: receipt.gasUsed.toString(),
    destination: receipt.to,
    destinationMatchesProcessor:
      receipt.to?.toLowerCase() === PROCESSOR.toLowerCase(),
    transistorContract: TRANSISTOR,
    mintEventFound: Boolean(mintLog),
    mintedTokenId,
    mintedAmount,
    expectedMintedAmount: '571',
    expectedTokenId: '0',
    mintMatchesExpected:
      mintedTokenId === '0' && mintedAmount === '571',
    confirmed:
      successful &&
      receipt.to?.toLowerCase() === PROCESSOR.toLowerCase() &&
      Boolean(mintLog) &&
      mintedTokenId === '0' &&
      mintedAmount === '571',
    explorerUrl:
      `https://www.oklink.com/xlayer/tx/${CIRCUIT_2_REGISTRATION_TX}`,
  };
}

export async function GET() {
  try {
    const [
      circuit1Metadata,
      circuit2Metadata,
      circuit1Output,
      registrationEvidence,
    ] = await Promise.all([
      readMetadata(BigInt(1)),
      readMetadata(BigInt(2)),
      evaluate(BigInt(1), '0xc40f'),
      readRegistrationEvidence(),
    ]);

    const circuit1Expected = {
      inputs: 12,
      outputs: 1,
      stateBits: 0,
      gates: 44,
    };

    const circuit2Expected = {
      inputs: 128,
      outputs: 1,
      stateBits: 0,
      gates: 571,
    };

    const circuit1MetadataMatches =
      JSON.stringify(circuit1Metadata) === JSON.stringify(circuit1Expected);

    const circuit2MetadataMatches =
      JSON.stringify(circuit2Metadata) === JSON.stringify(circuit2Expected);

    const testCases = [
      { capacity: BigInt(1000000), requested: BigInt(500000), expected: '0x01' },
      { capacity: BigInt(1000000), requested: BigInt(1000000), expected: '0x01' },
      { capacity: BigInt(1000000), requested: BigInt(1000100), expected: '0x00' },
      { capacity: BigInt(0), requested: BigInt(0), expected: '0x01' },
    ] as const;

    const circuit2Tests = await Promise.all(
      testCases.map(async (test) => {
        const inputs =
          `0x${encodeUint64LE(test.capacity)}${encodeUint64LE(test.requested)}` as `0x${string}`;

        const output = await evaluate(BigInt(2), inputs);

        return {
          capacityCents: test.capacity.toString(),
          requestedCents: test.requested.toString(),
          expectedOutput: test.expected,
          actualOutput: output,
          passed: output === test.expected,
        };
      }),
    );

    return NextResponse.json({
      success: true,
      network: 'X Layer',
      chainId: 196,
      processor: PROCESSOR,
      transistorContract: TRANSISTOR,
      checkedAt: new Date().toISOString(),

      circuits: [
        {
          circuitId: 1,
          name: 'Policy demonstration',
          metadata: circuit1Metadata,
          expectedMetadata: circuit1Expected,
          metadataMatches: circuit1MetadataMatches,
          evaluation: {
            input: '0xc40f',
            output: circuit1Output,
            validOutput:
              circuit1Output === '0x00' || circuit1Output === '0x01',
          },
          registrationTransaction: null,
          registrationEvidence:
            'Registration transaction hash has not yet been independently retrieved.',
        },
        {
          circuitId: 2,
          name: 'Borrow capacity comparator',
          metadata: circuit2Metadata,
          expectedMetadata: circuit2Expected,
          metadataMatches: circuit2MetadataMatches,
          tests: circuit2Tests,
          testsPassed: circuit2Tests.filter((test) => test.passed).length,
          testsTotal: circuit2Tests.length,
          registrationTransaction: CIRCUIT_2_REGISTRATION_TX,
          registration: registrationEvidence,
        },
      ],

      verificationScope: {
        metadataRead: 'Live on-chain contract reads',
        evaluation: 'Live contract calls using eth_call',
        registration: 'Transaction receipt and ERC-1155 mint event read directly from X Layer',
        formalVerification: false,
        warning:
          'Successful metadata checks and test evaluations do not constitute formal verification or authorize lending transactions.',
      },
    });
  } catch (error) {
    console.error('TapeOut verification report failed:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Unable to retrieve the complete TapeOut verification report.',
      },
      { status: 502 },
    );
  }
}
