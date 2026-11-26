// Agent Wall — configuration. Fill in after deploying the contract.
// CONTRACT_ADDRESS: paste the deployed AgentWall address on BNB Chain (chain 56).
// Leave as the zero address and the app runs in clearly-labelled preview mode.
// WALLETCONNECT_PROJECT_ID: optional, from https://cloud.reown.com — needed only
// for the WalletConnect button. Leave empty to use the injected wallet only
// (Binance Wallet in-app browser / MetaMask).
window.AGENT_WALL_CONFIG = {
  CONTRACT_ADDRESS: "0x0000000000000000000000000000000000000000",
  WALLETCONNECT_PROJECT_ID: "",
  CHAIN_ID: 56,
  RPC_URLS: [
    "https://bsc-dataseed.bnbchain.org",
    "https://bsc-rpc.publicnode.com",
  ],
  AGENT_ID_REGISTRY: "0x60b9262456de011f7d15a54cdd8c48baaa8b022f",
};
