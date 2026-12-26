-- a plataforma — núcleo: empresas, membros, convites, permissões e auditoria.

create table public.organizations (
  id uuid primary key default private.uuid_v7(),
  name text not null constraint organizations_nome check (char_length(btrim(name)) between 2 and 120),
  slug text not null unique constraint organizations_slug_format check (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  cnpj text check (cnpj ~ '^[0-9]{14}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger set_updated_at before update on public.organizations for each row execute function private.set_updated_at();

create table public.memberships (
  id uuid primary key default private.uuid_v7(),
  organization_id uuid not null references public.organizations(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.papel not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);
create index memberships_user_id_idx on public.memberships (user_id);
create trigger set_updated_at before update on public.memberships for each row execute function private.set_updated_at();

create table public.invitations (
  id uuid primary key default private.uuid_v7(),
  organization_id uuid not null default private.org_id() references public.organizations(id),
  email text not null constraint invitations_email_formato check (email = lower(btrim(email)) and email like '%_@_%'),
  role public.papel not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index invitations_org_idx on public.invitations (organization_id, created_at desc);
create index invitations_created_by_idx on public.invitations (created_by);
create trigger set_updated_at before update on public.invitations for each row execute function private.set_updated_at();

create table public.role_permissions (
  role public.papel not null,
  permission text not null,
  primary key (role, permission)
);

create table public.audit_logs (
  id uuid primary key default private.uuid_v7(),
  organization_id uuid references public.organizations(id),
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id uuid,
  before jsonb,
  after jsonb,
  origin text,
  created_at timestamptz not null default now()
);
create index audit_logs_org_created_idx on public.audit_logs (organization_id, created_at desc);
create index audit_logs_user_id_idx on public.audit_logs (user_id);

-- Espelho de src/lib/authz/matrix.ts (tests/unit/authz-espelho-sql.test.ts compara os dois).
insert into public.role_permissions (role, permission) values
  ('dono', 'empresa.configurar'),
  ('dono', 'membros.gerenciar'),
  ('dono', 'auditoria.ver');

-- RLS ----------------------------------------------------------------------------
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.invitations enable row level security;
alter table public.role_permissions enable row level security;
alter table public.audit_logs enable row level security;

create policy organizations_select on public.organizations for select to authenticated
  using (id = (select private.org_id()) and (select private.is_member()));
create policy organizations_update on public.organizations for update to authenticated
  using (id = (select private.org_id()) and (select private.has_permission('empresa.configurar')))
  with check (id = (select private.org_id()) and (select private.has_permission('empresa.configurar')));

create policy memberships_select on public.memberships for select to authenticated
  using (organization_id = (select private.org_id())
         and (user_id = (select auth.uid()) or (select private.has_permission('membros.gerenciar'))));
-- Ninguém altera a própria linha: o último dono não se rebaixa por acidente.
create policy memberships_update on public.memberships for update to authenticated
  using (organization_id = (select private.org_id()) and (select private.has_permission('membros.gerenciar'))
         and user_id <> (select auth.uid()))
  with check (organization_id = (select private.org_id()) and (select private.has_permission('membros.gerenciar'))
              and user_id <> (select auth.uid()));

create policy invitations_select on public.invitations for select to authenticated
  using (organization_id = (select private.org_id()) and (select private.has_permission('membros.gerenciar')));
create policy invitations_insert on public.invitations for insert to authenticated
  with check (organization_id = (select private.org_id()) and (select private.has_permission('membros.gerenciar')));
create policy invitations_update on public.invitations for update to authenticated
  using (organization_id = (select private.org_id()) and (select private.has_permission('membros.gerenciar')))
  with check (organization_id = (select private.org_id()) and (select private.has_permission('membros.gerenciar')));

create policy role_permissions_select on public.role_permissions for select to authenticated using (true);

create policy audit_logs_select on public.audit_logs for select to authenticated
  using (organization_id = (select private.org_id()) and (select private.has_permission('auditoria.ver')));

-- Privilégios ----------------------------------------------------------------------
-- TRUNCATE nunca para anon/authenticated, nem nas tabelas futuras.
alter default privileges for role postgres in schema public revoke truncate on tables from authenticated, anon;

-- Tira tudo e concede só o necessário: não depende do que o Supabase concede (ou não) por padrão em tabela nova.
revoke all on public.organizations, public.memberships, public.invitations, public.role_permissions, public.audit_logs
  from anon, authenticated, service_role;
grant select on public.organizations, public.memberships, public.invitations, public.role_permissions, public.audit_logs
  to authenticated;
grant update (name, cnpj) on public.organizations to authenticated;
grant update (role, is_active) on public.memberships to authenticated;
grant insert (email, role, token_hash, expires_at) on public.invitations to authenticated;
grant update (expires_at) on public.invitations to authenticated;
grant select, insert, update, delete on public.organizations, public.memberships, public.invitations, public.role_permissions
  to service_role;
-- Auditoria só cresce: nem o servidor altera ou apaga.
grant select, insert on public.audit_logs to service_role;

-- Sempre há um dono ativo. AFTER: confere o estado final do comando.
create or replace function private.manter_um_dono()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (old.role = 'dono' and old.is_active) then
    return null;
  end if;
  if tg_op = 'UPDATE' and new.role = 'dono' and new.is_active
     and new.user_id = old.user_id and new.organization_id = old.organization_id then
    return null;
  end if;
  perform 1 from public.organizations o where o.id = old.organization_id for no key update;
  if not exists (select 1 from public.memberships m
                  where m.organization_id = old.organization_id and m.role = 'dono' and m.is_active)
     and exists (select 1 from public.memberships m where m.organization_id = old.organization_id) then
    raise exception 'ultimo_dono' using errcode = 'P0001';
  end if;
  return null;
end;
$$;
revoke all on function private.manter_um_dono() from public;
create trigger memberships_ultimo_dono after update or delete on public.memberships
  for each row execute function private.manter_um_dono();

-- Funções -------------------------------------------------------------------------
create or replace function public.my_memberships()
returns table (organization_id uuid, organization_name text, role public.papel)
language sql
stable
security definer
set search_path = ''
as $$
  select m.organization_id, o.name, m.role
    from public.memberships m
    join public.organizations o on o.id = m.organization_id
   where m.user_id = (select auth.uid())
     and m.is_active
   order by m.created_at;
$$;
revoke all on function public.my_memberships() from public, anon;
grant execute on function public.my_memberships() to authenticated;

create or replace function public.accept_invitation(p_user_id uuid, p_email text, p_token_hash text)
returns table (organization_id uuid, organization_name text, role public.papel)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_inv public.invitations%rowtype;
begin
  select * into v_inv from public.invitations i where i.token_hash = p_token_hash for update;
  if not found then
    raise exception 'convite_nao_encontrado' using errcode = 'P0001';
  end if;
  if v_inv.accepted_at is not null then
    raise exception 'convite_ja_aceito' using errcode = 'P0001';
  end if;
  if v_inv.expires_at <= now() then
    raise exception 'convite_expirado' using errcode = 'P0001';
  end if;
  if v_inv.email <> lower(btrim(p_email)) then
    raise exception 'convite_outro_email' using errcode = 'P0001';
  end if;

  insert into public.memberships (organization_id, user_id, role, is_active)
  values (v_inv.organization_id, p_user_id, v_inv.role, true)
  on conflict (organization_id, user_id) do update set is_active = true, role = excluded.role;

  update public.invitations set accepted_at = now() where id = v_inv.id;

  perform private.log_audit('convite.aceito', 'invitation', v_inv.id, null,
    jsonb_build_object('role', v_inv.role), 'app', v_inv.organization_id, p_user_id);

  return query select o.id, o.name, v_inv.role from public.organizations o where o.id = v_inv.organization_id;
end;
$$;
revoke all on function public.accept_invitation(uuid, text, text) from public, anon, authenticated;
grant execute on function public.accept_invitation(uuid, text, text) to service_role;

create or replace function public.criar_empresa(p_nome text, p_slug text, p_email_dono text, p_token_hash text, p_expira_em timestamptz)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
begin
  insert into public.organizations (name, slug) values (btrim(p_nome), p_slug) returning id into v_org;
  insert into public.invitations (organization_id, email, role, token_hash, expires_at)
  values (v_org, lower(btrim(p_email_dono)), 'dono', p_token_hash, p_expira_em);
  perform private.log_audit('empresa.criada', 'organization', v_org, null,
    jsonb_build_object('slug', p_slug), 'script', v_org, null);
  return v_org;
end;
$$;
revoke all on function public.criar_empresa(text, text, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.criar_empresa(text, text, text, text, timestamptz) to service_role;
