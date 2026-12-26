-- Isolamento e papéis da tabela de exemplo. Toda tabela nova de empresa ganha um arquivo como este.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users (id, email) values
  ('10000000-0000-4000-8000-000000000001', 'alice@exemplo.test'),
  ('10000000-0000-4000-8000-000000000003', 'carol@exemplo.test');
insert into public.organizations (id, name, slug) values
  ('a0000000-0000-4000-8000-000000000001', 'Empresa A', 'empresa-a-tap'),
  ('b0000000-0000-4000-8000-000000000002', 'Empresa B', 'empresa-b-tap');
insert into public.memberships (organization_id, user_id, role) values
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'dono'),
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 'operador');
insert into public.clientes (organization_id, nome) values
  ('a0000000-0000-4000-8000-000000000001', 'Cliente de A'),
  ('b0000000-0000-4000-8000-000000000002', 'Cliente de B');

set local role authenticated;
set local request.jwt.claims to '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","app_metadata":{"org_id":"a0000000-0000-4000-8000-000000000001"}}';
select results_eq('select nome from public.clientes', $$values ('Cliente de A'::text)$$, 'dono de A só vê os clientes de A');
select lives_ok($$insert into public.clientes (nome) values ('Novo cliente')$$, 'dono cadastra; a empresa vem da sessão');
select throws_ok($$insert into public.clientes (organization_id, nome) values ('b0000000-0000-4000-8000-000000000002', 'Invasor')$$,
  '42501', null, 'dono de A não grava em B');
select throws_ok($$delete from public.clientes$$, '42501', null, 'ninguém apaga linha');

set local request.jwt.claims to '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","app_metadata":{"org_id":"a0000000-0000-4000-8000-000000000001"}}';
select is((select count(*)::int from public.clientes), 2, 'operador vê os clientes da empresa');
select throws_ok($$insert into public.clientes (nome) values ('Do operador')$$, '42501', null, 'operador não cadastra');

reset role;
set local role anon;
set local request.jwt.claims to '';
select throws_ok('select count(*) from public.clientes', '42501', null, 'anon não lê clientes');

select * from finish();
rollback;
