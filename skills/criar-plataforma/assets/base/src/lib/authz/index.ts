import { ROLE_PERMISSIONS, type Permission, type Role } from "./matrix";

export { PERMISSIONS, ROLE_PERMISSIONS, ROLES } from "./matrix";
export type { Permission, Role } from "./matrix";

export function can(role: Role, permission: Permission): boolean {
  const granted = ROLE_PERMISSIONS[role] as readonly Permission[] | undefined;
  return granted !== undefined && granted.includes(permission);
}
