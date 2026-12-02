import fs from "node:fs";

const data = fs.readFileSync("./tapeout-design/borrow-comparator.netlist");

const tests = [
  [1000000n, 500000n, 1],
  [1000000n, 1000000n, 1],
  [1000000n, 1000100n, 0],
  [0n, 0n, 1],
  [0n, 1n, 0]
];

function evaluate(capacity, requested) {
  const wires = [0, 1];

  for (let i = 0; i < 64; i++)
    wires.push(Number((capacity >> BigInt(i)) & 1n));

  for (let i = 0; i < 64; i++)
    wires.push(Number((requested >> BigInt(i)) & 1n));

  for (let i = 0; i < data.length; i += 7) {
    const opcode = data[i];
    if (opcode !== 0) throw new Error("Unexpected opcode: " + opcode);

    const a = data.readUIntBE(i + 1, 3);
    const b = data.readUIntBE(i + 4, 3);

    wires.push(1 - (wires[a] & wires[b]));
  }

  return wires[wires.length - 1];
}

console.log("Netlist bytes:", data.length);
console.log("Parsed gates:", data.length / 7);

for (const [capacity, requested, expected] of tests) {
  const actual = evaluate(capacity, requested);
  console.log(
    `${actual === expected ? "PASS" : "FAIL"} | Capacity: ${capacity} | Request: ${requested} | Actual: ${actual} | Expected: ${expected}`
  );
}
