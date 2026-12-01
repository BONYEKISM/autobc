import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { vehicleSchema } from "@/lib/validation/vehicle";
import { PUBLIC_VEHICLE_CACHE_TAG } from "@/lib/vehicles/public-vehicles";
import { Vehicle } from "@/models";

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET(request: NextRequest) {
  const permission = await requirePermission("vehicles:read");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  await connectToDatabase();
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(request.nextUrl.searchParams.get("limit")) || 20));
  const search = request.nextUrl.searchParams.get("search")?.trim();
  const query = search
    ? { $text: { $search: search } }
    : {};

  const [vehicles, total] = await Promise.all([
    Vehicle.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Vehicle.countDocuments(query),
  ]);

  return NextResponse.json({
    vehicles: JSON.parse(JSON.stringify(vehicles)),
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  });
}

export async function POST(request: NextRequest) {
  const permission = await requirePermission("vehicles:create");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const body = await request.json();
  const parsed = vehicleSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid vehicle", issues: parsed.error.flatten() }, { status: 400 });

  await connectToDatabase();
  const baseSlug = slugify(`${parsed.data.brand}-${parsed.data.model}-${parsed.data.version || parsed.data.year}`);
  let slug = baseSlug;
  let suffix = 2;
  while (await Vehicle.exists({ slug })) slug = `${baseSlug}-${suffix++}`;

  const data = {
    ...parsed.data,
    slug,
    registrationDate: parsed.data.registrationDate || undefined,
  };

  try {
    const vehicle = await Vehicle.create(data);
    revalidateTag(PUBLIC_VEHICLE_CACHE_TAG, { expire: 0 });
    return NextResponse.json({ id: String(vehicle._id), slug: vehicle.slug }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "Reference number or slug already exists" }, { status: 409 });
    }
    throw error;
  }
}
