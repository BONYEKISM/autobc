import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db/mongodb";
import { requirePermission } from "@/lib/auth/require-admin";
import { Inquiry } from "@/models";

const updateSchema = z.object({
  status: z.enum(["new", "contacted", "qualified", "won", "lost", "closed", "spam"]).optional(),
  assignedTo: z.string().optional(),
  internalNotes: z.string().max(5000).optional(),
  followUpAt: z.string().datetime().optional().or(z.literal("")),
});

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const permission = await requirePermission("inquiries:update");
  if (!permission.authorized) return NextResponse.json({ error: "Forbidden" }, { status: permission.status });

  const { id } = await context.params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid inquiry update", issues: parsed.error.flatten() }, { status: 400 });

  await connectToDatabase();
  const data = {
    ...parsed.data,
    assignedTo: parsed.data.assignedTo || undefined,
    followUpAt: parsed.data.followUpAt || undefined,
  };
  const inquiry = await Inquiry.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
  if (!inquiry) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  return NextResponse.json({ id: String(inquiry._id) });
}
