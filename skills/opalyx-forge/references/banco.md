# Banco multiempresa

## Como o isolamento funciona

O login carrega a empresa ativa em `app_metadata.org_id`, que só o servidor grava. `private.org_id()` lê esse valor, `private.current_role_in_org()` confere o vínculo ativo e `private.has_permission()` confere o papel. Cada policy combina os dois: empresa certa **e** permissão certa. Mesmo que uma tela esqueça o filtro, o banco não devolve linha de outra empresa.

## Tabela nova

Copie `*_clientes.sql` e confira:

- [ ] `organization_id not null default private.org_id()`
- [ ] `unique (organization_id, id)`, para as filhas usarem FK composta `(organization_id, pai_id)` e nunca apontarem para outra empresa
- [ ] constraints com nome, para virar mensagem amigável na tela
- [ ] índice que começa por `organization_id`
- [ ] RLS ligada, com policies de select, insert e update
- [ ] `(select private.org_id())` entre parênteses com `select`: o Postgres calcula uma vez por consulta, não por linha
- [ ] `revoke all` de `anon`, `authenticated` e `service_role`, depois `grant` só do necessário: o padrão do Supabase para tabela nova varia, e sem `grant` a tela recebe "permission denied"
- [ ] permissão nova em `matrix.ts` e no seed de `role_permissions`
- [ ] teste pgTAP: outra empresa não lê, não grava; papel sem permissão não grava; `anon` não lê

## Regras no lugar certo

| Regra | Onde |
|---|---|
| Valor válido | `check` |
| Não repetir | `unique` |
| Não sobrepor período | `exclude using gist` (exemplo abaixo) |
| Transição de estado, linha imutável | trigger |
| Gravar em várias tabelas de uma vez | função RPC `security invoker` |
| Cálculo de preço, data, ranking | função TypeScript pura, com teste |

```sql
constraint agendamentos_sem_choque exclude using gist (
  organization_id with =, profissional_id with =, tstzrange(inicio, fim, '[)') with &&
) where (status <> 'cancelado')
```

`'[)'` deixa um horário começar quando o outro termina. O `organization_id` entra na chave de todo `unique` e `exclude`: sem ele, a mensagem de erro revela que existe algo em outra empresa.

Situação que se deduz de outros dados (atrasado, ocupado, suspenso) é calculada em view ou função. Guardar uma cópia faz as duas divergirem.

## Funções

- Sempre `set search_path = ''`, nomes com schema, `revoke all ... from public` e `grant execute` só para quem precisa.
- `security definer` ignora a RLS: a conferência dentro da função é a barreira inteira. Se ela recebe o id da empresa como parâmetro, qualquer um pode passar o id de outra. Prefira tirar da sessão.
- View pública usa `with (security_invoker = true)`, senão ela vê tudo.

## Dinheiro e datas

- `bigint` em centavos, nome terminado em `_centavos`. Percentual em pontos-base, nome terminado em `_bp`.
- Cobrança recorrente tem `unique (contrato, categoria, competencia)`. Rodar a tarefa duas vezes não cobra duas.
- Pagamento não se edita nem se apaga: estorno é outro lançamento, negativo, que aponta para o original.
- Vencimento é `date`. "Hoje" vem de uma função com o fuso do negócio, porque `current_date` no servidor é UTC e vira amanhã às 21h de Brasília.

## Arquivos

Bucket privado, caminho começando pelo id da empresa, policy de leitura por essa pasta, URL assinada de poucos minutos.

## Migrations

- Arquivo com data e hora no nome, um assunto por arquivo.
- Aplicada em ambiente compartilhado, não se edita mais.
- `npm run db:test:local` antes; `supabase db push` só com autorização e conferindo em qual projeto está ligado.
- Apagar coluna ou tabela exige plano de volta aprovado pelo dono.

O teste local usa PGlite com uma versão mínima do pgTAP e roda cada arquivo duas vezes, com e sem os grants automáticos do Supabase. Função do pgTAP que faltar, acrescente em `scripts/pgtap-pglite.mjs`. Duas conexões simultâneas ele não simula: disputa de trava se confere no Supabase real.
