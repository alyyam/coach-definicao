create table public.checkins (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  dia date not null,
  peso_kg numeric(5,2),
  sono_h numeric(3,1),
  energia smallint check (energia between 1 and 5),
  cintura_cm numeric(5,1),
  gasto_exercicio_kcal integer default 0,
  unique (user_id, dia)
);

create table public.series (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  dia date not null,
  treino text not null check (treino in ('A', 'B', 'C')),
  exercicio text not null,
  serie smallint not null,
  carga_kg numeric(6,2),
  reps smallint
);

create table public.configuracao (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  fase text not null default '0',
  base_kcal integer not null default 2350,
  pct_exercicio numeric(3,2) not null default 1.00,
  proteina_g integer not null default 165,
  gordura_g integer not null default 65
);

alter table public.checkins enable row level security;
alter table public.series enable row level security;
alter table public.configuracao enable row level security;

create policy "so_o_dono" on public.checkins for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "so_o_dono" on public.series for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "so_o_dono" on public.configuracao for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table public.programa (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  treino text not null check (treino in ('A', 'B', 'C')),
  ordem smallint not null,
  exercicio text not null,
  series smallint not null,
  reps_min smallint not null,
  reps_max smallint not null,
  observacao text
);

alter table public.programa enable row level security;

create policy "so_o_dono" on public.programa for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
