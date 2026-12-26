-- a plataforma — pgTAP: isolamento entre empresas, papéis, convites e criação de empresa.
-- Empresa A: alice (dono) + carol (operador). Empresa B: bob (dono), com convite pendente para dave.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

insert into auth.users (id, email) values
  ('10000000-0000-4000-8000-000000000001', 'alice@exemplo.test'),
  ('10000000-0000-4000-8000-000000000002', 'bob@exemplo.test'),
  ('10000000-0000-4000-8000-000000000003', 'carol@exemplo.test'),
  ('10000000-0000-4000-8000-000000000004', 'dave@exemplo.test');
insert into public.organizations (id, name, slug) values
  ('a0000000-0000-4000-8000-000000000001', 'Empresa A', 'empresa-a-tap'),
  ('b0000000-0000-4000-8000-000000000002', 'Empresa B', 'empresa-b-tap');
insert into public.memberships (organization_id, user_id, role) values
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'dono'),
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 'operador'),
  ('b0000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'dono');
insert into public.invitations (organization_id, email, role, token_hash, expires_at) values
  ('b0000000-0000-4000-8000-000000000002', 'dave@exemplo.test', 'operador', 'hash-b-tap', now() + interval '1 day');

-- alice (dono A)
set local role authenticated;
set local request.jwt.claims to '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","app_metadata":{"org_id":"a0000000-0000-4000-8000-000000000001"}}';

select results_eq('select id from public.organizations',
  $$values ('a0000000-0000-4000-8000-000000000001'::uuid)$$, 'alice só vê a própria empresa');
select is((select count(*)::int from public.memberships), 2, 'dono vê os membros da empresa');
select lives_ok($$insert into public.invitations (email, role, token_hash, expires_at)
  values ('novo@exemplo.test', 'gerente', 'hash-a-tap', now() + interval '1 day')$$, 'dono convida na própria empresa');
select throws_ok($$insert into public.invitations (organization_id, email, role, token_hash, expires_at)
  values ('b0000000-0000-4000-8000-000000000002', 'x@exemplo.test', 'operador', 'hash-x-tap', now() + interval '1 day')$$,
  '42501', null, 'dono não convida em outra empresa');
select is((select count(*)::int from public.invitations where token_hash = 'hash-b-tap'), 0, 'não lê convite de outra empresa');
-- is_empty executa o UPDATE no nível de topo (um CTE com UPDATE dentro de subconsulta o Postgres recusa).
select is_empty($$update public.organizations set name = 'Invadida' where id = 'b0000000-0000-4000-8000-000000000002' returning 1$$,
  'não altera outra empresa');
select is_empty($$update public.memberships set role = 'operador' where user_id = '10000000-0000-4000-8000-000000000001' returning 1$$,
  'dono não altera a própria linha');
select throws_ok($$select * from public.accept_invitation('10000000-0000-4000-8000-000000000001', 'alice@exemplo.test', 'hash-b-tap')$$,
  '42501', null, 'accept_invitation é só do servidor');

-- carol (operador A)
set local request.jwt.claims to '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","app_metadata":{"org_id":"a0000000-0000-4000-8000-000000000001"}}';
select is((select count(*)::int from public.memberships), 1, 'operador só vê a própria linha');
select throws_ok($$insert into public.invitations (email, role, token_hash, expires_at)
  values ('y@exemplo.test', 'operador', 'hash-y-tap', now() + interval '1 day')$$, '42501', null, 'operador não convida');

-- anon
reset role;
set local role anon;
set local request.jwt.claims to '';
select throws_ok('select count(*) from public.organizations', '42501', null, 'anon não lê empresas');

-- servidor (service_role)
reset role;
set local role service_role;
select is((select role::text from public.accept_invitation('10000000-0000-4000-8000-000000000004', 'Dave@exemplo.test ', 'hash-b-tap')),
  'operador', 'aceitar convite cria o membro com o papel do convite');
select throws_ok($$select * from public.accept_invitation('10000000-0000-4000-8000-000000000004', 'dave@exemplo.test', 'hash-b-tap')$$,
  'P0001', 'convite_ja_aceito', 'convite não é usado duas vezes');
-- criar_empresa é volátil: chamada uma vez, fora de WHERE (num WHERE ela rodaria por linha).
select isnt(public.criar_empresa('Empresa Nova', 'empresa-nova-tap', 'Dona@exemplo.test', 'hash-nova-tap', now() + interval '7 days'),
  null, 'criar_empresa cria a empresa');
select is((select role::text || ':' || email from public.invitations where token_hash = 'hash-nova-tap'),
  'dono:dona@exemplo.test', 'com o convite de dono e o e-mail normalizado');
select is((select count(*)::int from public.audit_logs where action = 'convite.aceito'
            and resource_id = (select id from public.invitations where token_hash = 'hash-b-tap')), 1, 'o aceite fica na auditoria');

reset role;
select throws_ok($$update public.memberships set is_active = false
  where organization_id = 'a0000000-0000-4000-8000-000000000001' and role = 'dono'$$, 'P0001', 'ultimo_dono', 'a empresa nunca fica sem dono ativo');

select * from finish();
rollback;
