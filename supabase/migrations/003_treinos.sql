-- Nome de cada treino da sequência (ex.: A = "Superior, empurrar").
-- Uma linha por pessoa e por letra.
create table public.treinos (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  treino text not null check (treino in ('A', 'B', 'C')),
  nome text not null,
  primary key (user_id, treino)
);

alter table public.treinos enable row level security;

create policy "so_o_dono" on public.treinos for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
