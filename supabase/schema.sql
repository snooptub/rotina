-- Rotina — Aplicativo de Monitoramento de Hábitos
-- Cole este arquivo inteiro no SQL Editor do Supabase e execute uma vez.
-- Rodar de novo apaga hábitos, metas, registros, categorias e perfis já salvos.
-- As contas em Authentication permanecem; o gatilho só cria o perfil em um cadastro novo.
--
-- Tabelas, com os nomes pedidos no trabalho:
--   perfis              (id_perfil, user_id, nome, perfil, created_at)
--   categorias_habitos  (id_categoria_habito, nome, descricao, ativo)
--   habitos             (id_habito, id_categoria_habito, user_id, nome, descricao, frequencia, ativo)
--   metas_habitos       (id_meta_habito, id_habito, meta_quantidade, periodo, data_inicio, data_fim, status)
--   registros_habitos   (id_registro_habito, id_habito, data_registro, concluido, valor_realizado, observacao)
--
-- Use no frontend só a chave anon/publicável.
-- A chave service_role ignora o RLS e não pode ir para o Vite nem para o repositório.
--
-- A primeira conta criada recebe perfil admin. As seguintes recebem usuario.
-- Para promover alguém pelo SQL Editor:
--   update public.perfis set perfil = 'admin' where nome = 'Caio';

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Limpeza (modelo anterior e uma reexecução deste script)
-- ---------------------------------------------------------------------------

drop trigger if exists on_auth_user_created on auth.users;

drop function if exists public.protect_profile_role();
drop function if exists public.enforce_registro_owner();
drop function if exists public.set_updated_at();

drop table if exists public.registros cascade;
drop table if exists public.registros_habitos cascade;
drop table if exists public.metas_habitos cascade;
drop table if exists public.habitos cascade;
drop table if exists public.categorias_habitos cascade;
drop table if exists public.profiles cascade;
drop table if exists public.perfis cascade;

-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------

create table public.perfis (
  id_perfil uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  nome text not null,
  perfil text not null default 'usuario',
  created_at timestamptz not null default now(),
  constraint perfis_perfil_check check (perfil in ('admin', 'usuario')),
  constraint perfis_nome_check check (char_length(nome) between 2 and 80)
);

create table public.categorias_habitos (
  id_categoria_habito uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text not null default '',
  ativo boolean not null default true,
  constraint categorias_habitos_nome_key unique (nome),
  constraint categorias_habitos_nome_check check (char_length(btrim(nome)) between 2 and 60),
  constraint categorias_habitos_descricao_check check (char_length(descricao) <= 300)
);

create table public.habitos (
  id_habito uuid primary key default gen_random_uuid(),
  id_categoria_habito uuid not null references public.categorias_habitos (id_categoria_habito) on delete restrict,
  user_id uuid not null references public.perfis (user_id) on delete cascade,
  nome text not null,
  descricao text not null default '',
  frequencia text not null,
  ativo boolean not null default true,
  constraint habitos_nome_check check (char_length(btrim(nome)) between 2 and 80),
  constraint habitos_descricao_check check (char_length(descricao) <= 500),
  constraint habitos_frequencia_check check (frequencia in ('diario', 'semanal', 'mensal'))
);

create table public.metas_habitos (
  id_meta_habito uuid primary key default gen_random_uuid(),
  id_habito uuid not null references public.habitos (id_habito) on delete cascade,
  meta_quantidade numeric(10, 2) not null,
  periodo text not null,
  data_inicio date not null,
  data_fim date,
  status text not null default 'ativa',
  constraint metas_habitos_quantidade_check check (meta_quantidade > 0),
  constraint metas_habitos_periodo_check check (periodo in ('diario', 'semanal', 'mensal')),
  constraint metas_habitos_status_check check (status in ('ativa', 'concluida', 'cancelada')),
  constraint metas_habitos_periodo_datas_check check (data_fim is null or data_fim >= data_inicio)
);

create table public.registros_habitos (
  id_registro_habito uuid primary key default gen_random_uuid(),
  id_habito uuid not null references public.habitos (id_habito) on delete cascade,
  data_registro date not null,
  concluido boolean not null default false,
  valor_realizado numeric(10, 2) not null default 0,
  observacao text not null default '',
  constraint registros_habitos_valor_check check (valor_realizado >= 0),
  constraint registros_habitos_observacao_check check (char_length(observacao) <= 500),
  constraint registros_habitos_habito_data_key unique (id_habito, data_registro)
);

