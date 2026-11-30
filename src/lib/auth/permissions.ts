import type { UserRole } from "./config";

export const rolePermissions = {
  super_admin: ["*"],
  administrator: ["vehicles:*", "customers:*", "inquiries:*", "sales:*", "invoices:*", "users:read"],
  sales_manager: ["vehicles:read", "vehicles:update", "customers:*", "inquiries:*", "sales:*", "invoices:*"],
  sales_agent: ["vehicles:read", "customers:read", "customers:create", "inquiries:*", "sales:read"],
} satisfies Record<UserRole, string[]>;

export function hasPermission(role: UserRole, permission: string): boolean {
  const permissions = rolePermissions[role];
  if (permissions.includes("*")) return true;

  const [entity] = permission.split(":");
  return permissions.includes(permission) || permissions.includes(`${entity}:*`);
}
