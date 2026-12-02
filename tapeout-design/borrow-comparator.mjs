const MAX = (1n << 64n) - 1n;

function borrowDecision(capacity, requested) {
  const a = BigInt(capacity);
  const b = BigInt(requested);

  if (a < 0n || b < 0n || a > MAX || b > MAX) {
    throw new Error("Amounts must be unsigned 64-bit integers.");
  }

  return a >= b ? 1 : 0;
}

const tests = [
  ["1000000", "500000", 1],
  ["1000000", "1000000", 1],
  ["1000000", "1000001", 0],
  ["0", "1", 0],
  ["100000000", "90000000", 1],
];

for (const [capacity, requested, expected] of tests) {
  const actual = borrowDecision(capacity, requested);
  console.log(
    `Capacity: ${capacity} | Request: ${requested} | ${actual === expected ? "PASS" : "FAIL"}`
  );
}

console.log("\nMaximum 64-bit value:", MAX.toString());
