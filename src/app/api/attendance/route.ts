import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Attendance } from "@/lib/models";
import { ok, err, serializeDoc, getAuthUserDoc, today } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const me = await getAuthUserDoc(req);
    if (!me) return err("Unauthorized", 401);

    const body = await req.json().catch(() => ({}));
    const { date, checkIn, checkInLocation } = body;
    const todayStr = date || today();
    const mrId = me._id.toString();

    const existing = await Attendance.findOne({ mrId, date: todayStr });
    if (existing) return ok(serializeDoc(existing));

    const log = await Attendance.create({
      mrId, date: todayStr, 
      checkIn: checkIn || new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      checkInLocation: checkInLocation || null,
      status: "present",
    });

    return ok(serializeDoc(log), 201);
  } catch (e: any) {
    return err(e.message, 500);
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const mrId = searchParams.get("mrId");
    const date = searchParams.get("date");
    const limit = parseInt(searchParams.get("limit") || "10");

    const query: any = {};
    if (mrId) query.mrId = mrId;
    if (date) query.date = date;

    const logs = await Attendance.find(query).sort({ date: -1 }).limit(limit);
    return ok(logs.map(serializeDoc));
  } catch (e: any) {
    return err(e.message, 500);
  }
}
