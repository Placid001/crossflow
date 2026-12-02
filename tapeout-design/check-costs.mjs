import { toFunctionSelector } from "viem";

const rpc = "https://rpc.xlayer.tech";
const cpu = "0xdc76f123838b5398A173D215a2c8338Ad189C9a8";
const wallet = "0xD0F59FD4d91296CB967ad4EC7B920C44252fF949";

async function read(address, signature, args = "") {
  const selector = toFunctionSelector(signature);
  const response = await fetch(rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_call",
      params: [{ to: address, data: selector + args }, "latest"],
      id: 1
    })
  });

  const result = await response.json();
  if (result.error) throw new Error(JSON.stringify(result.error));
  return BigInt(result.result);
}

const token = "0x" + (await read(cpu, "transistors()")).toString(16).padStart(40, "0").slice(-40);
const walletArg = wallet.slice(2).toLowerCase().padStart(64, "0");

const [balance, price, protocolFee, cap, minted, tapeoutFee, circuitId] =
  await Promise.all([
    read(token, "balanceOf(address,uint256)", walletArg + "0".padStart(64, "0")),
    read(token, "mintPrice()"),
    read(token, "protocolFee()"),
    read(token, "supplyCap()"),
    read(token, "minted()"),
    read(cpu, "TAPEOUT_FEE()"),
    read(cpu, "nextId()")
  ]);

console.log("Transistor contract:", token);
console.log("Your NAND balance:", balance.toString());
console.log("Mint price per NAND (wei):", price.toString());
console.log("Mint protocol fee (wei):", protocolFee.toString());
console.log("Supply cap:", cap.toString());
console.log("Already minted:", minted.toString());
console.log("Tapeout fee (wei):", tapeoutFee.toString());
console.log("Last circuit ID:", circuitId.toString());
console.log("NANDs needed:", "571");
console.log("Additional NANDs to mint:", (balance >= 571n ? 0n : 571n - balance).toString());
