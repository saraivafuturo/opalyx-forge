-- Tabela de exemplo: o molde de toda tabela de empresa. Adapte ao domínio e copie o padrão para as próximas.
insert into public.role_permissions (role, permission) values
  ('dono', 'clientes.ver'),
  ('dono', 'clientes.gerenciar'),
  ('gerente', 'clientes.ver'),
  ('gerente', 'clientes.gerenciar'),
  ('operador', 'clientes.ver');

create table public.clientes (
  id uuid primary key default private.uuid_v7(),
  organization_id uuid not null default private.org_id() references public.organizations(id),
  nome text not null constraint clientes_nome check (char_length(btrim(nome)) between 2 and 160),
  whatsapp text constraint clientes_whatsapp check (whatsapp ~ '^[0-9]{10,11}$'),
  excluido_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Alvo de FK composta: a tabela filha referencia (organization_id, id) e nunca aponta para outra empresa.
  unique (organization_id, id)
);
create index clientes_nome_idx on public.clientes (organization_id, nome);
create trigger set_updated_at before update on public.clientes for each row execute function private.set_updated_at();

alter table public.clientes enable row level security;
create policy clientes_select on public.clientes for select to authenticated
  using (organization_id = (select private.org_id()) and (select private.has_permission('clientes.ver')));
create policy clientes_insert on public.clientes for insert to authenticated
  with check (organization_id = (select private.org_id()) and (select private.has_permission('clientes.gerenciar')));
create policy clientes_update on public.clientes for update to authenticated
  using (organization_id = (select private.org_id()) and (select private.has_permission('clientes.gerenciar')))
  with check (organization_id = (select private.org_id()) and (select private.has_permission('clientes.gerenciar')));

-- Tira tudo e concede só o necessário. Exclusão é lógica (excluido_em): ninguém apaga linha pela API.
revoke all on public.clientes from anon, authenticated, service_role;
grant select, insert, update on public.clientes to authenticated;
grant select, insert, update, delete on public.clientes to service_role;
