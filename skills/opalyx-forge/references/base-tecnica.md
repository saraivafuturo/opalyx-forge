# Fase 2: base técnica

## Stack

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind 4, Supabase, Zod, Vitest, ESLint com fronteiras, Vercel. Antes de escrever código Next, leia o guia em `node_modules/next/dist/docs/`: a versão instalada pode ser mais nova que o seu conhecimento.

## Pastas

```
app/                      telas e rotas; só monta e chama serviços
  (app)/                  área logada da empresa
  admin/                  painel do dono da plataforma
  api/jobs/               tarefas agendadas
  api/webhooks/           avisos dos provedores
src/lib/                  o que todos usam: auth, authz, dinheiro, datas, supabase
src/ui/                   componentes visuais, sem regra de negócio
src/modules/<nome>/       domain/ (regra pura), service/ (banco), index.ts (porta de entrada)
src/integrations/<nome>/  um adaptador por provedor, mais o mock
supabase/migrations/      esquema, RLS e regras
supabase/tests/database/  testes pgTAP
.ai/                      memória do projeto
```

O lint barra import fora dessas fronteiras. Isso mantém cada módulo pequeno o bastante para um agente entender sem ler o projeto todo. Componente de navegador não importa o `index.ts` de um módulo, porque ele puxa código de servidor: constantes que os dois usam ficam em `src/lib`.

## Depois de aplicar a base

1. `npm run check` e `npm run db:test:local` passam antes de qualquer mudança.
2. A tabela-molde é `clientes`. Se o domínio tem clientes, fique com ela e acrescente os campos. Se não tem, renomeie para o primeiro cadastro na migration, no teste e em `matrix.ts`.
3. Ajuste os papéis se `dono`, `gerente` e `operador` não servirem: o enum em `*_helpers.sql`, os seeds em `*_nucleo.sql` e `*_clientes.sql`, `matrix.ts`, os dois testes pgTAP e a expressão de `authz-espelho-sql.test.ts`. O papel `dono` é usado por funções do núcleo: mantenha-o.
4. Rode `npx supabase init` para criar o `config.toml`.
5. Preencha `AGENTS.md` e `.ai/START_HERE.md`, e leve as regras do escopo para `BUSINESS_RULES.md`.
6. Primeiro commit. Confira antes `git config user.name` e `user.email`: sem eles o `create-next-app` não cria o repositório. Nesse caso peça os dados ao dono e rode `git init -b main`. Repositório no GitHub **privado**, com autorização do dono: `gh repo create <nome> --private --source . --push`.

## Primeira fatia: acesso

A base tem o banco do acesso, não as telas. Construa nesta ordem:

1. **Clients do Supabase** com `@supabase/ssr`: navegador, servidor (sessão do usuário) e um de serviço que exige escrever o motivo de cada uso.
2. **`proxy.ts`** na raiz (o antigo middleware) para renovar a sessão e mandar ao login. Deixe `api/jobs` e `api/webhooks` fora do matcher: eles têm autenticação própria.
3. **Login** por senha ou link mágico, com o destino saneado por `sanitizeNextPath`.
4. **Convite** em `/convite/[token]`: o token vai no link, e o banco guarda só o hash. Aceitar chama `accept_invitation` com o client de serviço.
5. **Empresa ativa** em `app_metadata.org_id`, gravada só pelo servidor. É de lá que a RLS tira a empresa. Depois de gravar, renove a sessão, senão o token antigo continua valendo.
6. **Guardas** `requireOrg` e `requirePermission`, chamadas no começo de toda página e ação. Verifique a sessão com `getClaims()` ou `getUser()`. `getSession()` não verifica nada.
7. **Script `org:create`** que chama `criar_empresa` e imprime o link do convite do primeiro dono.

O `create-next-app` atual liga Cache Components: telas que leem cookies precisam de `<Suspense>`. Veja o guia da versão instalada antes de desligar.
