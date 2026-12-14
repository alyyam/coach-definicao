-- Refeições marcadas como feitas na tela Dieta. Uma linha = "fiz esta refeição neste dia".
-- refeicao usa os ids de src/regras/cardapio.ts (cafe, almoco, pre_treino, lanche, jantar, ceia).
create table public.refeicoes_feitas (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  dia date not null,
  refeicao text not null,
  primary key (user_id, dia, refeicao)
);

alter table public.refeicoes_feitas enable row level security;

create policy "so_o_dono" on public.refeicoes_feitas for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
