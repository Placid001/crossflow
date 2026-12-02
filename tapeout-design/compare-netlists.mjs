import { keccak256 } from "viem";

const rpc = "https://rpc.xlayer.tech";
const processor = "0xdc76f123838b5398A173D215a2c8338Ad189C9a8";

const selector = "0x3fc4be56";
const id = "2".padStart(64, "0");

const response = await fetch(rpc, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    jsonrpc: "2.0",
    method: "eth_call",
    params: [{ to: processor, data: selector + id }, "latest"],
    id: 12
  })
});

const result = await response.json();

if (result.error) throw new Error(JSON.stringify(result.error));

const hex = result.result;
const length = Number(BigInt("0x" + hex.slice(66, 130)));const netlist = "0x" + hex.slice(130, 130 + length * 2);

const fs = await import("node:fs");
const local = "0x" + fs.readFileSync("./tapeout-design/borrow-comparator.netlist").toString("hex");

console.log("On-chain netlist bytes:", length);
console.log("Local netlist bytes:", (local.length - 2) / 2);
console.log("On-chain hash:", keccak256(netlist));
console.log("Local hash:", keccak256(local));
console.log("Exact match:", netlist === local);
