import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { Inquiry } from "@/models";

export async function GET(request: NextRequest) {
  const permission = await requirePermission("inquiries:read");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  await connectToDatabase();
  const status = request.nextUrl.searchParams.get("status");
  const query = status ? { status } : {};
  const inquiries = await Inquiry.find(query).populate("vehicle", "brand model slug").sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ inquiries: JSON.parse(JSON.stringify(inquiries)) });
}
