declare module "next/server" {
  import { NextRequest as Req, NextResponse as Resp } from "next/dist/server/web";
  export type NextRequest = Req;
  export const NextResponse: typeof Resp;
  export * from "next/dist/server/web";
}
