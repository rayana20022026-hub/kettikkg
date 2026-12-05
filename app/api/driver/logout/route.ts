import { deleteSession } from "@/lib/session";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  await deleteSession();
  const origin = request.nextUrl.origin;
  return NextResponse.redirect(new URL("/ru", origin));
}
