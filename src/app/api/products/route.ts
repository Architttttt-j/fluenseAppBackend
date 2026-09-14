import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Product } from "@/lib/models";
import { err, getAuthUserDoc, ok, serializeDoc } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const me = await getAuthUserDoc(req);
    if (!me) return err("Unauthorized", 401);

    const products = await Product.find({}).sort({ name: 1 }).lean();
    return ok(products.map(serializeDoc));
  } catch (e: any) {
    return err(e.message, 500);
  }
}