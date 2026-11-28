// Stub declarations for 'next/server' module to satisfy TypeScript compilation in this repo
declare module "next/server" {
  import { NextRequest as NextRequestOriginal, NextResponse as NextResponseOriginal } from "next/dist/server/web";
  export type NextRequest = NextRequestOriginal;
  export const NextResponse: typeof NextResponseOriginal;
  export * from "next/dist/server/web";
}
