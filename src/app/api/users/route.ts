import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/models";
import { ok, err, serializeUser } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const regionId = searchParams.get("regionId");
    const role = searchParams.get("role");

    const query: any = { status: "active" };
    if (regionId) query.regionId = regionId;
    if (role) query.role = role;

    const users = await User.find(query);
    return ok(users.map(serializeUser));
  } catch (e: any) {
    return err(e.message, 500);
  }
}
