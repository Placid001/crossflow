function buildComparator(width = 64) {
  const gates = [];
  let nextWire = 2 + 2 * width;

  function nand(a, b) {
    const out = nextWire++;
    gates.push({ a, b, out });
    return out;
  }

  let less = null;

  for (let i = 0; i < width; i++) {
    const a = 2 + i;
    const b = 2 + width + i;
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
  return { gates, output, inputBits: width * 2, nextWire };
}

function encodeNetlist(gates) {
  const bytes = [];

  for (const gate of gates) {
    for (const value of [gate.a, gate.b]) {
      if (!Number.isInteger(value) || value < 0 || value > 0xffffff) {
        throw new Error(`Invalid wire index: ${value}`);
      }
    }

    bytes.push(
      0x00,
      (gate.a >>> 16) & 255,
      (gate.a >>> 8) & 255,
      gate.a & 255,
      (gate.b >>> 16) & 255,
      (gate.b >>> 8) & 255,
      gate.b & 255
    );
  }

  return Buffer.from(bytes);
}

const circuit = buildComparator();
const netlist = encodeNetlist(circuit.gates);

console.log("NAND gates:", circuit.gates.length);
console.log("Input wires: 2–129");
console.log("First gate output wire: 130");
console.log("Final output wire:", circuit.output);
console.log("Netlist bytes:", netlist.length);
console.log("Expected bytes:", 571 * 7);
console.log("Netlist encoding:", netlist.length === 3997 ? "PASS" : "FAIL");

if (netlist.length !== 3997) {
  throw new Error("Unexpected netlist size");
}

if (circuit.output !== circuit.nextWire - 1) {
  throw new Error("Output wire is not the final produced wire");
}

await import("node:fs").then(fs =>
  fs.writeFileSync("./tapeout-design/borrow-comparator.netlist", netlist)
);

console.log("Local netlist file created.");
