import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { vehicleSchema } from "@/lib/validation/vehicle";
import { PUBLIC_VEHICLE_CACHE_TAG } from "@/lib/vehicles/public-vehicles";
import { Vehicle } from "@/models";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const permission = await requirePermission("vehicles:update");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const { id } = await context.params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid vehicle ID" }, { status: 400 });

  const parsed = vehicleSchema.partial().safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid vehicle", issues: parsed.error.flatten() }, { status: 400 });

  await connectToDatabase();
  const vehicle = await Vehicle.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { new: true, runValidators: true },
  );
  if (!vehicle) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  revalidateTag(PUBLIC_VEHICLE_CACHE_TAG, { expire: 0 });
  return NextResponse.json({ id: String(vehicle._id) });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const permission = await requirePermission("vehicles:delete");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const { id } = await context.params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid vehicle ID" }, { status: 400 });

  await connectToDatabase();
  const vehicle = await Vehicle.findByIdAndDelete(id);
  if (!vehicle) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  revalidateTag(PUBLIC_VEHICLE_CACHE_TAG, { expire: 0 });
  return NextResponse.json({ success: true });
}
