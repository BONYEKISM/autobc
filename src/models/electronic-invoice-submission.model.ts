import { InferSchemaType, Schema, model, models } from "mongoose";

const electronicInvoiceSubmissionSchema = new Schema(
  {
    invoice: { type: Schema.Types.ObjectId, ref: "Invoice", required: true, index: true },
    provider: { type: String, required: true, trim: true, lowercase: true, index: true },
    mode: { type: String, enum: ["sandbox", "production"], required: true },
    providerInvoiceReference: { type: String, trim: true, unique: true, sparse: true },
    status: {
      type: String,
      enum: ["not_submitted", "queued", "submitted", "accepted", "rejected", "failed", "cancelled"],
      default: "not_submitted",
      index: true,
    },
    payloadHash: { type: String, required: true },
    attemptCount: { type: Number, required: true, min: 0, default: 0 },
    lastAttemptAt: Date,
    nextRetryAt: Date,
    requestPayload: { type: Schema.Types.Mixed },
    responsePayload: { type: Schema.Types.Mixed },
    validationErrors: [{ type: String, maxlength: 1000 }],
    acknowledgedAt: Date,
  },
  { timestamps: true, collection: "electronic_invoice_submissions" },
);

electronicInvoiceSubmissionSchema.index({ invoice: 1, provider: 1, createdAt: -1 });
electronicInvoiceSubmissionSchema.index({ status: 1, nextRetryAt: 1 });

export type ElectronicInvoiceSubmissionDocument = InferSchemaType<typeof electronicInvoiceSubmissionSchema>;
export const ElectronicInvoiceSubmission =
  models.ElectronicInvoiceSubmission ??
  model("ElectronicInvoiceSubmission", electronicInvoiceSubmissionSchema);
