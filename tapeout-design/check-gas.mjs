const rpc = "https://rpc.xlayer.tech";
const r = await fetch(rpc, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    jsonrpc: "2.0",
    method: "eth_gasPrice",
    params: [],
    id: 1
  })
});
const j = await r.json();
if (j.error) throw new Error(JSON.stringify(j.error));

const gasPrice = BigInt(j.result);
const mintGas = 92963n;
const mintPayment = 6370000000000000n;
const tapeoutFee = 1300000000000000n;
const balance = 8484000000000000n;

console.log("Gas price:", gasPrice.toString(), "wei");
console.log("Estimated mint gas:", (gasPrice * mintGas).toString(), "wei");
console.log("Balance remaining after mint payment and estimated mint gas:",
  (balance - mintPayment - gasPrice * mintGas).toString(), "wei");
console.log("Required for tapeout fee alone:", tapeoutFee.toString(), "wei");
