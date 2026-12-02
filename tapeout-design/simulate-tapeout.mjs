import { encodeFunctionData, parseAbi } from "viem";
import { readFileSync } from "node:fs";

const rpc = "https://rpc.xlayer.tech";
const cpu = "0xdc76f123838b5398A173D215a2c8338Ad189C9a8";
const wallet = "0xD0F59FD4d91296CB967ad4EC7B920C44252fF949";

async function rpcCall(method, params) {
  const r = await fetch(rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method, params, id: 1 })
  });
  const j = await r.json();
  if (j.error) throw new Error(JSON.stringify(j.error));
  return j.result;
}

const bytes = readFileSync("./tapeout-design/borrow-comparator.netlist");
const netlist = "0x" + bytes.toString("hex");

const data = encodeFunctionData({
  abi: parseAbi(["function tapeout(bytes nl, uint32 nIn, uint32 nOut) payable"]),
  functionName: "tapeout",
  args: [netlist, 128, 1]
});

const fee = 1300000000000000n;
const tx = { from: wallet, to: cpu, data, value: "0x" + fee.toString(16) };

const [gas, gasPriceHex, balanceHex] = await Promise.all([
  rpcCall("eth_estimateGas", [tx]),
  rpcCall("eth_gasPrice", []),
  rpcCall("eth_getBalance", [wallet, "latest"])
]);

const gasPrice = BigInt(gasPriceHex);
const balance = BigInt(balanceHex);
const tapeoutGasCost = BigInt(gas) * gasPrice;
const mintGasCost = 92963n * gasPrice;
const mintPayment = 6370000000000000n;
const totalRequired = mintPayment + fee + mintGasCost + tapeoutGasCost;

console.log("Tapeout gas estimate:", gas);
console.log("Current gas price (wei):", gasPrice.toString());
console.log("Estimated mint gas cost (OKB):", Number(mintGasCost) / 1e18);
console.log("Estimated tapeout gas cost (OKB):", Number(tapeoutGasCost) / 1e18);
console.log("Mint + tapeout fees (OKB):", Number(mintPayment + fee) / 1e18);
console.log("Estimated total required (OKB):", Number(totalRequired) / 1e18);
console.log("Wallet balance (OKB):", Number(balance) / 1e18);
console.log("Enough for both transactions:", balance >= totalRequired);
console.log("Transactions sent: NO");
