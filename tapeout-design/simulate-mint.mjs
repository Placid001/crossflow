import { toFunctionSelector } from "viem";

const rpc = "https://rpc.xlayer.tech";
const token = "0x05264cf3862266165401d3961935D0D230bC8fd6";
const wallet = "0xD0F59FD4d91296CB967ad4EC7B920C44252fF949";

const word = n => BigInt(n).toString(16).padStart(64, "0");

async function request(method, params) {
  const r = await fetch(rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method, params, id: 1 })
  });
  const j = await r.json();
  if (j.error) throw new Error(JSON.stringify(j.error));
  return j.result;
}

async function read(signature, args = "") {
  const data = toFunctionSelector(signature) + args;
  return BigInt(await request("eth_call", [{ to: token, data }, "latest"]));
}

const amount = 571n;
const price = await read("mintPrice()");
const fee = await read("protocolFee()");
const payment = amount * price + fee;

const data =
  toFunctionSelector("mint(uint256,uint256)") +
  word(0) +
  word(amount);

const balance = BigInt(await request("eth_getBalance", [wallet, "latest"]));

const tx = {
  from: wallet,
  to: token,
  data,
  value: "0x" + payment.toString(16)
};

const simulation = await request("eth_call", [tx, "latest"]);
const gas = BigInt(await request("eth_estimateGas", [tx]));

console.log("Mint simulation: SUCCESS");
console.log("Simulation return:", simulation);
console.log("NAND quantity:", amount.toString());
console.log("Payment:", payment.toString(), "wei");
console.log("Estimated gas:", gas.toString());
console.log("Wallet OKB balance:", (Number(balance) / 1e18).toFixed(6));
console.log("Estimated mint payment:", (Number(payment) / 1e18).toFixed(6), "OKB");
console.log("Transaction sent: NO");
