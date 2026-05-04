/**
 * Pure access rules (AuthZ) isolated from DB logic.
 * These functions return true if the user can perform the action, false otherwise.
 */

export const Role = {
  ADMIN: 'admin',
  MEMBER: 'member',
} as const;

export type RoleType = typeof Role[keyof typeof Role];

export function canAccessProject(userRole?: string): boolean {
  return [Role.ADMIN, Role.MEMBER].includes(userRole as any);
}

export function canAccessAdminDashboard(userRole?: string): boolean {
  return userRole === Role.ADMIN;
}

export function canEditConfig(userRole?: string): boolean {
  return userRole === Role.ADMIN;
}

export function canChat(userRole?: string): boolean {
  return [Role.ADMIN, Role.MEMBER].includes(userRole as any);
}
