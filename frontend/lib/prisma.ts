import path from "path";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

function resolveDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL || "file:./prisma/dev.db";
  if (raw.startsWith("file:")) {
    const rel = raw.slice(5);
    if (path.isAbsolute(rel)) return `file:${rel}`;
    const candidate = path.resolve(process.cwd(), "prisma", rel.replace(/^\.\//, "").replace(/^prisma\//, ""));
    return `file:${candidate}`;
  }
  return raw;
}

const adapter = new PrismaLibSql({ url: resolveDatabaseUrl() });

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
