import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Goal } from "@/lib/models";
import { ok, err, serializeDoc, today } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const mrId = searchParams.get("mrId");
    const date = searchParams.get("date") || today();

    const query: any = {};
    if (mrId) query.mrId = mrId;
    if (date) query.date = date;

    const goals = await Goal.find(query);
    return ok(goals.map(serializeDoc));
  } catch (e: any) {
    return err(e.message, 500);
  }
}
