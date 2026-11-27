import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const startTime = Date.now();
  let dbStatus = "healthy";
  let rpcStatus = "healthy";

  // Test DB connection
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    dbStatus = "unreachable";
  }

  // Test BSC Node RPC ping
  try {
    const rpcUrl = process.env.NEXT_PUBLIC_BSC_TESTNET_RPC || "https://data-seed-prebsc-1-s1.binance.org:8545";
    const res = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", method: "net_version", params: [], id: 1 }),
    });
    if (!res.ok) rpcStatus = "degraded";
  } catch {
    rpcStatus = "unreachable";
  }

  const memoryUsage = process.memoryUsage();

  return NextResponse.json({
    status: dbStatus === "healthy" && rpcStatus === "healthy" ? "healthy" : "degraded",
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    latencyMs: Date.now() - startTime,
    components: {
      database: dbStatus,
      bscRpcNode: rpcStatus,
    },
    system: {
      nodeVersion: process.version,
      memoryRssMb: Math.round(memoryUsage.rss / 1024 / 1024),
      memoryHeapMb: Math.round(memoryUsage.heapUsed / 1024 / 1024),
    },
  });
}
