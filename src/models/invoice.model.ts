import { InferSchemaType, Schema, model, models } from "mongoose";

const invoiceLineSchema = new Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 500 },
    quantity: { type: Number, required: true, min: 0, default: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, required: true, min: 0, default: 0 },
    taxRate: { type: Number, required: true, min: 0, max: 100, default: 0 },
    taxAmount: { type: Number, required: true, min: 0, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const invoiceSchema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, uppercase: true },
    customer: { type: Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    sale: { type: Schema.Types.ObjectId, ref: "Sale", required: true, unique: true },
    lines: { type: [invoiceLineSchema], required: true, validate: [(value: unknown[]) => value.length > 0, "At least one invoice line is required"] },
    currency: { type: String, required: true, uppercase: true, default: "EUR" },
    subtotalAmount: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, required: true, min: 0, default: 0 },
    taxAmount: { type: Number, required: true, min: 0, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, required: true, min: 0, default: 0 },
    issueDate: { type: Date, required: true, default: Date.now },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["draft", "issued", "pending_payment", "partially_paid", "paid", "cancelled"],
      default: "draft",
      index: true,
    },
    providerReference: { type: String, trim: true, index: true },
  },
  { timestamps: true, collection: "invoices" },
);

invoiceSchema.index({ status: 1, dueDate: 1 });
invoiceSchema.index({ issueDate: -1, status: 1 });

export type InvoiceDocument = InferSchemaType<typeof invoiceSchema>;
export const Invoice = models.Invoice ?? model("Invoice", invoiceSchema);
