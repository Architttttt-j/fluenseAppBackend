import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Visit } from "@/lib/models";
import { ok, err, serializeDoc, getAuthUserDoc, today } from "@/lib/utils";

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
      date: date || today(),
      checkIn: checkIn || new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      checkInLocation: checkInLocation || null,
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
    const clientId = searchParams.get("clientId");
    const date = searchParams.get("date");
    const limit = parseInt(searchParams.get("limit") || "20");

    const query: any = {};
    if (mrId) query.mrId = mrId;
    if (clientId) query.clientId = clientId;
    if (date) query.date = date;

    const logs = await Visit.find(query).sort({ createdAt: -1 }).limit(limit).lean();
    
    // Attach client names
    const clientIds = Array.from(new Set(logs.map(l => l.clientId)));
    const clients = await import('@/lib/models').then(m => m.Client.find({ _id: { $in: clientIds } }).lean());
    const clientMap = clients.reduce((acc: any, c: any) => { 
      acc[c._id.toString()] = c.name; 
      return acc; 
    }, {});

    const populatedLogs = logs.map(l => ({
      ...l,
      clientName: clientMap[l.clientId] || 'Unknown Client',
    }));

    return ok(populatedLogs.map(serializeDoc));
  } catch (e: any) {
    return err(e.message, 500);
  }
}
