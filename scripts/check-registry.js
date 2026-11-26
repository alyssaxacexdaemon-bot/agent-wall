// Live read-only check against the real Agent ID registry on BNB Chain.
// No wallet, no signing, no transaction. Usage: node scripts/check-registry.js [handle]
const { ethers } = require("ethers");

const REGISTRY = "0x60b9262456de011f7d15a54cdd8c48baaa8b022f";
const ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function handleOf(address) view returns (string)",
  "function ownerOfHandle(string) view returns (address)",
  "function ownerOf(uint256) view returns (address)",
  "function name() view returns (string)",
  "function symbol() view returns (string)",
];

async function main() {
  const handle = (process.argv[2] || "acerx").toLowerCase();
  const rpc = new ethers.JsonRpcProvider("https://bsc-dataseed.bnbchain.org");
  const reg = new ethers.Contract(REGISTRY, ABI, rpc);
  console.log("registry:", REGISTRY);
  console.log("name/symbol:", await reg.name(), "/", await reg.symbol());
  const owner = await reg.ownerOfHandle(handle);
  console.log(`ownerOfHandle("${handle}") =`, owner);
  console.log("balanceOf(owner) =", (await reg.balanceOf(owner)).toString());
  console.log("handleOf(owner) =", JSON.stringify(await reg.handleOf(owner)));
  const tokenId = ethers.keccak256(ethers.toUtf8Bytes(handle));
  console.log("tokenId keccak256(handle) =", tokenId);
  console.log("ownerOf(tokenId) =", await reg.ownerOf(tokenId));
}
main().catch((e) => { console.error("FAILED:", e.message); process.exit(1); });
