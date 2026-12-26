export const ROLES = ["dono", "gerente", "operador"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "clientes.ver",
  "clientes.gerenciar",
  "empresa.configurar",
  "membros.gerenciar",
  "auditoria.ver",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const SO_DONO: readonly Permission[] = ["empresa.configurar", "membros.gerenciar", "auditoria.ver"];

/**
 * Espelho de public.role_permissions. Permissão nova entra aqui E no seed de uma migration:
 * tests/unit/authz-espelho-sql.test.ts quebra se os dois divergirem.
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  dono: PERMISSIONS,
  gerente: PERMISSIONS.filter((p) => !SO_DONO.includes(p)),
  operador: ["clientes.ver"],
};
