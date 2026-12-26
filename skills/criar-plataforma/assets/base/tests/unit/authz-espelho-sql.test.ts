import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { ROLES, ROLE_PERMISSIONS } from "@/lib/authz";

describe("matriz de permissões × banco", () => {
  it("o seed de role_permissions (em todas as migrations) espelha src/lib/authz/matrix.ts", () => {
    // Todas as migrations, em ordem: uma permissão semeada numa migration futura também precisa estar na matriz.
    const pasta = "supabase/migrations";
    const sql = readdirSync(pasta)
      .filter((f) => f.endsWith(".sql"))
      .sort()
      .map((f) => readFileSync(`${pasta}/${f}`, "utf8"))
      .join("\n");
    const noBanco = [...sql.matchAll(/\('(dono|gerente|operador)',\s*'([a-z]+\.[a-z]+)'\)/g)]
      .map((m) => `${m[1]}:${m[2]}`)
      .sort();
    const noCodigo = ROLES.flatMap((r) => ROLE_PERMISSIONS[r].map((p) => `${r}:${p}`)).sort();
    expect(noBanco).toEqual(noCodigo);
  });
});
