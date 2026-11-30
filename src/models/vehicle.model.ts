import { InferSchemaType, Schema, model, models } from "mongoose";
import type { Types } from "mongoose";

const vehicleImageSchema = new Schema(
  {
    url: { type: String, required: true },
    secureUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    width: Number,
    height: Number,
    format: String,
    alt: { type: String, trim: true, maxlength: 200 },
    position: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const vehicleSchema = new Schema(
  {
    referenceNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, required: true, trim: true, index: true },
    model: { type: String, required: true, trim: true, index: true },
    version: { type: String, trim: true },
    description: { type: String, required: true, maxlength: 20000 },
    price: { type: Number, required: true, min: 0, index: true },
    currency: { type: String, required: true, uppercase: true, default: "EUR" },
    year: { type: Number, required: true, min: 1900, max: 2100, index: true },
    mileageKm: { type: Number, required: true, min: 0, index: true },
    energyType: {
      type: String,
      enum: ["petrol", "diesel", "electric", "hybrid", "plugin_hybrid", "hydrogen", "other"],
      required: true,
      index: true,
    },
    transmission: {
      type: String,
      enum: ["manual", "automatic", "semi_automatic", "cvt"],
      required: true,
      index: true,
    },
    engineCapacityCc: { type: Number, min: 0 },
    horsepower: { type: Number, min: 0 },
    gearbox: { type: String, trim: true },
    bodyType: {
      type: String,
      enum: ["sedan", "suv", "coupe", "convertible", "wagon", "hatchback", "pickup", "van", "bus", "other"],
      required: true,
      index: true,
    },
    exteriorColor: { type: String, trim: true },
    interiorColor: { type: String, trim: true },
    doors: { type: Number, min: 2, max: 8 },
    seats: { type: Number, min: 1, max: 20 },
    condition: {
      type: String,
      enum: ["new", "used", "certified", "damaged"],
      required: true,
      index: true,
    },
    registrationDate: Date,
    images: { type: [vehicleImageSchema], default: [] },
    features: [{ type: String, trim: true, maxlength: 200 }],
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: false, index: true },
    availability: {
      type: String,
      enum: ["available", "reserved", "sold", "unavailable"],
      default: "available",
      index: true,
    },
  },
  { timestamps: true, collection: "vehicles" },
);

vehicleSchema.index({ brand: 1, model: 1, year: -1, price: 1 });
vehicleSchema.index({ brand: "text", model: "text", version: "text", description: "text" });
vehicleSchema.index({ published: 1, availability: 1, createdAt: -1 });

export type VehicleDocument = InferSchemaType<typeof vehicleSchema>;
export type VehicleId = Types.ObjectId;
export const Vehicle = models.Vehicle ?? model("Vehicle", vehicleSchema);
