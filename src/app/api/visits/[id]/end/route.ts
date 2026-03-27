import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Visit } from "@/lib/models";
import { ok, err, serializeDoc, getAuthUserDoc } from "@/lib/utils";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const me = await getAuthUserDoc(req);
    if (!me) return err("Unauthorized", 401);

    const body = await req.json().catch(() => ({}));
    const { checkOut, checkOutLocation, products, notes, photoBase64, collaboratorMrId } = body;

    const updateData: any = { 
        checkOut: checkOut || new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        checkOutLocation: checkOutLocation || null,
        products: products || [],
        notes: notes || ""
    };
    if (photoBase64) {
      updateData.photoUrl = photoBase64.startsWith('data:') ? photoBase64 : `data:image/jpeg;base64,${photoBase64}`;
    }

    const log = await Visit.findOneAndUpdate(
      { _id: params.id, mrId: me._id.toString() },
      updateData,
      { new: true }
    );

    if (!log) return err("Visit not found", 404);

    if (collaboratorMrId) {
      await Visit.create({
        mrId: collaboratorMrId,
        clientId: log.clientId,
        date: log.date,
        checkIn: log.checkIn,
        checkInLocation: log.checkInLocation,
        checkOut: log.checkOut,
        checkOutLocation: log.checkOutLocation,
        products: log.products,
        notes: log.notes,
        photoUrl: log.photoUrl,
      });
    }

    return ok(serializeDoc(log));
  } catch (e: any) {
    return err(e.message, 500);
  }
}
