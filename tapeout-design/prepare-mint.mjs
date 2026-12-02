import { toFunctionSelector } from "viem";

const word = n => BigInt(n).toString(16).padStart(64, "0");
const selector = toFunctionSelector("mint(uint256,uint256)");

const data = selector + word(0) + word(571);

console.log("Contract: 0x05264cf3862266165401d3961935D0D230bC8fd6");
console.log("Value: 0x" + (6370000000000000n).toString(16));
console.log("Calldata:", data);
console.log("Correct prefix:", data.startsWith("0x") && !data.startsWith("0x0x"));
