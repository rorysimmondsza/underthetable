import { http, createConfig } from "wagmi";
import { arbitrum } from "wagmi/chains";
import { injected, walletConnect } from "wagmi/connectors";

// Hyperliquid testnet chain config
export const hyperliquidTestnet = {
  id: 998,
  name: "Hyperliquid Testnet",
  nativeCurrency: {
    decimals: 18,
    name: "ETH",
    symbol: "ETH",
  },
  rpcUrls: {
    default: {
      http: ["https://api.hyperliquid-testnet.xyz/evm"],
    },
  },
  blockExplorers: {
    default: {
      name: "Hyperliquid Explorer",
      url: "https://testnet.hyperliquid.xyz",
    },
  },
} as const;

// Hyperliquid mainnet (HyperEVM)
export const hyperliquidMainnet = {
  id: 999,
  name: "Hyperliquid",
  nativeCurrency: {
    decimals: 18,
    name: "ETH",
    symbol: "ETH",
  },
  rpcUrls: {
    default: {
      http: ["https://rpc.hyperliquid.xyz"],
    },
  },
  blockExplorers: {
    default: {
      name: "Hyperliquid Explorer",
      url: "https://explorer.hyperliquid.xyz",
    },
  },
} as const;

export const config = createConfig({
  chains: [arbitrum, hyperliquidTestnet, hyperliquidMainnet],
  connectors: [
    injected(),
    walletConnect({
      projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID || "demo",
    }),
  ],
  transports: {
    [arbitrum.id]: http(),
    [hyperliquidTestnet.id]: http(),
    [hyperliquidMainnet.id]: http(),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}
