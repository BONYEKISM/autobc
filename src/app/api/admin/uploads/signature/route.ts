import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { requirePermission } from "@/lib/auth/require-admin";

export async function POST(request: NextRequest) {
  const permission = await requirePermission("vehicles:update");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return NextResponse.json({ error: "Cloudinary is not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = typeof body.folder === "string" ? body.folder.slice(0, 100) : "autobc/vehicles";
  const params = { timestamp, folder };
  const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET);

  return NextResponse.json({
    timestamp,
    signature,
    folder,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  });
}
