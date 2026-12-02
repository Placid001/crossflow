const rpc = "https://rpc.xlayer.tech";
const cpu = "0xdc76f123838b5398A173D215a2c8338Ad189C9a8";
const word = n => BigInt(n).toString(16).padStart(64, "0");

function toLE64(value) {
  let n = BigInt(value);
  let hex = "";
  for (let i = 0; i < 8; i++) {
    hex += Number(n & 255n).toString(16).padStart(2, "0");
    n >>= 8n;
  }
  return hex;
}

function decodeBytes(hex) {
  const raw = hex.slice(2);
  const offset = Number(BigInt("0x" + raw.slice(0, 64)));
  const length = Number(BigInt("0x" + raw.slice(offset * 2, offset * 2 + 64)));
  return "0x" + raw.slice(offset * 2 + 64, offset * 2 + 64 + length * 2);
}

async function evaluate(capacity, requested) {
  const input = toLE64(capacity) + toLE64(requested);
  const data = "0x934d06ea" + word(2) + word(64) + word(16) + input.padEnd(64, "0");

  const response = await fetch(rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_call",
      params: [{ to: cpu, data }, "latest"],
      id: 1
    })
  });

  const result = await response.json();
  if (result.error) throw new Error(JSON.stringify(result.error));
  if (!result.result) throw new Error("No result returned");

  const output = decodeBytes(result.result);
  const actual = Number(BigInt(output));
  const expected = BigInt(capacity) >= BigInt(requested) ? 1 : 0;

  console.log(
    `${actual === expected ? "PASS" : "FAIL"} | Capacity: ${capacity} | Request: ${requested} | Actual: ${actual} | Expected: ${expected}`
  );
  return actual === expected;
}

const tests = [
  [1000000n, 500000n],
  [1000000n, 1000000n],
  [1000000n, 1000100n],
  [0n, 0n],
  [0n, 1n]
];

let passed = 0;
for (const [capacity, requested] of tests) {
  if (await evaluate(capacity, requested)) passed++;
}

console.log(`\nLIVE TEST RESULT: ${passed}/${tests.length} passed`);
