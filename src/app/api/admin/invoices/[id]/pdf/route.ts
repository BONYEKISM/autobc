import { NextRequest, NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { Invoice } from "@/models";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const permission = await requirePermission("invoices:read");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const { id } = await context.params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid invoice ID" }, { status: 400 });
  await connectToDatabase();
  const invoice = await Invoice.findById(id).populate("customer", "name email phone address").lean();
  if (!invoice) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });

  const customer = invoice.customer as unknown as { name: string; email?: string; phone?: string };
  const pdf = new jsPDF();
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(22);
  pdf.text("FACTURE", 20, 24);
  pdf.setFontSize(11);
  pdf.text(invoice.invoiceNumber, 20, 34);
  pdf.setFont("helvetica", "normal");
  pdf.text(`Émise le : ${invoice.issueDate.toLocaleDateString("fr-FR")}`, 20, 45);
  pdf.text(`Échéance : ${invoice.dueDate.toLocaleDateString("fr-FR")}`, 20, 52);
  pdf.text("Facturer à :", 20, 66);
  pdf.setFont("helvetica", "bold");
  pdf.text(customer.name, 20, 74);
  pdf.setFont("helvetica", "normal");
  if (customer.email) pdf.text(customer.email, 20, 82);
  if (customer.phone) pdf.text(customer.phone, 20, 90);

  let y = 110;
  invoice.lines.forEach((line: { description: string; quantity: number; unitPrice: number }) => {
    pdf.setFont("helvetica", "bold");
    pdf.text(line.description, 20, y);
    pdf.setFont("helvetica", "normal");
    pdf.text(`${line.quantity} x ${line.unitPrice.toFixed(2)} ${invoice.currency}`, 150, y);
    y += 10;
  });
  y += 8;
  pdf.text(`Sous-total : ${invoice.subtotalAmount.toFixed(2)} ${invoice.currency}`, 20, y);
  pdf.text(`Taxe : ${invoice.taxAmount.toFixed(2)} ${invoice.currency}`, 20, y + 8);
  pdf.text(`Payé : ${invoice.paidAmount.toFixed(2)} ${invoice.currency}`, 20, y + 16);
  pdf.setFont("helvetica", "bold");
  pdf.text(`Total : ${invoice.totalAmount.toFixed(2)} ${invoice.currency}`, 20, y + 28);

  const buffer = Buffer.from(pdf.output("arraybuffer"));
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
    },
  });
}
