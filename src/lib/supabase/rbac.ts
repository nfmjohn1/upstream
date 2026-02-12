import type { UserRole } from "@/types/database";

/**
 * Role hierarchy — higher index = more permissions.
 * Used for "at least this role" checks.
 */
const ROLE_HIERARCHY: UserRole[] = [
  "kitchen",
  "guide",
  "front_desk",
  "manager",
  "owner",
];

/**
 * Permission definitions per role.
 * Each role has a set of permitted actions.
 */
const ROLE_PERMISSIONS: Record<UserRole, Set<string>> = {
  owner: new Set([
    "manage_lodge",
    "manage_billing",
    "manage_staff",
    "manage_bookings",
    "manage_guests",
    "manage_rooms",
    "manage_guides",
    "manage_equipment",
    "manage_waters",
    "manage_packages",
    "view_reports",
    "view_financials",
    "manage_communications",
    "manage_settings",
  ]),
  manager: new Set([
    "manage_staff",
    "manage_bookings",
    "manage_guests",
    "manage_rooms",
    "manage_guides",
    "manage_equipment",
    "manage_waters",
    "manage_packages",
    "view_reports",
    "view_financials",
    "manage_communications",
  ]),
  front_desk: new Set([
    "manage_bookings",
    "manage_guests",
    "view_rooms",
    "view_guides",
    "manage_communications",
  ]),
  guide: new Set([
    "view_own_schedule",
    "manage_own_availability",
    "view_trip_details",
    "view_guests",
  ]),
  kitchen: new Set([
    "view_dietary_reports",
    "view_meal_counts",
  ]),
};

/**
 * Check if a role has a specific permission.
 */
export function hasPermission(role: UserRole, permission: string): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

/**
 * Check if a role meets the minimum required role level.
 */
export function hasMinRole(role: UserRole, minRole: UserRole): boolean {
  const roleIndex = ROLE_HIERARCHY.indexOf(role);
  const minIndex = ROLE_HIERARCHY.indexOf(minRole);
  return roleIndex >= minIndex;
}

/**
 * Get all permissions for a role.
 */
export function getPermissions(role: UserRole): string[] {
  return Array.from(ROLE_PERMISSIONS[role] ?? []);
}

/**
 * Navigation items visible per role.
 */
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  requiredRole?: UserRole;
  requiredPermission?: string;
}

export function filterNavForRole(items: NavItem[], role: UserRole): NavItem[] {
  return items.filter((item) => {
    if (item.requiredRole && !hasMinRole(role, item.requiredRole)) {
      return false;
    }
    if (item.requiredPermission && !hasPermission(role, item.requiredPermission)) {
      return false;
    }
    return true;
  });
}
