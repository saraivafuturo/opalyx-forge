#!/usr/bin/env node
// Memória do projeto em .ai/ (Node 20+, sem dependências).
//   init                         cria .ai/ sem sobrescrever o que existe
//   adr <assunto>                cria .ai/decisions/ADR-NNN-<assunto>.md
//   handoff <agente> <assunto>   cria .ai/handoffs/AAAA-MM-DD-HHMM-<agente>-<assunto>.md
//   incidente <assunto>          cria .ai/incidents/AAAA-MM-DD-<assunto>.md
//   check                        aponta memória atrasada em relação ao Git
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const AI = join(RAIZ, ".ai");
const PROJETO = basename(RAIZ);
const [cmd, ...args] = process.argv.slice(2);

function git(...a) {
  try {
    return execFileSync("git", ["-C", RAIZ, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}
const p2 = (n) => String(n).padStart(2, "0");
const d = new Date();
const DATA = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const HORA = `${p2(d.getHours())}${p2(d.getMinutes())}`;
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const INICIAIS = {
  "START_HERE.md": `# ${PROJETO}: comece aqui

**O que é:** (uma frase: produto, para quem, o que resolve).

**Leia nesta ordem:** 1. \`CURRENT_STATE.md\` · 2. o handoff mais recente em \`handoffs/\`, se for "continue" · 3. \`ARCHITECTURE.md\`, \`BUSINESS_RULES.md\` e \`decisions/\`, conforme a tarefa · 4. o código.

Não grave segredos aqui. O que depende do dono fica em \`NEEDS_OWNER_DECISION.md\`.
`,
  "CURRENT_STATE.md": `# Estado atual: ${PROJETO}

_Atualizado em ${DATA}. Só o que é verdade hoje; o que resolveu, apague._

## Situação
- Produção: ainda não existe

## Em andamento
- (nada)

## Bugs conhecidos e bloqueios
- (nada)

## Migrations pendentes
- (nada)

## Próximas ações
1. (preencher)
`,
  "MEMORY.md": `# Conhecimento estável: ${PROJETO}

_Stack, padrões, vocabulário do domínio e armadilhas que ninguém quer redescobrir. Estado vai em \`CURRENT_STATE.md\`._
`,
  "ARCHITECTURE.md": `# Arquitetura: ${PROJETO}

_Baseada no código. O que ainda não existe, marque como **planejado**._

| Caminho | Responsabilidade | Depende de |
|---|---|---|
`,
  "BUSINESS_RULES.md": `# Regras de negócio: ${PROJETO}

_Regras que um agente não pode mudar por acidente._

| # | Regra | Onde é imposta | Teste que protege |
|---|---|---|---|
`,
  "INFRASTRUCTURE.md": `# Infraestrutura: ${PROJETO}

_Serviços, deploy, banco, jobs e NOMES de variáveis. Nunca valores._
`,
  "SECURITY.md": `# Segurança: ${PROJETO}

_Modelo de acesso e decisões. Sem chaves, tokens ou senhas._
`,
  "NEEDS_OWNER_DECISION.md": `# Depende do dono: ${PROJETO}

| Data | Item | Por que depende do dono | O que trava |
|---|---|---|---|
`,
};

function novo(rel, texto) {
  const path = join(AI, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, texto, { flag: "wx" }); // wx: nunca sobrescreve
  console.log(path);
}
function exigir(cond, uso) {
  if (cond) return;
  console.error(`uso: node scripts/memoria.mjs ${uso}`);
  process.exit(1);
}

const comandos = {
  init() {
    for (const [rel, texto] of Object.entries(INICIAIS)) if (!existsSync(join(AI, rel))) novo(rel, texto);
    for (const pasta of ["decisions", "handoffs", "incidents", "audits", "research"]) {
      if (!existsSync(join(AI, pasta))) novo(join(pasta, ".gitkeep"), "");
    }
  },
  adr() {
    const titulo = args.join(" ");
    exigir(slug(titulo), "adr <assunto>");
    const dir = join(AI, "decisions");
    const nums = (existsSync(dir) ? readdirSync(dir) : []).map((f) => Number(/^ADR-(\d+)/.exec(f)?.[1] ?? 0));
    const n = String(Math.max(0, ...nums) + 1).padStart(3, "0");
    novo(`decisions/ADR-${n}-${slug(titulo)}.md`, `# ADR-${n}: ${titulo}

**Data:** ${DATA} · **Status:** proposta

## Contexto

## Decisão

## Motivação

## Alternativas consideradas

## Impactos
`);
  },
  handoff() {
    const [agente, ...resto] = args;
    const titulo = resto.join(" ");
    exigir(slug(agente ?? "") && slug(titulo), "handoff <agente> <assunto>");
    novo(`handoffs/${DATA}-${HORA}-${slug(agente)}-${slug(titulo)}.md`, `# Handoff: ${titulo}

**Agente:** ${agente} · **Data:** ${DATA} ${HORA} · **Branch:** ${git("branch", "--show-current") || "?"} · **Commit:** ${git("rev-parse", "--short", "HEAD") || "?"}

## Objetivo

## O que foi feito

## Decisões e descobertas

## O que falta

## Riscos

## Testes executados

## Próximo passo
`);
  },
  incidente() {
    const titulo = args.join(" ");
    exigir(slug(titulo), "incidente <assunto>");
    novo(`incidents/${DATA}-${slug(titulo)}.md`, `# Incidente: ${titulo}

**Data:** ${DATA} · **Duração:** · **Severidade:**

## O que aconteceu

## Causa raiz

## Correção

## Prevenção
`);
  },
  check() {
    const avisos = [];
    if (!existsSync(join(AI, "CURRENT_STATE.md"))) avisos.push("falta .ai/CURRENT_STATE.md: rode init");
    else {
      const ultimo = git("log", "-1", "--format=%H", "--", ".ai/CURRENT_STATE.md");
      if (!ultimo) avisos.push("CURRENT_STATE.md nunca foi commitado");
      else {
        const n = Number(git("rev-list", "--count", `${ultimo}..HEAD`, "--", ".", ":(exclude).ai"));
        if (n > 0) avisos.push(`${n} commit(s) de código depois da última atualização de CURRENT_STATE.md`);
      }
      if (git("status", "--porcelain", "--", ".ai")) avisos.push(".ai/ tem mudanças sem commit");
    }
    console.log(avisos.length ? avisos.map((a) => `!! ${a}`).join("\n") : "ok: memória em dia");
    process.exitCode = avisos.length ? 2 : 0;
  },
};

exigir(Object.hasOwn(comandos, cmd ?? ""), "<init|adr|handoff|incidente|check>");
comandos[cmd]();
