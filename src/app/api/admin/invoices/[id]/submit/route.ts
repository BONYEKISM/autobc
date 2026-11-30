import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { payloadHash, QontoElectronicInvoiceProvider } from "@/lib/invoice/provider";
import { ElectronicInvoiceSubmission, Invoice } from "@/models";

export async function POST(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const permission = await requirePermission("invoices:create");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const { id } = await context.params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid invoice ID" }, { status: 400 });
  await connectToDatabase();

  const invoice = await Invoice.findById(id).populate("customer").populate("sale").lean();
  if (!invoice) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });

  const payload = {
    invoiceNumber: invoice.invoiceNumber,
    customer: invoice.customer,
    lines: invoice.lines,
    currency: invoice.currency,
    totalAmount: invoice.totalAmount,
    issueDate: invoice.issueDate.toISOString(),
    dueDate: invoice.dueDate.toISOString(),
  };
  const hash = payloadHash(payload);

  const existing = await ElectronicInvoiceSubmission.findOne({
    invoice: invoice._id,
    provider: "qonto",
    providerInvoiceReference: { $exists: true },
  });
  if (existing) return NextResponse.json({ error: "Invoice has already been submitted", providerReference: existing.providerInvoiceReference }, { status: 409 });

  const sandbox = process.env.ELECTRONIC_INVOICE_SANDBOX !== "false";
  if (!process.env.ELECTRONIC_INVOICE_API_URL || !process.env.ELECTRONIC_INVOICE_API_KEY) {
    const submission = await ElectronicInvoiceSubmission.create({
      invoice: invoice._id,
      provider: "qonto",
      mode: sandbox ? "sandbox" : "production",
      status: "failed",
      payloadHash: hash,
      attemptCount: 1,
      lastAttemptAt: new Date(),
      validationErrors: [
        "ELECTRONIC_INVOICE_API_URL and ELECTRONIC_INVOICE_API_KEY are required",
        "Qonto certification and the provider-specific endpoint/schema must be configured before transmission",
      ],
    });
    return NextResponse.json({ error: "Electronic invoice configuration required", submissionId: String(submission._id) }, { status: 503 });
  }

  const provider = new QontoElectronicInvoiceProvider(
    process.env.ELECTRONIC_INVOICE_API_URL,
    process.env.ELECTRONIC_INVOICE_API_KEY,
  );
  const result = await provider.submit(payload);
  const providerReference = "providerReference" in result ? result.providerReference : undefined;
  const submission = await ElectronicInvoiceSubmission.create({
    invoice: invoice._id,
    provider: "qonto",
    mode: sandbox ? "sandbox" : "production",
    providerInvoiceReference: providerReference,
    status: result.status,
    payloadHash: hash,
    attemptCount: 1,
    lastAttemptAt: new Date(),
    responsePayload: result.responsePayload,
    validationErrors: "validationErrors" in result ? result.validationErrors : [],
  });

  if ("providerReference" in result) {
    await Invoice.findByIdAndUpdate(invoice._id, { $set: { providerReference: result.providerReference } });
  }
  return NextResponse.json({ status: result.status, submissionId: String(submission._id), providerReference }, "providerReference" in result ? { status: 202 } : { status: 502 });
}
