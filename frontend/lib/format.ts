import { ethers } from "ethers";

export function formatAddress(address: string): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatTokenAmount(amount: bigint | string | number, decimals: number = 18): string {
  try {
    const parsed = typeof amount === "bigint" ? amount : BigInt(amount.toString());
    const formatted = ethers.formatUnits(parsed, decimals);
    const num = parseFloat(formatted);
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return "0.00";
  }
}
