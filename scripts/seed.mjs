// scripts/seed.mjs
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.join(__dirname, "../.env.local") });

const MONGODB_URI = process.env.MONGODB_URI;

const RegionSchema = new mongoose.Schema({ name: String, city: String, headId: String }, { timestamps: true });
const UserSchema = new mongoose.Schema({ name: String, email: String, passwordHash: String, role: String, region: String, regionId: String, phone: String, dob: String, joinDate: String, status: String, avatarUrl: String }, { timestamps: true });
const ClientSchema = new mongoose.Schema({ name: String, type: String, region: String, regionId: String, specialty: String, address: String, phone: String, lat: Number, lng: Number, status: { type: String, default: "active" } }, { timestamps: true });
const AttendanceSchema = new mongoose.Schema({ mrId: String, date: String, checkIn: String, checkOut: String, checkInLocation: { lat: Number, lng: Number }, checkOutLocation: { lat: Number, lng: Number }, status: String }, { timestamps: true });
const VisitSchema = new mongoose.Schema({ mrId: String, clientId: String, date: String, checkIn: String, checkOut: String, products: [String], notes: String }, { timestamps: true });
const GoalSchema = new mongoose.Schema({ mrId: String, date: String, target: Number, achieved: Number, description: String }, { timestamps: true });

const Region = mongoose.models.Region || mongoose.model("Region", RegionSchema);
const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Client = mongoose.models.Client || mongoose.model("Client", ClientSchema);
const Attendance = mongoose.models.Attendance || mongoose.model("Attendance", AttendanceSchema);
const Visit = mongoose.models.Visit || mongoose.model("Visit", VisitSchema);
const Goal = mongoose.models.Goal || mongoose.model("Goal", GoalSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB Atlas");

  // Add at least one MR for testing if not exists
  const count = await User.countDocuments({ email: "arjun.patil@fluense.com" });
  if (count === 0) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash("mr123", salt);
    await User.create({
      name: "Arjun Patil",
      email: "arjun.patil@fluense.com",
      passwordHash,
      role: "mr",
      status: "active",
      region: "Baner",
    });
    console.log("✓ Created demo MR: arjun.patil@fluense.com / mr123");
  } else {
    console.log("Demo MR already exists.");
  }

  await mongoose.disconnect();
}

seed().catch(console.error);
