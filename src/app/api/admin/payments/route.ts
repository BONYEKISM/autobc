import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { Invoice, Payment, Sale } from "@/models";

const paymentSchema = z.object({
  invoiceId: z.string().min(24),
  saleId: z.string().min(24).optional(),
  amount: z.coerce.number().positive(),
  currency: z.string().length(3),
  method: z.enum(["cash", "bank_transfer", "card", "check", "deposit", "other"]),
  reference: z.string().trim().max(200).optional(),
});

export async function POST(request: NextRequest) {
  const permission = await requirePermission("invoices:update");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const parsed = paymentSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment", issues: parsed.error.flatten() }, { status: 400 });

  await connectToDatabase();
  const invoice = await Invoice.findById(parsed.data.invoiceId);
  if (!invoice) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  if (invoice.status === "cancelled") return NextResponse.json({ error: "Cancelled invoices cannot receive payments" }, { status: 409 });

  const remaining = invoice.totalAmount - invoice.paidAmount;
  if (parsed.data.amount > remaining) return NextResponse.json({ error: "Payment exceeds the remaining invoice balance", remaining }, { status: 400 });

  const payment = await Payment.create({
    invoice: invoice._id,
    sale: parsed.data.saleId || invoice.sale,
    amount: parsed.data.amount,
    currency: parsed.data.currency,
    method: parsed.data.method,
    reference: parsed.data.reference,
    status: "completed",
    paidAt: new Date(),
    recordedBy: permission.session.user.id,
  });

  const paidAmount = invoice.paidAmount + parsed.data.amount;
  const status = paidAmount >= invoice.totalAmount ? "paid" : "partially_paid";
  await Invoice.findByIdAndUpdate(invoice._id, { $set: { paidAmount, status } });
  if (parsed.data.saleId) {
    await Sale.findByIdAndUpdate(parsed.data.saleId, { $inc: { paidAmount: parsed.data.amount } });
  }

  return NextResponse.json({ id: String(payment._id), paidAmount, status }, { status: 201 });
}
