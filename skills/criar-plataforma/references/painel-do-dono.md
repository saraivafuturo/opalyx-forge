# Fase 6: painel do dono da plataforma

É outra interface, em `/admin`, para quem opera o SaaS. Ser dono de uma empresa cliente não dá acesso a ela.

## Acesso

- Tabela `admins_plataforma(user_id)`, com RLS ligada e sem policy: a sessão não a lê diretamente.
- Função `eh_admin_plataforma()` confere `auth.uid()`. Página e ação chamam a guarda no servidor, e quem não é administrador recebe 404.
- Cada RPC do painel confere de novo no banco e grava a auditoria na mesma transação.
- O primeiro administrador entra por um script que o dono roda.

## Mínimo da primeira versão

**Visão geral**
- Empresas: total, ativas, suspensas, novas no período. Pessoas ativas e convites pendentes.
- Uma tendência com o período escrito e um indicador da operação (agendamentos, pedidos, locações).
- Falhas de tarefas e integrações, com link para investigar.
- O que as empresas movimentam **não é receita da plataforma**. Rotule assim. Sem modelo comercial definido, mostre "a definir", não zero.

**Empresas**
- Busca, filtro por situação, paginação e ficha.
- Botão "Nova empresa" que pede só o necessário e gera o convite do dono.
- Editar, suspender e reativar, mostrando o efeito antes de confirmar.

**Pessoas**
- Busca por nome ou e-mail e as empresas de cada uma.
- Papel e situação por vínculo. Remover o vínculo não apaga a conta.
- Reenviar e revogar convite. O último dono ativo é protegido no banco.

**Ajuda**
- Manual curto do operador, com o efeito de cada ação.

Conta conectada e botão de sair visíveis no computador e no celular.

## Pronto quando

1. O dono cadastra uma empresa e ela entra pelo convite, sem ninguém abrir o banco.
2. Todo número leva à lista que o explica.
3. Testes provam que usuário comum e dono de empresa não acessam nada do painel.
4. Suspender bloqueia acesso e tarefas daquela empresa, e reativar devolve.
