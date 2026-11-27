export interface NetworkConfig {
  chainId: number;
  hexChainId: string;
  name: string;
  rpcUrl: string;
  explorerUrl: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
}

export const NETWORKS: Record<number, NetworkConfig> = {
  97: {
    chainId: 97,
    hexChainId: "0x61",
    name: "BNB Smart Chain Testnet",
    rpcUrl: "https://data-seed-prebsc-1-s1.binance.org:8545",
    explorerUrl: "https://testnet.bscscan.com",
    nativeCurrency: {
      name: "Testnet BNB",
      symbol: "tBNB",
      decimals: 18,
    },
  },
  56: {
    chainId: 56,
    hexChainId: "0x38",
    name: "BNB Smart Chain Mainnet",
    rpcUrl: "https://bsc-dataseed.binance.org",
    explorerUrl: "https://bscscan.com",
    nativeCurrency: {
      name: "BNB",
      symbol: "BNB",
      decimals: 18,
    },
  },
};

// Target network for development/staging is BSC Testnet
export const TARGET_CHAIN_ID = 97;
export const TARGET_NETWORK = NETWORKS[TARGET_CHAIN_ID];

// Deployed contract addresses (Updated dynamically or via env)
export const DSM_CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_DSM_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const DSM_REWARDS_ADDRESS =
  process.env.NEXT_PUBLIC_DSM_REWARDS_ADDRESS || "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
export const DSM_GOVERNANCE_ADDRESS =
  process.env.NEXT_PUBLIC_DSM_GOVERNANCE_ADDRESS || "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
export const DSM_TIMELOCK_ADDRESS =
  process.env.NEXT_PUBLIC_DSM_TIMELOCK_ADDRESS || "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9";
