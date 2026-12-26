/**
 * Dinheiro na plataforma: SEMPRE centavos como inteiro (`number` com
 * `Number.isSafeInteger`). Nunca usar float para valores monetários.
 *
 * Qualquer valor não-inteiro, fora da faixa segura ou overflow em operação
 * aritmética lança erro — falhar alto é melhor que corromper dinheiro.
 */

const NBSP = "\u00A0";

function assertSafeIntegerCents(value: number, context: string): void {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new RangeError(
      `${context}: valor em centavos deve ser um inteiro seguro (recebido: ${String(value)})`,
    );
  }
}

/**
 * Formata centavos como moeda pt-BR: 123456 → "R$ 1.234,56".
 * O separador entre "R$" e o número é um espaço não separável (U+00A0),
 * como no Intl.NumberFormat pt-BR (evita quebra de linha no meio do valor).
 * Negativos: -1000 → "-R$ 10,00".
 */
export function formatCentavos(cents: number): string {
  assertSafeIntegerCents(cents, "formatCentavos");
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const reais = Math.floor(abs / 100);
  const rest = abs % 100;
  const intPart = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}R$${NBSP}${intPart},${String(rest).padStart(2, "0")}`;
}

/**
 * Percentual de um valor em centavos, expresso em basis points
 * (1 bps = 0,01%; 10000 bps = 100%). Ex.: percentOf(10000, 250) → 250 (2,5%).
 *
 * Arredondamento: half-even ("arredondamento do banqueiro") — quando o
 * resultado exato cai no meio (resto exatamente 0,5 centavo), arredonda para
 * o inteiro PAR mais próximo. Ex.: 12,5 → 12; 13,5 → 14. Isso elimina o viés
 * sistemático para cima do half-up em somas de muitas parcelas.
 *
 * Internamente usa BigInt: cents * bps pode estourar a faixa segura de
 * `number` mesmo com operandos válidos. Lança se o resultado final não
 * couber em inteiro seguro.
 */
export function percentOf(cents: number, bps: number): number {
  assertSafeIntegerCents(cents, "percentOf (cents)");
  assertSafeIntegerCents(bps, "percentOf (bps)");

  const ZERO = BigInt(0);
  const TWO = BigInt(2);
  const DIVISOR = BigInt(10000);

  const product = BigInt(cents) * BigInt(bps);
  let quotient = product / DIVISOR; // trunca em direção a zero
  const remainder = product % DIVISOR; // mesmo sinal do produto
  const sign = product < ZERO ? BigInt(-1) : BigInt(1);
  const absRemainder = remainder < ZERO ? -remainder : remainder;
  const doubled = absRemainder * TWO;

  if (doubled > DIVISOR || (doubled === DIVISOR && quotient % TWO !== ZERO)) {
    quotient += sign;
  }

  const result = Number(quotient);
  if (!Number.isSafeInteger(result)) {
    throw new RangeError("percentOf: overflow — resultado fora da faixa segura de inteiros");
  }
  return result;
}
