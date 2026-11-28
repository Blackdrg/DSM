// Prisma configuration for Prisma 7
import { defineConfig } from "@prisma/config";
import "dotenv/config"; // Load .env variables

export default defineConfig({
  schema: "frontend/prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL,
  },
});

