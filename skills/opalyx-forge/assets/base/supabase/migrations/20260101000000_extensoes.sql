-- Extensões e schema privado.
create extension if not exists pgcrypto with schema extensions;
-- btree_gist: permite EXCLUDE com `=` de uuid (ex.: nada de dois agendamentos no mesmo horário).
create extension if not exists btree_gist with schema extensions;

create schema if not exists private;
comment on schema private is 'Helpers e funções SECURITY DEFINER. Nunca exposto pelo PostgREST.';
grant usage on schema private to anon, authenticated, service_role;
