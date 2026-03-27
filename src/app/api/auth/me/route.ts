import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { ok, err, serializeUser, getAuthUserDoc } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUserDoc(req);
    if (!user) return err("Unauthorized", 401);
    return ok({ user: serializeUser(user) });
  } catch (e: any) {
    return err(e.message, 500);
  }
}
