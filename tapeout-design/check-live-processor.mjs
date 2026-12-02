const rpc = "https://rpc.xlayer.tech";
const cpu = "0xdc76f123838b5398A173D215a2c8338Ad189C9a8";

const word = n => BigInt(n).toString(16).padStart(64, "0");

async function call(data) {
  const r = await fetch(rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_call",
      params: [{ to: cpu, data }, "latest"],
      id: 1
    })
  });
  const j = await r.json();
  if (j.error) throw new Error(JSON.stringify(j.error));
  return j.result.slice(2);
}

function decodeBytes(raw) {
  const offset = Number(BigInt("0x" + raw.slice(0, 64)));
  const length = Number(BigInt("0x" + raw.slice(offset * 2, offset * 2 + 64)));
  return "0x" + raw.slice(offset * 2 + 64, offset * 2 + 64 + length * 2);
}

const nextId = BigInt("0x" + await call("0x61b8ce8c"));
const info = await call("0x084d60f1" + word(1));
const metadata = [0, 1, 2, 3].map(i =>
  BigInt("0x" + info.slice(i * 64, (i + 1) * 64)).toString()
);

const netlist = decodeBytes(await call("0x3fc4be56" + word(1)));

const evalData =
  "0x934d06ea" +
  word(1) +
  word(64) +
  word(2) +
  "c40f".padEnd(64, "0");

const output = decodeBytes(await call(evalData));

console.log("Latest circuit ID:", nextId.toString());
console.log("Circuit #1 metadata [inputs, outputs, state, gates]:", metadata);
console.log("Circuit #1 netlist bytes:", (netlist.length - 2) / 2);
console.log("Circuit #1 test output:", output);
