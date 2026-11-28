import { NextRequest, NextResponse } from "next/server";
import { WalletService } from "../../../../lib/backend/wallet.service";
import { SESSION_COOKIE_NAME } from "../../../../lib/backend/validation";

export async function POST(request: NextRequest) {
  await WalletService.revokeSession(request);

  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
