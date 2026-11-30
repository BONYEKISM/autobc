import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { Customer } from "@/models";

const customerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().optional().or(z.literal("")),
  phone: z.string().trim().min(5).max(40),
  whatsapp: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  taxId: z.string().trim().max(100).optional().or(z.literal("")),
  status: z.enum(["lead", "active", "inactive", "blacklisted"]).default("lead"),
  notes: z.string().max(5000).optional(),
});

export async function GET(request: NextRequest) {
  const permission = await requirePermission("customers:read");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  await connectToDatabase();
  const search = request.nextUrl.searchParams.get("search")?.trim();
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(request.nextUrl.searchParams.get("limit")) || 20));
  const query = search ? { $text: { $search: search } } : {};
  const [customers, total] = await Promise.all([
    Customer.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Customer.countDocuments(query),
  ]);
  return NextResponse.json({ customers: JSON.parse(JSON.stringify(customers)), pagination: { page, limit, total } });
}

export async function POST(request: NextRequest) {
  const permission = await requirePermission("customers:create");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const parsed = customerSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid customer", issues: parsed.error.flatten() }, { status: 400 });

  await connectToDatabase();
  const customer = await Customer.create({
    ...parsed.data,
    email: parsed.data.email || undefined,
  });
  return NextResponse.json({ id: String(customer._id) }, { status: 201 });
}
