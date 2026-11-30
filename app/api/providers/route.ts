import { NextResponse } from "next/server";
import { getProvidersPublicInfo } from "@/lib/ai/registry";

export const dynamic = "force-dynamic";

export async function GET() {
  const providers = getProvidersPublicInfo();
  return NextResponse.json({ providers }, { status: 200 });
}
