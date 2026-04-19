import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { ok, err, serializeUser, getAuthUserDoc } from "@/lib/utils";

// CORS headers for mobile apps
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUserDoc(req);
    if (!user) return err("Unauthorized", 401);
    const response = ok({ user: serializeUser(user) });

    // Add CORS headers to response
    corsHeaders && Object.entries(corsHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  } catch (e: any) {
    return err(e.message, 500);
  }
}
