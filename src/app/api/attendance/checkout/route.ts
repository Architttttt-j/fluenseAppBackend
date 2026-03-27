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
    const { date, checkOut, checkOutLocation } = body;
    const todayStr = date || today();
    const mrId = me._id.toString();

    const log = await Attendance.findOneAndUpdate(
      { mrId, date: todayStr },
      { 
        checkOut: checkOut || new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        checkOutLocation: checkOutLocation || null 
      },
      { new: true }
    );

    if (!log) return err("No check-in found for today", 404);
    return ok(serializeDoc(log));
  } catch (e: any) {
    return err(e.message, 500);
  }
}
