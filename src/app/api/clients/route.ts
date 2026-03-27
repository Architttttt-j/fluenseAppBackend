import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Client } from "@/lib/models";
import { ok, err, serializeDoc } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const regionId = searchParams.get("regionId");
    const type = searchParams.get("type");

    const query: any = { status: "active" };
    if (regionId) query.regionId = regionId;
    if (type) query.type = type;

    const clients = await Client.find(query);
    return ok(clients.map(serializeDoc));
  } catch (e: any) {
    return err(e.message, 500);
  }
}
