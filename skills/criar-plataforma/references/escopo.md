# Fase 1: escopo

Crie a pasta do projeto só na fase 2. Até lá, escreva o escopo e a ADR-001 numa pasta `rascunho/` ao lado e, com a base aplicada, leve-os para `docs/mvp-escopo.md` e `.ai/decisions/ADR-001-produto-e-stack.md`.

## Conversa inicial

Leve hipóteses e peça correção, em vez de um questionário. Faça uma pergunta por vez e pare quando souber:

1. Quem paga? (a empresa, não o usuário final dela)
2. Que trabalho se repete e hoje é feito em planilha, caderno ou WhatsApp?
3. Onde o cliente perde dinheiro ou tempo nesse trabalho?
4. Quem usa no dia a dia, em qual aparelho e com qual permissão?
5. O dinheiro passa pela plataforma ou só é registrado nela?
6. O que o dono já tem: nome, domínio, primeiro cliente, contas de pagamento?

## Pesquisa

Analise a fundo os produtos de referência do setor por fontes públicas: site, central de ajuda, vídeos, avaliações e um teste legítimo. Anote funcionalidades, faixa de preço e reclamações recorrentes, porque a reclamação é onde se ganha. Copie só a ideia da funcionalidade. Material bruto de terceiros fica em `research/**/raw/`, que o Git ignora.

## `docs/mvp-escopo.md`

```markdown
# <Produto>: escopo do MVP

<Uma frase: o que é, para quem, quem paga.>

## Princípio
O valor central é <ciclo>. O que não serve a ele vai para o backlog.

## Módulos do MVP
| Módulo | Entrega | O que faz melhor que hoje |

## Papéis
| Papel | Pode | Não pode |

## Esboço do banco
tabela(campos principais)   -- regra que o banco garante

## Regras que não podem falhar
1. ...

## Fora do MVP
- <item>: <por quê>

## Depende do dono
- ...
```

Escreva as "regras que não podem falhar" com cuidado: viram constraint, trigger e teste, e depois `BUSINESS_RULES.md`. Exemplos: um horário não recebe dois agendamentos; a mensalidade do mês é gerada uma vez só; a empresa sempre tem um dono ativo.

## ADR-001

Registre produto, público, modelo de receita, stack, base e o que ficou de fora, com alternativas consideradas. Preço, prazo de teste e bloqueio por atraso são decisões do dono: sem resposta, marque "a definir". Nunca invente.

## Aprovação

Mostre ao dono o princípio, os módulos e o que ficou fora. Só siga com o "sim". Mudar aqui custa minutos; depois custa migrations.
