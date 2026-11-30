import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { Customer, Invoice, Sale } from "@/models";

const invoiceSchema = z.object({
  saleId: z.string().min(24),
  dueDate: z.string().min(1),
  discountAmount: z.coerce.number().nonnegative().default(0),
  taxAmount: z.coerce.number().nonnegative().default(0),
  status: z.enum(["draft", "issued", "pending_payment", "partially_paid", "paid", "cancelled"]).default("draft"),
});

export async function GET() {
  const permission = await requirePermission("invoices:read");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });
  await connectToDatabase();
  const invoices = await Invoice.find().populate("customer", "name email phone").sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ invoices: JSON.parse(JSON.stringify(invoices)) });
}

export async function POST(request: NextRequest) {
  const permission = await requirePermission("invoices:create");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const parsed = invoiceSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid invoice", issues: parsed.error.flatten() }, { status: 400 });

  await connectToDatabase();
  const existing = await Invoice.findOne({ sale: parsed.data.saleId }).select("_id");
  if (existing) return NextResponse.json({ error: "An invoice already exists for this sale", id: String(existing._id) }, { status: 409 });

  const sale = await Sale.findById(parsed.data.saleId).populate("vehicle", "brand model referenceNumber").lean();
  if (!sale) return NextResponse.json({ error: "Sale not found" }, { status: 404 });
  const customer = await Customer.findById(sale.customer).lean();
  if (!customer) return NextResponse.json({ error: "Customer not found" }, { status: 404 });

  const subtotal = sale.vehiclePrice;
  const discountAmount = parsed.data.discountAmount;
  const taxAmount = parsed.data.taxAmount;
  const totalAmount = subtotal - discountAmount + taxAmount;
  if (totalAmount < 0) return NextResponse.json({ error: "Discount cannot exceed invoice subtotal" }, { status: 400 });

  const vehicle = sale.vehicle as unknown as { brand: string; model: string; referenceNumber: string };
  const invoiceNumber = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-8)}`;
  const invoice = await Invoice.create({
    invoiceNumber,
    customer: customer._id,
    sale: sale._id,
    lines: [{
      description: `${vehicle.brand} ${vehicle.model} (${vehicle.referenceNumber})`,
      quantity: 1,
      unitPrice: sale.vehiclePrice,
      discountAmount,
      taxRate: sale.vehiclePrice ? (taxAmount / sale.vehiclePrice) * 100 : 0,
      taxAmount,
      totalAmount,
    }],
    currency: sale.currency,
    subtotalAmount: subtotal,
    discountAmount,
    taxAmount,
    totalAmount,
    paidAmount: sale.paidAmount,
    dueDate: new Date(parsed.data.dueDate),
    status: parsed.data.status,
  });

  return NextResponse.json({ id: String(invoice._id), invoiceNumber }, { status: 201 });
}
