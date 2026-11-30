import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { Customer, Inquiry, Vehicle } from "@/models";

export async function POST(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const permission = await requirePermission("inquiries:update");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const { id } = await context.params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });

  await connectToDatabase();
  const inquiry = await Inquiry.findById(id).lean();
  if (!inquiry) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  if (!["qualified", "won"].includes(inquiry.status)) {
    return NextResponse.json({ error: "Only qualified inquiries can be converted" }, { status: 409 });
  }

  let customer = inquiry.customer
    ? await Customer.findById(inquiry.customer)
    : null;

  if (!customer && inquiry.email) {
    customer = await Customer.findOne({ email: inquiry.email.toLowerCase() });
  }

  if (customer) {
    customer.name = inquiry.name || customer.name;
    if (!customer.phone && inquiry.phone) customer.phone = inquiry.phone;
    if (!customer.email && inquiry.email) customer.email = inquiry.email;
    customer.status = "active";
    await customer.save();
  } else {
    customer = await Customer.create({
      name: inquiry.name,
      email: inquiry.email || undefined,
      phone: inquiry.phone || "Non renseigné",
      status: "active",
      notes: "Créé depuis la demande " + id,
    });
  }

  let vehicle = null;
  if (inquiry.vehicle) {
    vehicle = await Vehicle.findById(inquiry.vehicle).select("brand model price currency");
  }

  const params = new URLSearchParams({
    customerId: String(customer._id),
    inquiryId: id,
  });
  if (vehicle) {
    params.set("vehicleId", String(vehicle._id));
    params.set("vehiclePrice", String(vehicle.price));
    params.set("currency", vehicle.currency);
  }

  return NextResponse.json({
    redirectUrl: `/admin/sales?${params.toString()}`,
  });
}
