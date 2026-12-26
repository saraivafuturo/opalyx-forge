// Roda as migrations e os testes pgTAP do projeto num PGlite (Postgres em WASM, sem Docker), com um "Supabase de mentira"
// (roles anon/authenticated/service_role, auth.uid() e auth.jwt() lendo request.jwt.claims, schema storage) e um shim mínimo de pgTAP
// (plan, is, isnt, results_eq, throws_ok, lives_ok, is_empty, finish). Uso: npm run db:test:local
// O CI roda os mesmos arquivos no Supabase de verdade (`supabase test db`); quem usar outra função do pgTAP, acrescente aqui.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const base = process.argv[2] ?? "supabase";
const migs = readdirSync(join(base, "migrations")).filter((f) => f.endsWith(".sql")).sort();
const tests = readdirSync(join(base, "tests/database")).filter((f) => f.endsWith(".sql")).sort();

const SUPABASE = `
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
create schema auth;
-- created_at e last_sign_in_at como no GoTrue: o painel da plataforma lê as duas.
create table auth.users (id uuid primary key, email text, created_at timestamptz not null default now(), last_sign_in_at timestamptz);
create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt() ->> 'sub', '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;
create schema extensions;
grant usage on schema extensions to anon, authenticated, service_role;
-- Storage como o do Supabase (storage-api, migrations 0002 e 0060): grant all + RLS ligada, foldername igual. Sem RLS ou
-- sem o grant, o teste "authenticated não grava no bucket" passaria por "permission denied" e esconderia uma policy de insert.
create schema storage;
grant usage on schema storage to anon, authenticated, service_role;
create table storage.buckets (id text primary key, name text not null, owner uuid, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[], created_at timestamptz default now(), updated_at timestamptz default now());
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
  name text, owner uuid, metadata jsonb, created_at timestamptz default now(), updated_at timestamptz default now());
alter table storage.buckets enable row level security;
alter table storage.objects enable row level security;
grant all on storage.buckets, storage.objects to anon, authenticated, service_role;
create function storage.foldername(name text) returns text[] language plpgsql immutable as $$
declare _parts text[];
begin
  select string_to_array(name, '/') into _parts;
  return _parts[1 : array_length(_parts, 1) - 1];
end $$;
`;

// O Supabase já concedeu tudo por padrão em objeto novo e pode não conceder. Cada teste roda nos dois casos: um pega o
// GRANT que falta, o outro pega o REVOKE que falta.
const GRANTS_AUTOMATICOS = `
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
`;

const TAP = `
create schema tap;
grant usage on schema tap to public;
create function tap._r(ok boolean, d text, extra text default null) returns text language sql as $$
  select case when ok then 'ok' else 'NOT OK' end || ' - ' || coalesce(d, '') || coalesce(' # ' || extra, '') $$;
create function tap.plan(int) returns text language sql as $$ select '1..' || $1 $$;
create function tap.finish() returns setof text language sql as $$ select 'fim'::text $$;
create function tap.is(anyelement, anyelement, text) returns text language sql as $$
  select tap._r($1 is not distinct from $2, $3, 'got ' || coalesce($1::text, 'NULL') || ', expected ' || coalesce($2::text, 'NULL')) $$;
create function tap.isnt(anyelement, anyelement, text) returns text language sql as $$
  select tap._r($1 is distinct from $2, $3, 'got ' || coalesce($1::text, 'NULL')) $$;
create function tap.results_eq(q1 text, q2 text, d text) returns text language plpgsql as $$
declare a text[]; b text[];
begin
  execute 'select array_agg(t::text) from (' || q1 || ') t' into a;
  execute 'select array_agg(t::text) from (' || q2 || ') t' into b;
  return tap._r(a is not distinct from b, d, 'got ' || coalesce(a::text, 'NULL') || ', expected ' || coalesce(b::text, 'NULL'));
end $$;
create function tap.throws_ok(q text, code text, msg text, d text) returns text language plpgsql as $$
begin
  execute q;
  return tap._r(false, d, 'no exception');
exception when others then
  return tap._r(sqlstate = code and (msg is null or sqlerrm = msg), d, sqlstate || ': ' || sqlerrm);
end $$;
create function tap.lives_ok(q text, d text) returns text language plpgsql as $$
begin
  execute q;
  return tap._r(true, d);
exception when others then
  return tap._r(false, d, sqlstate || ': ' || sqlerrm);
end $$;
create function tap.is_empty(q text, d text) returns text language plpgsql as $$
declare r record; n int := 0;
begin
  for r in execute q loop n := n + 1; end loop;
  return tap._r(n = 0, d, n || ' linha(s)');
end $$;
grant execute on all functions in schema tap to public;
`;

let falhas = 0;
for (const [t, automaticos] of tests.flatMap((t) => [[t, false], [t, true]])) {
  console.log(`# ${t} (${automaticos ? "com" : "sem"} grants automáticos)`);
  const db = new PGlite({ extensions: { btree_gist, pgcrypto } });
  try {
    await db.exec(SUPABASE);
    if (automaticos) await db.exec(GRANTS_AUTOMATICOS);
    await db.exec(TAP);
    for (const m of migs) {
      try {
        await db.exec(readFileSync(join(base, "migrations", m), "utf8"));
      } catch (e) {
        throw new Error(`migration ${m}: ${e.message}`);
      }
    }
    // Fuso longe do de São Paulo de propósito (o CI roda em UTC): das 7h às 23h59 de Brasília, current_date já é amanhã
    // aqui, e o teste que misturar current_date com private.hoje() quebra também na máquina local.
    await db.exec("set timezone = 'Pacific/Kiritimati'");
    const sql = readFileSync(join(base, "tests/database", t), "utf8")
      .replace(/create extension if not exists pgtap[^;]*;/, "set search_path = public, extensions, tap;");
    const resultados = await db.exec(sql);
    let n = 0;
    let plano = null;
    for (const r of resultados) {
      for (const row of r.rows) {
        for (const v of Object.values(row)) {
          if (typeof v === "string" && /^(ok|NOT OK) - /.test(v)) {
            n += 1;
            if (v.startsWith("NOT")) falhas += 1;
            console.log(`${n} ${v}`);
          } else if (typeof v === "string" && v.startsWith("1..")) {
            plano = Number(v.slice(3));
            console.log(v);
          }
        }
      }
    }
    // O pgTAP de verdade reprova plan(N) com outro número de asserts; aqui também.
    if (plano !== n) {
      falhas += 1;
      console.log(`NOT OK - ${t}: o plan diz ${plano}, rodaram ${n}`);
    }
  } catch (e) {
    falhas += 1;
    console.log(`NOT OK - ${t} parou: ${e.message}`);
  } finally {
    await db.close();
  }
}
console.log(falhas === 0 ? "TUDO OK" : `${falhas} FALHA(S)`);
process.exitCode = falhas === 0 ? 0 : 1;
