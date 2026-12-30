import { defineChain, type Chain } from "viem";
import { base, bsc, ink, monad, xLayer } from "viem/chains";
import { elysium } from "clanker-sdk";

export const robinhoodChain = defineChain({
  id: 4663,
  name: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: {
      http: [process.env.NEXT_PUBLIC_ROBINHOOD_RPC_URL || ""],
    },
  },
});

export const arcChain = defineChain({
  id: 5042,
  name: "Arc",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: {
    default: {
      http: [process.env.NEXT_PUBLIC_ARC_RPC_URL || ""],
    },
  },
});

export const elysiumWithRpc: Chain = {
  ...elysium,
  rpcUrls: {
    default: {
      http: [process.env.NEXT_PUBLIC_ELYSIUM_RPC_URL || ""],
    },
  },
};

export const SUPPORTED_CHAINS: {
  key: string;
  label: string;
  quoteLabel: string;
  chain: Chain;
}[] = [
  { key: "base", label: "Base", quoteLabel: "WETH Base", chain: base },
  { key: "bsc", label: "BNB Chain", quoteLabel: "BNB", chain: bsc },
  { key: "monad", label: "Monad", quoteLabel: "MON", chain: monad },
  { key: "xlayer", label: "X Layer", quoteLabel: "OKB", chain: xLayer },
  { key: "ink", label: "Ink", quoteLabel: "ETH", chain: ink },
  { key: "arc", label: "Arc", quoteLabel: "USDC", chain: arcChain },
  { key: "elysium", label: "Elysium", quoteLabel: "HYPE", chain: elysiumWithRpc },
  { key: "robinhood", label: "Robinhood Chain", quoteLabel: "ETH", chain: robinhoodChain },
];
