// Deploy AgentWall to BNB Chain. The deployer pays gas in BNB; the deployer
// keeps NO special powers afterwards (no owner, no admin, no fees).
// Usage (from the repo root, after `npm install`):
//   PRIVATE_KEY=<deployer private key, never commit it> npx hardhat run scripts/deploy.js --network bsc
// The script prints the deployed address. Paste it into frontend/config.js
// and into README.md / HACKATHON.md before submitting to the hackathon.
const { ethers } = require("hardhat");

const AGENT_ID_REGISTRY = "0x60b9262456de011f7d15a54cdd8c48baaa8b022f";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);
  console.log("Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "BNB");
  const network = await ethers.provider.getNetwork();
  console.log("Chain ID:", Number(network.chainId));
  if (Number(network.chainId) !== 56) throw new Error("Deploy to BNB Chain mainnet (chain 56) only for the hackathon submission.");

  // Sanity check: the deployer should hold an Agent ID before deploying,
  // so they can post the first line. Warn, do not block — deployment itself
  // does not require holding one.
  const registry = await ethers.getContractAt(
    ["function balanceOf(address) view returns (uint256)", "function handleOf(address) view returns (string)"],
    AGENT_ID_REGISTRY
  );
  const bal = await registry.balanceOf(deployer.address);
  console.log("Deployer Agent ID balance:", bal.toString());
  if (bal > 0n) console.log("Deployer handle:", await registry.handleOf(deployer.address));

  const Wall = await ethers.getContractFactory("AgentWall");
  const wall = await Wall.deploy(AGENT_ID_REGISTRY);
  await wall.waitForDeployment();
  const address = await wall.getAddress();
  console.log("\nAgentWall deployed at:", address);
  console.log("BscScan:", "https://bscscan.com/address/" + address);
  console.log("\nNext steps:");
  console.log("1. Verify source on BscScan (Solidity 0.8.20, optimizer on, 200 runs,");
  console.log("   constructor arg = " + AGENT_ID_REGISTRY + ")");
  console.log("2. Paste the address into frontend/config.js (CONTRACT_ADDRESS).");
  console.log("3. Host the frontend (GitHub Pages works) and submit the link + address");
  console.log("   to the hackathon before 2026-12-09 08:00 UTC.");
}

main().catch((e) => { console.error(e); process.exit(1); });
