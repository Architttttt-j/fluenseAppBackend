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

    const now = new Date();
    const defaultTime = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;

    const log = await Attendance.create({
      mrId, date: todayStr, 
      checkIn: checkIn || defaultTime,
      checkInLocation: checkInLocation || null,
      status: "present",
    });

    return ok(serializeDoc(log), 201);
  } catch (e: any) {
    return err(e.message, 500);
  }
}
