import { toFunctionSelector } from "viem";

const rpc = "https://rpc.xlayer.tech";
const factory = "0x1f09daefa827f02cb b40967cc91b259763760761".replaceAll(" ", "");
const cpu = "0xdc76f123838b5398A173D215a2c8338Ad189C9a8";

async function read(address, signature, args = "") {
  const data = toFunctionSelector(signature) + args;
  const response = await fetch(rpc, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_call",
      params: [{ to: address, data }, "latest"],
      id: 1
    })
  });
  const result = await response.json();
  if (result.error) throw new Error(JSON.stringify(result.error));
  return result.result;
}

const addressArg = cpu.slice(2).toLowerCase().padStart(64, "0");
const registered = BigInt(await read(factory, "isCPU(address)", addressArg)) !== 0n;
const transistorResult = await read(cpu, "transistors()");
const transistors = "0x" + transistorResult.slice(-40);

console.log("Processor registered:", registered);
console.log("Transistor contract:", transistors);
console.log("Tapeout fee (wei):", BigInt(await read(cpu, "TAPEOUT_FEE()")).toString());
console.log("Mint price (wei):", BigInt(await read(transistors, "mintPrice()")).toString());
console.log("Mint protocol fee (wei):", BigInt(await read(transistors, "protocolFee()")).toString());
console.log("Supply cap:", BigInt(await read(transistors, "supplyCap()")).toString());
console.log("Minted:", BigInt(await read(transistors, "minted()")).toString());
