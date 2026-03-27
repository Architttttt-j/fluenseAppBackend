import { NextResponse } from "next/server";
import { connectDB } from "./db/mongoose";
import { User } from "./models";
import { getAuthUser } from "./auth";
import { NextRequest } from "next/server";

export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function serializeUser(u: any) {
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    region: u.region,
    regionId: u.regionId,
    phone: u.phone,
    dob: u.dob,
    joinDate: u.joinDate,
    status: u.status,
    avatarUrl: u.avatarUrl,
    createdAt: u.createdAt,
  };
}

export function serializeDoc(doc: any) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  obj.id = obj._id?.toString();
  delete obj._id;
  delete obj.__v;
  return obj;
}

export async function getAuthUserDoc(req: NextRequest) {
  await connectDB();
  const payload = await getAuthUser(req);
  if (!payload) return null;
  const user = await User.findById(payload.sub);
  if (!user || user.status !== "active") return null;
  return user;
}

export function today() {
  return new Date().toISOString().split("T")[0];
}
