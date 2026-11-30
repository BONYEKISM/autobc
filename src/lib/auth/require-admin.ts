import { auth } from "@/lib/auth";
import { hasPermission } from "@/lib/auth/permissions";

export async function requirePermission(permission: string) {
  const session = await auth();
  if (!session?.user) return { authorized: false as const, status: 401 };
  if (!hasPermission(session.user.role, permission)) return { authorized: false as const, status: 403 };
  return { authorized: true as const, session };
}
