import { InferSchemaType, Schema, model, models } from "mongoose";

const inquirySchema = new Schema(
  {
    customer: { type: Schema.Types.ObjectId, ref: "Customer" },
    vehicle: { type: Schema.Types.ObjectId, ref: "Vehicle", index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, maxlength: 40 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    inquiryType: {
      type: String,
      enum: ["contact", "vehicle", "test_drive", "quotation", "information"],
      default: "contact",
      index: true,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "qualified", "won", "lost", "closed", "spam"],
      default: "new",
      index: true,
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", index: true },
    internalNotes: { type: String, maxlength: 5000 },
    followUpAt: Date,
  },
  { timestamps: true, collection: "inquiries" },
);

inquirySchema.index({ status: 1, createdAt: -1 });
inquirySchema.index({ email: 1, createdAt: -1 });

export type InquiryDocument = InferSchemaType<typeof inquirySchema>;
export const Inquiry = models.Inquiry ?? model("Inquiry", inquirySchema);
