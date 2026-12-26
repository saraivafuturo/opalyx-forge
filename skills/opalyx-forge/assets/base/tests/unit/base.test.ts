import { describe, expect, it } from "vitest";

import { sanitizeNextPath } from "@/lib/auth/next-path";
import { formatCentavos, percentOf } from "@/lib/money";

describe("dinheiro em centavos", () => {
  it("formata e recusa valor quebrado", () => {
    expect(formatCentavos(123456)).toBe("R$\u00A01.234,56");
    expect(() => formatCentavos(10.5)).toThrow(RangeError);
  });
  it("arredonda para o par quando cai no meio do centavo", () => {
    expect(percentOf(500, 250)).toBe(12);
    expect(percentOf(540, 250)).toBe(14);
  });
});

describe("destino depois do login", () => {
  it.each(["//evil.com", "/\\evil.com", "https://evil.com", "/\t/evil.com", null])("recusa %s", (v) => {
    expect(sanitizeNextPath(v)).toBe("/painel");
  });
  it("aceita caminho do próprio app", () => expect(sanitizeNextPath("/clientes?p=2")).toBe("/clientes?p=2"));
});
