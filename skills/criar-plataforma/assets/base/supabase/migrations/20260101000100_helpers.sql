-- a plataforma — helpers: papel, uuid v7, updated_at, empresa do JWT, permissões, auditoria.
set check_function_bodies = off;

create type public.papel as enum ('dono', 'gerente', 'operador');

create or replace function private.uuid_v7()
returns uuid
language sql
volatile
set search_path = ''
as $$
  select encode(
    set_bit(set_bit(
      overlay(uuid_send(gen_random_uuid())
        placing substring(int8send((extract(epoch from clock_timestamp()) * 1000)::bigint) from 3)
        from 1 for 6),
      52, 1), 53, 1),
    'hex')::uuid
$$;
revoke all on function private.uuid_v7() from public;
grant execute on function private.uuid_v7() to authenticated, service_role;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function private.set_updated_at() from public;

-- A empresa ativa vem do JWT (app_metadata.org_id, escrito só pelo servidor).
create or replace function private.org_id()
returns uuid
language sql
stable
set search_path = ''
as $$
  select nullif((auth.jwt() -> 'app_metadata') ->> 'org_id', '')::uuid
$$;
revoke all on function private.org_id() from public;
grant execute on function private.org_id() to anon, authenticated, service_role;

create or replace function private.current_role_in_org()
returns public.papel
language sql
stable
security definer
set search_path = ''
as $$
  select m.role
    from public.memberships m
   where m.user_id = auth.uid()
     and m.organization_id = private.org_id()
     and m.is_active
   limit 1
$$;
revoke all on function private.current_role_in_org() from public;
grant execute on function private.current_role_in_org() to anon, authenticated;

create or replace function private.is_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.current_role_in_org() is not null
$$;
revoke all on function private.is_member() from public;
grant execute on function private.is_member() to anon, authenticated;

create or replace function private.has_permission(p text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.role_permissions rp
     where rp.role = private.current_role_in_org()
       and rp.permission = p
  )
$$;
revoke all on function private.has_permission(text) from public;
grant execute on function private.has_permission(text) to anon, authenticated;

create or replace function private.log_audit(
  action text,
  resource_type text,
  resource_id uuid default null,
  before jsonb default null,
  after jsonb default null,
  origin text default null,
  p_organization_id uuid default null,
  p_user_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.audit_logs (organization_id, user_id, action, resource_type, resource_id, before, after, origin)
  values (coalesce(private.org_id(), log_audit.p_organization_id),
          coalesce(auth.uid(), log_audit.p_user_id),
          log_audit.action, log_audit.resource_type, log_audit.resource_id,
          log_audit.before, log_audit.after, log_audit.origin);
end;
$$;
revoke all on function private.log_audit(text, text, uuid, jsonb, jsonb, text, uuid, uuid) from public;
grant execute on function private.log_audit(text, text, uuid, jsonb, jsonb, text, uuid, uuid) to service_role;

-- Wrapper exposto ao PostgREST; só service_role (src/lib/audit.ts chama com o service client).
create or replace function public.log_audit(
  action text,
  resource_type text,
  resource_id uuid default null,
  before jsonb default null,
  after jsonb default null,
  origin text default null,
  p_organization_id uuid default null,
  p_user_id uuid default null
)
returns void
language sql
set search_path = ''
as $$
  select private.log_audit(action, resource_type, resource_id, before, after, origin, p_organization_id, p_user_id)
$$;
revoke all on function public.log_audit(text, text, uuid, jsonb, jsonb, text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.log_audit(text, text, uuid, jsonb, jsonb, text, uuid, uuid) to service_role;
