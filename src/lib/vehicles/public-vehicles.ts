import { connectToDatabase } from "@/lib/db/mongodb";
import { Vehicle } from "@/models";
import { cacheLife, cacheTag } from "next/cache";

export const PUBLIC_VEHICLE_CACHE_TAG = "public-vehicles";

export type VehicleFilters = {
  brand?: string;
  model?: string;
  minPrice?: number;
  maxPrice?: number;
  year?: number;
  mileageMax?: number;
  energyType?: string;
  transmission?: string;
  condition?: string;
  bodyType?: string;
  availability?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
};

export type PublicVehicle = {
  _id: string;
  referenceNumber: string;
  slug: string;
  brand: string;
  model: string;
  version?: string;
  description: string;
  price: number;
  currency: string;
  year: number;
  mileageKm: number;
  energyType: string;
  transmission: string;
  engineCapacityCc?: number;
  horsepower?: number;
  gearbox?: string;
  bodyType: string;
  exteriorColor?: string;
  interiorColor?: string;
  doors?: number;
  seats?: number;
  condition: string;
  registrationDate?: string;
  images?: Array<{ url: string; secureUrl: string; publicId: string; alt?: string }>;
  features?: string[];
  featured?: boolean;
  published?: boolean;
  availability?: string;
};

export type PublicVehiclesResult = {
  vehicles: PublicVehicle[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

export async function getPublicVehicles(filters: VehicleFilters = {}): Promise<PublicVehiclesResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_VEHICLE_CACHE_TAG);

  await connectToDatabase();

  const query: Record<string, unknown> = {
    published: true,
  };
  if (filters.brand) query.brand = filters.brand;
  if (filters.model) query.model = filters.model;
  if (filters.year) query.year = filters.year;
  if (filters.energyType) query.energyType = filters.energyType;
  if (filters.transmission) query.transmission = filters.transmission;
  if (filters.condition) query.condition = filters.condition;
  if (filters.bodyType) query.bodyType = filters.bodyType;
  if (filters.availability) query.availability = filters.availability;
  if (filters.minPrice || filters.maxPrice) {
    query.price = {
      ...(filters.minPrice ? { $gte: filters.minPrice } : {}),
      ...(filters.maxPrice ? { $lte: filters.maxPrice } : {}),
    };
  }
  if (filters.mileageMax) query.mileageKm = { $lte: filters.mileageMax };
  if (filters.search) {
    query.$text = { $search: filters.search };
  }

  const sortBy: Record<string, 1 | -1> =
    filters.sort === "price_asc" ? { price: 1 } :
    filters.sort === "price_desc" ? { price: -1 } :
    filters.sort === "year_desc" ? { year: -1 } :
    filters.sort === "mileage_asc" ? { mileageKm: 1 } :
    { createdAt: -1 };

  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(48, Math.max(1, filters.limit ?? 12));

  const [vehicles, total] = await Promise.all([
    Vehicle.find(query).sort(sortBy).skip((page - 1) * limit).limit(limit).lean(),
    Vehicle.countDocuments(query),
  ]);

  return {
    vehicles: JSON.parse(JSON.stringify(vehicles)) as PublicVehicle[],
    pagination: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getPublicVehicleBySlug(slug: string): Promise<PublicVehicle | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_VEHICLE_CACHE_TAG);

  await connectToDatabase();
  const vehicle = await Vehicle.findOne({ slug, published: true }).lean();
  return vehicle ? JSON.parse(JSON.stringify(vehicle)) : null;
}
