# Ferramentas

Instale o necessário para a fase em que está. Preços e planos mudam: confira no site antes de recomendar gasto.

## Essenciais

| Ferramenta | Para quê | Como obter |
|---|---|---|
| Node.js 24 | roda tudo | nodejs.org |
| Git e GitHub CLI (`gh`) | código, PR e CI | git-scm.com e cli.github.com |
| Claude Code | agente principal | claude.com/claude-code |
| Supabase | Postgres, login, arquivos | supabase.com |
| Vercel | hospedagem e tarefas agendadas | vercel.com |

O plano gratuito da Vercel é para uso não comercial. Produto com cliente pagante exige plano pago.

Outros agentes (Codex, opencode, Antigravity) trabalham no mesmo repositório porque leem `AGENTS.md`. Não coloque dois agentes na mesma pasta ao mesmo tempo: use uma `git worktree` por tarefa.

## Skills e plugins do Claude Code

São projetos de terceiros, cada um com a própria licença. Leia o que vai instalar.

**Processo** (plugins, dentro do Claude Code):

```
/plugin install superpowers@claude-plugins-official
/plugin marketplace add DietrichGebert/ponytail
/plugin install ponytail@ponytail
/plugin install vercel@claude-plugins-official
```

- **superpowers**: planejamento, teste antes do código, depuração e revisão.
- **ponytail**: menor mudança que resolve por inteiro. Segura o excesso de código.
- **vercel**: publicação, variáveis e diagnóstico.

**Interface e domínio** (terminal):

```
npx skills add Leonxlnx/taste-skill --skill design-taste-frontend -g
npx skills add Jakubantalik/transitions.dev -g
npx skills add mattpocock/skills --skill grilling --skill domain-modeling -g
```

- **design-taste-frontend**: direção visual e conferência no navegador.
- **transitions.dev**: animações prontas numa escala única.
- **grilling** e **domain-modeling**: questionam o plano e fixam o vocabulário.
- **React Bits** (reactbits.dev): componentes animados, instalados um a um com `npx shadcn@latest add @react-bits/<Nome>-TS-TW`.

**Grafo do código** (opcional, útil quando o projeto cresce): `uv tool install graphifyy`, depois `graphify update .`. Responde "quem usa isto?" sem abrir dezenas de arquivos.

Nada disso é obrigatório. Sem uma ferramenta, faça a etapa à mão e siga.

## Serviços por necessidade

| Necessidade | Usado neste método | Observação |
|---|---|---|
| Pix e assinatura do SaaS | Woovi | uma conta, da plataforma |
| Cobrança feita pelo cliente da plataforma | Mercado Pago | cada empresa conecta a própria conta |
| WhatsApp | UAZAPI | não é a API oficial: há risco de bloqueio do número. A alternativa oficial é a WhatsApp Cloud API |
| E-mail transacional | Resend | exige domínio verificado |
| CEP | ViaCEP | gratuito |
| IA no produto | API da Anthropic | nasce desligada e com teto de custo |

## Windows

- Se um antivírus intercepta TLS, o Node falha em `fetch` e `npm`. Rode com `NODE_OPTIONS=--use-system-ca`.
- Docker não é necessário: `npm run db:test:local` testa o banco em memória.
