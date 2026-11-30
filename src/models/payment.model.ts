import { InferSchemaType, Schema, model, models } from "mongoose";

const paymentSchema = new Schema(
  {
    invoice: { type: Schema.Types.ObjectId, ref: "Invoice", required: true, index: true },
    sale: { type: Schema.Types.ObjectId, ref: "Sale", index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true },
    method: {
      type: String,
      enum: ["cash", "bank_transfer", "card", "check", "deposit", "other"],
      required: true,
    },
    status: { type: String, enum: ["pending", "completed", "failed", "refunded"], default: "pending", index: true },
    reference: { type: String, trim: true },
    paidAt: Date,
    recordedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true, collection: "payments" },
);

export type PaymentDocument = InferSchemaType<typeof paymentSchema>;
export const Payment = models.Payment ?? model("Payment", paymentSchema);
