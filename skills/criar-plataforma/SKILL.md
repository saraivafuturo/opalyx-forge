---
name: criar-plataforma
description: >-
  Método completo para criar uma plataforma SaaS do zero até o primeiro cliente, trabalhando com agentes de IA:
  escopo, base multiempresa em Next.js e Supabase, entrega por fatias com testes, revisão adversarial, painel do dono,
  Pix, WhatsApp, publicação na Vercel e memória do projeto. Use sempre que alguém quiser criar, começar, planejar ou
  estruturar um SaaS, sistema, plataforma, painel, ERP, CRM ou app para empresas ("quero criar um sistema para
  barbearias", "tenho uma ideia de SaaS", "monta a base do projeto", "por onde começo"), e também para continuar um
  projeto que tenha a pasta .ai/ criada por este método, mesmo sem citar a skill. Não use para landing page isolada,
  site institucional ou ajuste pontual num projeto que não segue este método.
---

# Criar plataforma

Este é o método usado na Opalyx para levar um SaaS da ideia ao ar com uma pessoa dirigindo e agentes de IA construindo.
Ele se apoia em três ideias:

1. **O banco garante o que não pode falhar.** Isolamento entre empresas, dinheiro e regras críticas ficam no Postgres. Uma tela com bug não vaza dado nem cobra duas vezes.
2. **Fatias finas, inteiras e testadas.** Cada entrega vai da migration à tela e termina em commit. Nada fica "quase pronto" em cinco lugares.
3. **O que não está escrito não existe.** O próximo agente não viu esta conversa. Estado, decisões e regras vivem em `.ai/`, junto do código.

## Como trabalhar com o dono

O dono decide produto, dinheiro e marca. O agente decide o resto e segue.

- Pergunte só o que muda o rumo e não dá para descobrir sozinho. No reversível, escolha, registre e continue.
- Pare e peça autorização antes de: gastar dinheiro, criar conta, apagar dado, mexer em produção, publicar algo ou falar com cliente.
- Senha, chave e token são digitados pelo dono no painel do serviço. O agente trabalha com o **nome** da variável.
- O que depende do dono vai para `.ai/NEEDS_OWNER_DECISION.md`, e o trabalho segue no que não depende.
- Respostas curtas, na língua do dono, com o que mudou para quem usa e o que não foi conferido.

## Descubra em que fase está

Existe `.ai/START_HERE.md`? Leia-o, depois `CURRENT_STATE.md` e o handoff mais recente, e retome dali. Não existe? Comece na fase 1. Leia a referência de uma fase só quando chegar nela.

| Fase | Termina quando | Leia |
|---|---|---|
| 1. Escopo | o dono aprovou o escopo e a ADR-001 | [escopo.md](references/escopo.md) |
| 2. Base | a base passa em todas as checagens e está no GitHub | [ferramentas.md](references/ferramentas.md), [base-tecnica.md](references/base-tecnica.md) |
| 3. Fatias | o ciclo central funciona de ponta a ponta | [fatias.md](references/fatias.md), [banco.md](references/banco.md) |
| 4. Revisão | uma rodada nova não acha nada grave | [revisao.md](references/revisao.md) |
| 5. Visual | identidade aplicada e telas conferidas no celular | [visual.md](references/visual.md) |
| 6. Painel do dono | o dono administra empresas e pessoas sem abrir o banco | [painel-do-dono.md](references/painel-do-dono.md) |
| 7. Publicação | um usuário de teste usa o fluxo central em produção | [publicacao.md](references/publicacao.md) |
| 8. Integrações e cobrança | um pagamento real foi conciliado sozinho | [integracoes.md](references/integracoes.md) |
| 9. Operação | há cliente usando e rotina de manutenção | [memoria.md](references/memoria.md) |

Se o escopo pedir saldo pré-pago, comissão, marca própria, link público, PWA, PDF, planilha, comando em aparelho ou API para terceiros, leia a seção correspondente de [recursos.md](references/recursos.md) antes da spec.

A ordem tem motivo. Integração real vem tarde porque depende de conta, contrato e credencial: até lá, um mock atrás da mesma interface deixa o produto andar. O visual vem depois do ciclo central para não polir tela que vai mudar. Se o dono pedir outra ordem, siga a dele e registre.

## Fase 1: escopo

Produza `docs/mvp-escopo.md` e a ADR-001 antes de criar código. O coração é responder em uma frase: **qual ciclo o cliente repete toda semana e pagaria para não fazer na mão?** O que não serve a esse ciclo vai para o backlog, escrito, para ninguém rediscutir.

## Fase 2: base

Crie o projeto Next.js, aplique a base deste repositório e instale:

```
npx create-next-app@16 <nome> --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes
node <pasta-desta-skill>/scripts/aplicar-base.mjs <nome> --substituir
cd <nome>
npm install
npm run check
npm run db:test:local
```

`--substituir` troca arquivos existentes: use só em projeto recém-criado. A base traz empresas, membros, convites, papéis, permissões, auditoria, RLS, uma tabela-molde, testes de isolamento, lint de fronteiras, CI e a memória `.ai/`. Não traz telas de login nem painel: são as primeiras fatias.

## Fase 3: fatias

Cada fatia segue a mesma sequência: spec curta → migration com RLS → teste de banco → regra pura com teste → serviço → Server Action → tela → checagens → memória → commit. A ordem usual é acesso, cadastros, ciclo central, dinheiro lançado à mão, relatórios, painel inicial.

## Fases 4 a 9

Siga as referências da tabela. Dois pontos que costumam ser pulados e fazem falta depois:

- **Revisão adversarial (fase 4).** Quem escreveu o código não enxerga os próprios furos. Revise com contexto limpo, confirme cada achado reproduzindo e corrija com teste que falhava antes.
- **Painel do dono (fase 6).** Faz parte da primeira versão. Sem ele, cada cliente novo vira um comando no banco.

## Regras que valem sempre

- Toda tabela de empresa nasce com `organization_id`, RLS, grants explícitos e teste de isolamento, na mesma migration e no mesmo commit.
- Dinheiro em centavos inteiros, percentual em pontos-base, "hoje" no fuso do negócio.
- Migration aplicada em ambiente compartilhado não se edita: cria-se outra. Migration nunca roda por CI nem sem autorização.
- Webhook confere a autenticação, é idempotente pelo id do evento e nunca registra o corpo em log.
- Segredo fica no ambiente. Teste e documentação usam dados fictícios.
- Referência de mercado inspira **funcionalidade**. Código, marca, texto e dado de terceiros ficam fora.
- "Pronto" é o que foi executado e conferido. O que não foi testado é dito com todas as letras.

## Fim de cada sessão

Rode as checagens, atualize `CURRENT_STATE.md`, registre decisão em ADR, escreva handoff se ficou algo aberto e commite a memória junto do código. `node scripts/memoria.mjs check` aponta o que faltou. Depois diga ao dono, em poucas linhas, o que mudou, o que não foi conferido e a única próxima decisão dele, se houver.

## Adaptação

Os padrões daqui são do Brasil: pt-BR, fuso de São Paulo, Pix, WhatsApp, LGPD, servidor em São Paulo. Se o público for outro, troque isso na ADR-001 e mantenha o resto. Se a pessoa já tem outra stack, o método continua valendo (escopo, fatias, revisão, memória); a base pronta é que não se aplica.
