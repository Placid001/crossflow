function buildComparator(width = 64) {
  const gates = [];
  let nextWire = 2 * width;

  function nand(a, b) {
    const out = nextWire++;
    gates.push({ a, b, out });
    return out;
  }

  let less = null;

  for (let i = 0; i < width; i++) {
    const a = i;
    const b = width + i;

    const notA = nand(a, a);

    if (i === 0) {
      const n = nand(notA, b);
      less = nand(n, n);
      continue;
    }

    const p = nand(a, b);
    const q = nand(a, p);
    const r = nand(b, p);
    const xor = nand(q, r);
    const equal = nand(xor, xor);

    const nLessBit = nand(notA, b);
    const nEqualPrevious = nand(equal, less);
    less = nand(nLessBit, nEqualPrevious);
  }

  const output = nand(less, less);

  return { gates, output, inputBits: width * 2 };
}

function evaluate(circuit, capacity, requested) {
  const wires = new Map();

  for (let i = 0; i < 64; i++) {
    wires.set(i, Number((capacity >> BigInt(i)) & 1n));
    wires.set(64 + i, Number((requested >> BigInt(i)) & 1n));
  }

  for (const gate of circuit.gates) {
    wires.set(gate.out, 1 - (wires.get(gate.a) & wires.get(gate.b)));
  }

  return wires.get(circuit.output);
}

const circuit = buildComparator();

const tests = [
  [1000000n, 500000n, 1],
  [1000000n, 1000000n, 1],
  [1000000n, 1000001n, 0],
  [0n, 1n, 0],
  [100000000n, 90000000n, 1],
];

let passed = 0;

for (const [capacity, requested, expected] of tests) {
  const actual = evaluate(circuit, capacity, requested);
  const ok = actual === expected;
  if (ok) passed++;

  console.log(
    `Capacity ${capacity} | Request ${requested} | ${ok ? "PASS" : "FAIL"}`
  );
}

console.log("\nNAND gates:", circuit.gates.length);
console.log("Input bits:", circuit.inputBits);
console.log("Output bits: 1");
console.log(`Tests passed: ${passed}/${tests.length}`);

const { randomBytes } = await import("node:crypto");

let randomPassed = 0;
const randomTotal = 10000;

for (let i = 0; i < randomTotal; i++) {
  const capacity = BigInt("0x" + randomBytes(8).toString("hex"));
  const requested = BigInt("0x" + randomBytes(8).toString("hex"));

  const expected = capacity >= requested ? 1 : 0;
  const actual = evaluate(circuit, capacity, requested);

  if (actual === expected) randomPassed++;
  else {
    console.log("FAILED:", capacity.toString(), requested.toString());
    break;
  }
}

console.log(`Random tests: ${randomPassed}/${randomTotal} passed`);
