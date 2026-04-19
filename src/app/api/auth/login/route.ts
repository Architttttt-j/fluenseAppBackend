import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/models";
import { verifyPassword, signToken } from "@/lib/auth";
import { ok, err, serializeUser } from "@/lib/utils";

// CORS headers for mobile apps
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { email, password } = await req.json();
    if (!email || !password) return err("Email and password required");

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return err("Invalid email or password", 401);
    if (user.status !== "active") return err("Account is inactive. Contact your admin.", 403);

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) return err("Invalid email or password", 401);

    const token = await signToken({
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    const response = ok({ 
      token, 
      access_token: token, 
      user: serializeUser(user) 
    });
    
    // Add CORS headers to response
    corsHeaders && Object.entries(corsHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
    
    return response;
  } catch (e: any) {
    return err(e.message, 500);
  }
}
