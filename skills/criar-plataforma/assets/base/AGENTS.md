# AGENTS.md — {{PROJETO}}

(Uma frase: o que é o produto, para quem e o que resolve.) Next.js + Supabase. Comece por `.ai/START_HERE.md`.

## Convenções

- Toda tabela de empresa tem `organization_id`, RLS e teste de isolamento. Molde: a migration `*_clientes.sql`.
- Escrita só no servidor (Server Actions), com o client da sessão, para a RLS valer. Service role só com motivo escrito.
- Fronteiras (o lint barra o resto): `app/` importa `src/lib`, `src/ui` e `src/modules/<x>/index.ts`.
- Permissão nova entra em `src/lib/authz/matrix.ts` e no seed de `role_permissions` de uma migration.
- Regra que não pode falhar mora no banco (constraint, EXCLUDE, trigger), não só na tela.
- Dinheiro em centavos inteiros (`src/lib/money.ts`), percentual em pontos-base, datas no fuso de São Paulo, textos em pt-BR.
- Integração externa sempre atrás de interface, com mock (`src/integrations/`).
- Antes de commit: `npm run check`. Mexeu em migration: também `npm run db:test:local`.

## Memória

A memória do projeto está em `.ai/` e vale mais que a conversa. Instrução nova do dono vence, mas precisa ser escrita lá antes de a sessão acabar.

**Antes de qualquer tarefa:** `.ai/START_HERE.md`, `.ai/CURRENT_STATE.md` e, se for "continue", o handoff mais recente.

**Depois de trabalho relevante:** testes, `CURRENT_STATE.md`, ADR se houve decisão (`node scripts/memoria.mjs adr <assunto>`), handoff se alguém vai continuar (`node scripts/memoria.mjs handoff <agente> <assunto>`) e commit da memória junto do código. Nunca grave segredos.