create index habitos_user_id_idx on public.habitos (user_id);
create index habitos_categoria_idx on public.habitos (id_categoria_habito);
create index metas_habitos_habito_idx on public.metas_habitos (id_habito);
create index registros_habitos_habito_idx on public.registros_habitos (id_habito);
create index registros_habitos_data_idx on public.registros_habitos (data_registro);

comment on table public.perfis is 'Perfil da pessoa autenticada. perfil é admin ou usuario.';
comment on table public.categorias_habitos is 'Categoria compartilhada dos hábitos. Só o admin altera.';
comment on table public.habitos is 'Hábito de uma pessoa, ligado a uma categoria.';
comment on table public.metas_habitos is 'Meta de quantidade de um hábito, em um período e um intervalo de datas.';
comment on table public.registros_habitos is 'Evolução diária de um hábito: concluído e valor realizado.';

-- ---------------------------------------------------------------------------
-- Funções
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.perfis
    where user_id = auth.uid()
      and perfil = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  assigned_perfil text;
  assigned_nome text;
  people_count integer;
begin
  if new.email is null then
    raise exception 'A conta precisa de um e-mail';
  end if;

  select count(*) into people_count from public.perfis;
  if people_count = 0 then
    assigned_perfil := 'admin';
  else
    assigned_perfil := 'usuario';
  end if;

  assigned_nome := btrim(coalesce(new.raw_user_meta_data ->> 'name', ''));
  if char_length(assigned_nome) < 2 then
    assigned_nome := split_part(new.email, '@', 1);
  end if;
  if char_length(assigned_nome) < 2 then
    assigned_nome := 'Aluno';
  end if;
  if char_length(assigned_nome) > 80 then
    assigned_nome := left(assigned_nome, 80);
  end if;

  insert into public.perfis (user_id, nome, perfil)
  values (new.id, assigned_nome, assigned_perfil);

  return new;
end;
$$;

create or replace function public.protect_perfil()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.user_id is distinct from old.user_id or new.id_perfil is distinct from old.id_perfil then
    raise exception 'Não é permitido alterar o identificador';
  end if;

  if new.perfil is distinct from old.perfil and auth.uid() is not null then
    if not public.is_admin() then
      raise exception 'Apenas administradores podem alterar o perfil de acesso';
    end if;
    if old.user_id = auth.uid() then
      raise exception 'Você não pode alterar o seu próprio perfil de acesso';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.protect_habito_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  category_active boolean;
begin
  if tg_op = 'INSERT' and auth.uid() is not null and not public.is_admin() and new.user_id is distinct from auth.uid() then
    raise exception 'Você só pode criar hábitos na sua própria conta';
  end if;

  if tg_op = 'UPDATE' and new.user_id is distinct from old.user_id then
    raise exception 'O hábito não pode ser transferido para outra pessoa';
  end if;

  select ativo into category_active
  from public.categorias_habitos
  where id_categoria_habito = new.id_categoria_habito;

  if category_active is null then
    raise exception 'Categoria não encontrada';
  end if;

  if auth.uid() is not null and not public.is_admin() and category_active is not true then
    raise exception 'Escolha uma categoria ativa';
  end if;

  return new;
end;
$$;

-- Indicadores gerais. SECURITY DEFINER para agregar todas as linhas,
-- mas só devolve dados quando quem chama é administrador.
create or replace function public.indicadores_gerais()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  total_usuarios integer;
  total_habitos_ativos integer;
  total_metas_ativas integer;
  total_metas_concluidas integer;
  total_registros_7 integer;
  total_registros_30 integer;
  total_registros integer;
  total_concluidos integer;
  taxa numeric;
  por_categoria jsonb;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Apenas administradores podem ver os indicadores gerais';
  end if;

  select count(*) into total_usuarios from public.perfis;
  select count(*) into total_habitos_ativos from public.habitos where ativo;
  select count(*) into total_metas_ativas from public.metas_habitos where status = 'ativa';
  select count(*) into total_metas_concluidas from public.metas_habitos where status = 'concluida';
  select count(*) into total_registros_7
    from public.registros_habitos
    where data_registro >= (current_date - 6);
  select count(*) into total_registros_30
    from public.registros_habitos
    where data_registro >= (current_date - 29);
  select count(*) into total_registros from public.registros_habitos;
  select count(*) into total_concluidos from public.registros_habitos where concluido;

  if total_registros = 0 then
    taxa := 0;
  else
    taxa := round((total_concluidos::numeric / total_registros) * 100);
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('nome', agrupado.nome, 'total', agrupado.total)
      order by agrupado.total desc, agrupado.nome
    ),
    '[]'::jsonb
  )
  into por_categoria
  from (
    select cat.nome, count(h.id_habito)::integer as total
    from public.categorias_habitos as cat
    left join public.habitos as h
      on h.id_categoria_habito = cat.id_categoria_habito
    group by cat.id_categoria_habito, cat.nome
  ) as agrupado;

  return jsonb_build_object(
    'usuarios', total_usuarios,
    'habitos_ativos', total_habitos_ativos,
    'metas_ativas', total_metas_ativas,
    'metas_concluidas', total_metas_concluidas,
    'registros_7_dias', total_registros_7,
    'registros_30_dias', total_registros_30,
    'taxa_conclusao', taxa,
    'habitos_por_categoria', por_categoria
  );
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.protect_perfil() from public, anon, authenticated;
revoke all on function public.protect_habito_owner() from public, anon, authenticated;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.indicadores_gerais() from public, anon;
grant execute on function public.indicadores_gerais() to authenticated;

