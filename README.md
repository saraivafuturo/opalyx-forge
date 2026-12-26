# Opalyx Forge

**Da ideia ao SaaS no ar com agentes de IA.**

Uma skill para agentes de IA que leva um SaaS da ideia ao primeiro cliente. É a maneira de construir plataformas que a [Opalyx](https://opalyx.online) desenvolveu, trabalhando com Claude Code e sem equipe de engenharia, escrita para outras pessoas replicarem. Não é uma coletânea de boas práticas: só entra o que é usado nos produtos da casa.

Você diz o que quer criar. O agente conduz o escopo, monta a base, entrega função por função com testes, revisa o próprio trabalho e deixa tudo pronto para publicar. Você decide produto, dinheiro e marca.

## Instalar

Com [Node.js](https://nodejs.org) 24 e [Claude Code](https://claude.com/claude-code):

```
npx skills add saraivafuturo/opalyx-forge -g
```

O mesmo comando instala em outros agentes que leem skills, como o Codex. Para instalar à mão, copie `skills/opalyx-forge` para `~/.claude/skills/`.

## Usar

Abra o agente numa pasta vazia e peça:

> Quero criar um sistema para barbearias, com agenda e comissão dos barbeiros.

Para retomar outro dia, abra a pasta do projeto e diga "continue". O estado fica salvo em `.ai/`.

No Claude Code também dá para chamar com `/opalyx-forge`.

## O caminho

| Fase | O que sai |
|---|---|
| 1. Escopo | documento do MVP e primeira decisão registrada |
| 2. Base | projeto com empresas, papéis, isolamento e testes |
| 3. Fatias | uma função completa por vez, do banco à tela |
| 4. Revisão | falhas procuradas de propósito, confirmadas e corrigidas |
| 5. Visual | identidade própria, conferida no celular |
| 6. Painel do dono | gestão de clientes e pessoas do seu SaaS |
| 7. Publicação | domínio, login e tarefas agendadas no ar |
| 8. Integrações | Pix, WhatsApp e mensalidade |
| 9. Operação | rotina, incidentes e memória |

## O que vem na base

- Postgres multiempresa com RLS: empresas, membros, convites, papéis, permissões e auditoria.
- Tabela-molde e testes que provam que uma empresa não acessa a outra.
- Testes de banco sem Docker, com PGlite.
- Lint que impede um módulo de invadir o outro, e CI no GitHub Actions.
- Memória do projeto em `.ai/`, para qualquer agente continuar de onde o anterior parou.

As telas não vêm prontas. O agente as constrói para o seu produto.

## Ferramentas

Next.js, React, TypeScript, Tailwind, Supabase, Vercel, Vitest, Woovi, Mercado Pago, UAZAPI, Resend, e as skills superpowers, ponytail, Taste e transitions.dev. A lista completa, com o papel de cada uma e o que é opcional, está em [ferramentas.md](skills/opalyx-forge/references/ferramentas.md).

São serviços e projetos de terceiros, com licenças e preços próprios. Este repositório não tem vínculo com eles.

## Limites

- Foi feito para SaaS vendido a empresas no Brasil.
- Regra jurídica, fiscal e de privacidade precisa de um profissional.
- O agente erra. Revise antes de publicar, sobretudo o que mexe com dinheiro e dados pessoais.

## Contribuir

Abra uma issue contando o que você tentou e onde o método falhou. O método só muda quando a Opalyx adota a mudança nos próprios produtos.

## Licença

[MIT](LICENSE). Criado por Tiago Saraiva, da Opalyx.
