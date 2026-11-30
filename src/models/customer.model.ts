import { InferSchemaType, Schema, model, models } from "mongoose";

const customerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, index: true },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    whatsapp: { type: String, trim: true, maxlength: 40 },
    company: { type: String, trim: true, maxlength: 160 },
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true },
      postalCode: { type: String, trim: true },
    },
    taxId: { type: String, trim: true, index: true },
    status: {
      type: String,
      enum: ["lead", "active", "inactive", "blacklisted"],
      default: "lead",
      index: true,
    },
    notes: { type: String, maxlength: 5000 },
  },
  { timestamps: true, collection: "customers" },
);

customerSchema.index({ name: "text", email: "text", phone: "text", company: "text" });

export type CustomerDocument = InferSchemaType<typeof customerSchema>;
export const Customer = models.Customer ?? model("Customer", customerSchema);