-- ---------------------------------------------------------------------------
-- Gatilhos
-- ---------------------------------------------------------------------------

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger perfis_protect
  before update on public.perfis
  for each row execute function public.protect_perfil();

create trigger habitos_protect_owner
  before insert or update on public.habitos
  for each row execute function public.protect_habito_owner();

-- ---------------------------------------------------------------------------
-- Permissões e RLS
-- usuario: CRUD só nos próprios hábitos e nas metas/registros desses hábitos.
-- categorias: qualquer pessoa logada lê; só o admin escreve.
-- admin: lê e altera tudo.
-- ---------------------------------------------------------------------------

revoke all on table public.perfis from public, anon;
revoke all on table public.categorias_habitos from public, anon;
revoke all on table public.habitos from public, anon;
revoke all on table public.metas_habitos from public, anon;
revoke all on table public.registros_habitos from public, anon;

grant select, update on table public.perfis to authenticated;
grant select, insert, update, delete on table public.categorias_habitos to authenticated;
grant select, insert, update, delete on table public.habitos to authenticated;
grant select, insert, update, delete on table public.metas_habitos to authenticated;
grant select, insert, update, delete on table public.registros_habitos to authenticated;

alter table public.perfis enable row level security;
alter table public.categorias_habitos enable row level security;
alter table public.habitos enable row level security;
alter table public.metas_habitos enable row level security;
alter table public.registros_habitos enable row level security;

create policy perfis_select_own_or_admin
  on public.perfis
  for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy perfis_update_own_or_admin
  on public.perfis
  for update
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy categorias_select_authenticated
  on public.categorias_habitos
  for select
  to authenticated
  using (true);

create policy categorias_insert_admin
  on public.categorias_habitos
  for insert
  to authenticated
  with check (public.is_admin());

create policy categorias_update_admin
  on public.categorias_habitos
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy categorias_delete_admin
  on public.categorias_habitos
  for delete
  to authenticated
  using (public.is_admin());

create policy habitos_select_own_or_admin
  on public.habitos
  for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy habitos_insert_own_or_admin
  on public.habitos
  for insert
  to authenticated
  with check (user_id = auth.uid() or public.is_admin());

create policy habitos_update_own_or_admin
  on public.habitos
  for update
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy habitos_delete_own_or_admin
  on public.habitos
  for delete
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy metas_select_own_or_admin
  on public.metas_habitos
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = metas_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  );

create policy metas_insert_own_or_admin
  on public.metas_habitos
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = metas_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  );

create policy metas_update_own_or_admin
  on public.metas_habitos
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = metas_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = metas_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  );

create policy metas_delete_own_or_admin
  on public.metas_habitos
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = metas_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  );

create policy registros_select_own_or_admin
  on public.registros_habitos
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = registros_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  );

create policy registros_insert_own_or_admin
  on public.registros_habitos
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = registros_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  );

create policy registros_update_own_or_admin
  on public.registros_habitos
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = registros_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = registros_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  );

create policy registros_delete_own_or_admin
  on public.registros_habitos
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.habitos as h
      where h.id_habito = registros_habitos.id_habito
        and (h.user_id = auth.uid() or public.is_admin())
    )
  );

-- ---------------------------------------------------------------------------
-- Categorias iniciais
-- ---------------------------------------------------------------------------

insert into public.categorias_habitos (nome, descricao, ativo)
values
  ('Saúde', 'Corpo, alimentação e movimento.', true),
  ('Estudos', 'Aulas, leitura e prática.', true),
  ('Finanças', 'Dinheiro, contas e reservas.', true),
  ('Bem-estar', 'Descanso, humor e relações.', true);
