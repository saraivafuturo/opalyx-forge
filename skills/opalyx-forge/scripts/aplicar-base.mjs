#!/usr/bin/env node
// Copia assets/base para um projeto Next.js recém-criado e cria a memória .ai/ (Node 20+, sem dependências).
// Uso: node aplicar-base.mjs <pasta-do-projeto> [--substituir]
// Sem --substituir, arquivo que já existe fica como está e é listado no fim. Use --substituir só em projeto recém-criado.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = join(AQUI, "..", "assets", "base");
const substituir = process.argv.includes("--substituir");
const alvo = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!alvo) {
  console.error("uso: node aplicar-base.mjs <pasta-do-projeto> [--substituir]");
  process.exit(1);
}
const destino = resolve(alvo);
const pkgPath = join(destino, "package.json");
if (!existsSync(pkgPath)) {
  console.error(`${destino} não tem package.json: crie o projeto Next.js antes (references/base-tecnica.md).`);
  process.exit(1);
}

const NOMES = { "env.example": ".env.example", gitignore: ".gitignore" };
const mantidos = [];
let copiados = 0;
function gravar(rel, conteudo) {
  const para = join(destino, rel);
  // O Next mantém um bloco próprio no AGENTS.md: ele vai para o fim do nosso.
  if (rel === "AGENTS.md" && existsSync(para)) {
    const bloco = /<!-- BEGIN:nextjs-agent-rules -->[\s\S]*?<!-- END:nextjs-agent-rules -->/.exec(readFileSync(para, "utf8"));
    if (bloco) conteudo += `\n${bloco[0]}\n`;
  }
  if (existsSync(para) && !substituir) return void mantidos.push(rel);
  mkdirSync(dirname(para), { recursive: true });
  writeFileSync(para, conteudo);
  copiados++;
}

for (const e of readdirSync(BASE, { recursive: true, withFileTypes: true })) {
  if (!e.isFile()) continue;
  const origem = join(e.parentPath, e.name);
  const rel = relative(BASE, origem);
  gravar(NOMES[rel] ?? rel, readFileSync(origem, "utf8").replaceAll("{{PROJETO}}", basename(destino)));
}
copyFileSync(join(AQUI, "memoria.mjs"), join(destino, "scripts", "memoria.mjs"));

const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
pkg.scripts = {
  ...pkg.scripts,
  typecheck: "next typegen && tsc --noEmit",
  test: "vitest run",
  check: "npm run typecheck && npm run lint && npm test && npm run build",
  "db:push": "supabase db push",
  "db:test": "supabase test db",
  "db:test:local": "node scripts/pgtap-pglite.mjs",
};
// Faixas testadas juntas em 12/2026. ESLint fica na 9: o eslint-plugin-jsx-a11y ainda não aceita a 10.
pkg.dependencies = { ...pkg.dependencies, "@supabase/ssr": "^0.12.5", "@supabase/supabase-js": "^2.112.4", zod: "^4.4.3" };
pkg.devDependencies = {
  ...pkg.devDependencies,
  "@electric-sql/pglite": "^0.5.10",
  "@types/node": "^24",
  eslint: "^9",
  "eslint-plugin-boundaries": "^7.2.0",
  "eslint-plugin-jsx-a11y": "^6.10.2",
  supabase: "2.118.0",
  vitest: "^4.1.11",
};
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

// "@/..." aponta para src/, com app/ na raiz.
const tsPath = join(destino, "tsconfig.json");
const ts = JSON.parse(readFileSync(tsPath, "utf8"));
ts.compilerOptions.paths = { ...ts.compilerOptions.paths, "@/*": ["./src/*"] };
writeFileSync(tsPath, `${JSON.stringify(ts, null, 2)}\n`);

const layout = join(destino, "app", "layout.tsx");
if (substituir && existsSync(layout)) {
  const texto = readFileSync(layout, "utf8");
  writeFileSync(layout, texto.replace('lang="en"', 'lang="pt-BR"').replace("Create Next App", basename(destino)));
}

const r = spawnSync(process.execPath, [join(destino, "scripts", "memoria.mjs"), "init"], { cwd: destino, stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);

console.log(`${copiados} arquivo(s) da base copiados para ${destino}`);
console.log("Agora rode: npm install");
if (mantidos.length) console.log(`Já existiam e ficaram como estavam:\n  ${mantidos.join("\n  ")}`);
