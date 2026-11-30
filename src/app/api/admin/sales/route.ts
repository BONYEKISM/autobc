import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { Customer, Inquiry, Sale, Vehicle } from "@/models";

const saleSchema = z.object({
  customerId: z.string().min(24),
  vehicleId: z.string().min(24),
  inquiryId: z.string().min(24).optional(),
  status: z.enum(["draft", "confirmed", "cancelled", "completed"]).default("draft"),
  vehiclePrice: z.coerce.number().nonnegative(),
  discountAmount: z.coerce.number().nonnegative().default(0),
  taxAmount: z.coerce.number().nonnegative().default(0),
  depositAmount: z.coerce.number().nonnegative().default(0),
  paidAmount: z.coerce.number().nonnegative().default(0),
  currency: z.string().length(3).default("EUR"),
});

export async function GET(request: NextRequest) {
  const permission = await requirePermission("sales:read");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });
  await connectToDatabase();
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(request.nextUrl.searchParams.get("limit")) || 20));
  const [sales, total] = await Promise.all([
    Sale.find().populate("customer", "name email phone").populate("vehicle", "brand model referenceNumber").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Sale.countDocuments(),
  ]);
  return NextResponse.json({ sales: JSON.parse(JSON.stringify(sales)), pagination: { page, limit, total } });
}

export async function POST(request: NextRequest) {
  const permission = await requirePermission("sales:create");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const parsed = saleSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid sale", issues: parsed.error.flatten() }, { status: 400 });

  await connectToDatabase();
  const [customer, vehicle] = await Promise.all([
    Customer.findById(parsed.data.customerId).select("_id"),
    Vehicle.findById(parsed.data.vehicleId).select("_id"),
  ]);
  if (!customer || !vehicle) return NextResponse.json({ error: "Customer or vehicle not found" }, { status: 404 });

  const totalAmount = parsed.data.vehiclePrice - parsed.data.discountAmount + parsed.data.taxAmount;
  if (totalAmount < 0) return NextResponse.json({ error: "Discount cannot exceed the vehicle price" }, { status: 400 });

  const saleNumber = `SALE-${new Date().getFullYear()}-${Date.now().toString().slice(-8)}`;
  const sale = await Sale.create({
    saleNumber,
    customer: customer._id,
    vehicle: vehicle._id,
    salesperson: permission.session.user.id,
    status: parsed.data.status,
    vehiclePrice: parsed.data.vehiclePrice,
    discountAmount: parsed.data.discountAmount,
    taxAmount: parsed.data.taxAmount,
    depositAmount: parsed.data.depositAmount,
    paidAmount: parsed.data.paidAmount,
    totalAmount,
    currency: parsed.data.currency,
    soldAt: parsed.data.status === "confirmed" || parsed.data.status === "completed" ? new Date() : undefined,
  });

  if (parsed.data.status === "confirmed" || parsed.data.status === "completed") {
    await Vehicle.findByIdAndUpdate(vehicle._id, {
      $set: { availability: "sold" },
    });
  }

  if (parsed.data.inquiryId && (parsed.data.status === "confirmed" || parsed.data.status === "completed")) {
    await Inquiry.findByIdAndUpdate(parsed.data.inquiryId, { $set: { status: "won" } });
  }

  return NextResponse.json({ id: String(sale._id), saleNumber }, { status: 201 });
}
