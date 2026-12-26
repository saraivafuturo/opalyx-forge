/**
 * O destino pós-login (`?next=`), saneado: só caminho ABSOLUTO do próprio app.
 * `//evil.com` e `/\evil.com` viram redirect externo em alguns navegadores —
 * por isso a barra seguinte é recusada. Tab e quebra de linha (`/<TAB>/evil.com`)
 * também: o parser de URL do WHATWG os descarta e o caminho vira `//evil.com`.
 * Por isso qualquer caractere de controle, espaço ou barra invertida, em
 * QUALQUER posição, derruba o valor. Fora disso, o padrão é o painel.
 */
const CAMINHO_SEGURO = /^\/(?![/\\])[^\x00-\x20\x7f\\]*$/;

export function sanitizeNextPath(
  value: unknown,
  fallback = "/painel",
): string {
  return typeof value === "string" && CAMINHO_SEGURO.test(value)
    ? value
    : fallback;
}
