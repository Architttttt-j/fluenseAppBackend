import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Visit } from "@/lib/models";
import { ok, err, serializeDoc, getAuthUserDoc } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const me = await getAuthUserDoc(req);
    if (!me) return err("Unauthorized", 401);

    const body = await req.json().catch(() => ({}));
    const { clientId, date, checkIn, checkInLocation } = body;
    const mrId = me._id.toString();

    const log = await Visit.create({
      mrId, clientId, 
      date: date || new Date().toISOString().split('T')[0],
      checkIn: checkIn || new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      checkInLocation: checkInLocation || null,
    });

    return ok(serializeDoc(log), 201);
  } catch (e: any) {
    return err(e.message, 500);
  }
}
