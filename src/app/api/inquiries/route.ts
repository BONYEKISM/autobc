import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db/mongodb";
import { Inquiry, Vehicle } from "@/models";
import { checkRateLimit } from "@/lib/security/rate-limit";

const inquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email(),
  phone: z.string().trim().max(40).optional(),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(10).max(5000),
  inquiryType: z.enum(["contact", "vehicle", "test_drive", "quotation", "information"]).default("contact"),
  vehicleId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  const identity = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const rateLimit = checkRateLimit(`inquiry:${identity}`, 5, 10 * 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Trop de demandes. Veuillez réessayer plus tard." }, {
      status: 429,
      headers: { "Retry-After": String(Math.ceil((rateLimit.retryAfterMs ?? 600000) / 1000)) },
    });
  }
  const parsed = inquirySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid inquiry", issues: parsed.error.flatten() }, { status: 400 });
  }

  await connectToDatabase();

  let vehicle = undefined;
  if (parsed.data.vehicleId) {
    vehicle = await Vehicle.findOne({ _id: parsed.data.vehicleId, published: true }).select("_id");
  }

  const inquiry = await Inquiry.create({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    subject: parsed.data.subject,
    message: parsed.data.message,
    inquiryType: parsed.data.inquiryType,
    vehicle: vehicle?._id,
  });

  return NextResponse.json({ id: String(inquiry._id) }, { status: 201 });
}
