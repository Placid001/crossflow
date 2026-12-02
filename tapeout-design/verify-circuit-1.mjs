import { encodeFunctionData, parseAbi } from "viem";

const data = encodeFunctionData({
  abi: parseAbi(["function circuitInfo(uint256) view returns (uint32,uint32,uint32,uint32)"]),
  functionName: "circuitInfo",
  args: [1n]
});

const body = {
  jsonrpc: "2.0",
  method: "eth_call",
  params: [{
    to: "0xdc76f123838b5398A173D215a2c8338Ad189C9a8",
    data
  }, "latest"],
  id: 11
};

const r = await fetch("https://rpc.xlayer.tech", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body)
});

console.log(await r.json());

