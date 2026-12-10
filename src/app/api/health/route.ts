import { NextResponse, connection } from "next/server";
import { isGeminiConfigured, isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  await connection();

  return NextResponse.json({
    status: "ok",
    supabaseConfigured: isSupabaseConfigured(),
    geminiConfigured: isGeminiConfigured(),
  });
}
