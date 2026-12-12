-- Piso de calorias: mínimo que deve sobrar depois de descontar o exercício.
-- Usado em src/regras/metaDoDia.ts (meta = maior entre a regra base e piso + exercício).
alter table public.configuracao
  add column piso_kcal integer not null default 1950;
