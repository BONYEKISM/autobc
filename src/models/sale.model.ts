import { InferSchemaType, Schema, model, models } from "mongoose";

const saleSchema = new Schema(
  {
    saleNumber: { type: String, required: true, unique: true, uppercase: true },
    customer: { type: Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    vehicle: { type: Schema.Types.ObjectId, ref: "Vehicle", required: true, index: true },
    salesperson: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: {
      type: String,
      enum: ["draft", "confirmed", "cancelled", "completed"],
      default: "draft",
      index: true,
    },
    vehiclePrice: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, required: true, min: 0, default: 0 },
    taxAmount: { type: Number, required: true, min: 0, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    depositAmount: { type: Number, required: true, min: 0, default: 0 },
    paidAmount: { type: Number, required: true, min: 0, default: 0 },
    currency: { type: String, required: true, uppercase: true, default: "EUR" },
    soldAt: Date,
  },
  { timestamps: true, collection: "sales" },
);

saleSchema.index({ status: 1, soldAt: -1 });
saleSchema.index({ salesperson: 1, status: 1, createdAt: -1 });

export type SaleDocument = InferSchemaType<typeof saleSchema>;
export const Sale = models.Sale ?? model("Sale", saleSchema);
