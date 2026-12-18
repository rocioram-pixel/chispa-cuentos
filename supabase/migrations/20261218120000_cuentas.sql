-- Fase 5: cuentas y datos de la familia.
-- Cada familia es una cuenta (correo con enlace mágico). Solo se guarda lo que pide el brief:
-- nombres de pila, edades, género, fortalezas, avatares, cómo le dicen al adulto y la frase familiar.
-- Nada de apellidos, colegios, direcciones, fechas de nacimiento ni fotos.

-- El libro personalizado de la familia (un borrador por cuenta en el piloto).
create table public.libros_familia (
  user_id uuid primary key references auth.users (id) on delete cascade,
  libro text not null default 'imperio-gatas',
  datos jsonb not null,
  version_plantilla text not null,
  actualizado_en timestamptz not null default now(),
  constraint datos_es_objeto check (jsonb_typeof(datos) = 'object'),
  constraint datos_acotados check (pg_column_size(datos) < 20000)
);

-- Registro del consentimiento (Ley 21.719): qué versión del texto aceptó y cuándo.
-- La familia no puede modificarlo; se borra solo junto con la cuenta.
create table public.consentimientos (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  version text not null,
  aceptado_en timestamptz not null,
  registrado_en timestamptz not null default now(),
  unique (user_id, version)
);

alter table public.libros_familia enable row level security;
alter table public.consentimientos enable row level security;

-- Cada familia ve y cambia solo lo suyo.
create policy "familia lee su libro" on public.libros_familia
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "familia crea su libro" on public.libros_familia
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "familia actualiza su libro" on public.libros_familia
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "familia borra su libro" on public.libros_familia
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "familia lee sus consentimientos" on public.consentimientos
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "familia registra su consentimiento" on public.consentimientos
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- Nadie anónimo toca estas tablas.
revoke all on public.libros_familia, public.consentimientos from anon;
