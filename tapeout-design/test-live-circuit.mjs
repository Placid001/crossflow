import { encodeFunctionData, decodeFunctionResult, parseAbi } from "viem";

const rpc = "https://rpc.xlayer.tech";
const processor = "0xdc76f123838b5398A173D215a2c8338Ad189C9a8";
const circuitId = 2n;

const abi = parseAbi([
  "function eval(uint256 id, bytes inputs) view returns (bytes)"
]);

function packInputs(capacity, requested) {
  const bytes = new Uint8Array(16);

  for (let i = 0; i < 8; i++) {
    bytes[i] = Number((capacity >> BigInt(i * 8)) & 255n);
    bytes[i + 8] = Number((requested >> BigInt(i * 8)) & 255n);
  }

  return "0x" + Buffer.from(bytes).toString("hex");
}

const tests = [
  { name: "Request below capacity", capacity: 1000000n, requested: 500000n, expected: 1 },
  { name: "Request equals capacity", capacity: 1000000n, requested: 1000000n, expected: 1 },
  { name: "Request above capacity", capacity: 1000000n, requested: 1000100n, expected: 0 },
  { name: "Both amounts zero", capacity: 0n, requested: 0n, expected: 1 },
  { name: "Zero capacity, positive request", capacity: 0n, requested: 1n, expected: 0 }
];

for (const test of tests) {
  const inputs = packInputs(test.capacity, test.requested);

  const data = encodeFunctionData({
    abi,
    functionName: "eval",
    args: [circuitId, inputs]
  });

  const response = await fetch(rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_call",
      params: [{ to: processor, data }, "latest"],
      id: 1
    })
  });

  const result = await response.json();

  if (result.error) {
    console.log(test.name + ": RPC ERROR", result.error);
    continue;
  }

  const [output] = decodeFunctionResult({
    abi,
    functionName: "eval",
    data: result.result
  });
console.log("Raw circuit output:", output);
  const actual = Number(BigInt(output));
  const passed = actual === test.expected;

  console.log(
    `${passed ? "PASS" : "FAIL"} | ${test.name} | Output: ${actual} | Expected: ${test.expected}`
  );
}
