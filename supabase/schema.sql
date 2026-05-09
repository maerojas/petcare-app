-- PetCare schema (Supabase / Postgres)
-- Run in Supabase SQL Editor → New query → Run once.
--
-- Mapeo (español → tabla):
--   Usuarios (login)       → auth.users (incluido en Supabase Auth)
--   Perfil / datos propios → public.usuarios
--   Mascotas              → public.pets
--   Vacunas               → public.vaccines
--   Turnos veterinarios    → public.vet_appointments
--   Medicamentos          → public.medications
--   Peso                  → public.weights
--   Razas                 → public.razas

create extension if not exists "pgcrypto";

-- =============
-- Usuarios (perfil app; 1 fila por auth.users)
-- =============

create table if not exists public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-crear fila en public.usuarios al registrarse
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.usuarios (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- (Trigger updated_at para usuarios: ver más abajo, después de set_updated_at.)

-- =============
-- Core tables (mascotas, vacunas, turnos, medicamentos, peso, razas)
-- =============

create table if not exists public.razas (
  id uuid primary key default gen_random_uuid(),
  especie text not null check (especie in ('perro', 'gato')),
  nombre text not null,
  nombre_normalizado text not null,
  info jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (especie, nombre_normalizado)
);

create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nombre text not null,
  tipo text not null check (tipo in ('perro', 'gato')),
  raza_nombre text not null,
  raza_id uuid null references public.razas (id),
  nacimiento date null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vaccines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  pet_id uuid not null references public.pets (id) on delete cascade,
  nombre text not null,
  fecha date not null,
  proximo_vencimiento date null,
  notas text null,
  created_at timestamptz not null default now()
);

create table if not exists public.vet_appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  pet_id uuid not null references public.pets (id) on delete cascade,
  fecha timestamptz not null,
  motivo text not null,
  notas text null,
  created_at timestamptz not null default now()
);

create table if not exists public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  pet_id uuid not null references public.pets (id) on delete cascade,
  nombre text not null,
  dosis text null,
  frecuencia text null,
  inicio date null,
  fin date null,
  notas text null,
  created_at timestamptz not null default now()
);

create table if not exists public.weights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  pet_id uuid not null references public.pets (id) on delete cascade,
  fecha date not null,
  peso_kg numeric(6, 2) not null check (peso_kg > 0),
  created_at timestamptz not null default now(),
  unique (pet_id, fecha)
);

-- Simple helper to keep updated_at in sync
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_razas_updated_at on public.razas;
create trigger trg_razas_updated_at
before update on public.razas
for each row execute function public.set_updated_at();

drop trigger if exists trg_pets_updated_at on public.pets;
create trigger trg_pets_updated_at
before update on public.pets
for each row execute function public.set_updated_at();

drop trigger if exists trg_usuarios_updated_at on public.usuarios;
create trigger trg_usuarios_updated_at
before update on public.usuarios
for each row execute function public.set_updated_at();

-- =============
-- RLS
-- =============
alter table public.usuarios enable row level security;
alter table public.razas enable row level security;
alter table public.pets enable row level security;
alter table public.vaccines enable row level security;
alter table public.vet_appointments enable row level security;
alter table public.medications enable row level security;
alter table public.weights enable row level security;

-- usuarios: solo la fila propia (coincide con auth.users.id)
drop policy if exists "usuarios_select_own" on public.usuarios;
create policy "usuarios_select_own" on public.usuarios
for select using (auth.uid() = id);

drop policy if exists "usuarios_update_own" on public.usuarios;
create policy "usuarios_update_own" on public.usuarios
for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "usuarios_insert_own" on public.usuarios;
create policy "usuarios_insert_own" on public.usuarios
for insert with check (auth.uid() = id);

-- razas: publicly readable, but write restricted (edge function uses service role)
drop policy if exists "razas_read_all" on public.razas;
create policy "razas_read_all" on public.razas
for select using (true);

-- pets: user-owned
drop policy if exists "pets_select_own" on public.pets;
create policy "pets_select_own" on public.pets
for select using (auth.uid() = user_id);

drop policy if exists "pets_insert_own" on public.pets;
create policy "pets_insert_own" on public.pets
for insert with check (auth.uid() = user_id);

drop policy if exists "pets_update_own" on public.pets;
create policy "pets_update_own" on public.pets
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "pets_delete_own" on public.pets;
create policy "pets_delete_own" on public.pets
for delete using (auth.uid() = user_id);

-- vaccines
drop policy if exists "vaccines_select_own" on public.vaccines;
create policy "vaccines_select_own" on public.vaccines
for select using (auth.uid() = user_id);

drop policy if exists "vaccines_insert_own" on public.vaccines;
create policy "vaccines_insert_own" on public.vaccines
for insert with check (auth.uid() = user_id);

drop policy if exists "vaccines_update_own" on public.vaccines;
create policy "vaccines_update_own" on public.vaccines
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "vaccines_delete_own" on public.vaccines;
create policy "vaccines_delete_own" on public.vaccines
for delete using (auth.uid() = user_id);

-- appointments
drop policy if exists "appts_select_own" on public.vet_appointments;
create policy "appts_select_own" on public.vet_appointments
for select using (auth.uid() = user_id);

drop policy if exists "appts_insert_own" on public.vet_appointments;
create policy "appts_insert_own" on public.vet_appointments
for insert with check (auth.uid() = user_id);

drop policy if exists "appts_update_own" on public.vet_appointments;
create policy "appts_update_own" on public.vet_appointments
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "appts_delete_own" on public.vet_appointments;
create policy "appts_delete_own" on public.vet_appointments
for delete using (auth.uid() = user_id);

-- medications
drop policy if exists "meds_select_own" on public.medications;
create policy "meds_select_own" on public.medications
for select using (auth.uid() = user_id);

drop policy if exists "meds_insert_own" on public.medications;
create policy "meds_insert_own" on public.medications
for insert with check (auth.uid() = user_id);

drop policy if exists "meds_update_own" on public.medications;
create policy "meds_update_own" on public.medications
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "meds_delete_own" on public.medications;
create policy "meds_delete_own" on public.medications
for delete using (auth.uid() = user_id);

-- weights
drop policy if exists "weights_select_own" on public.weights;
create policy "weights_select_own" on public.weights
for select using (auth.uid() = user_id);

drop policy if exists "weights_insert_own" on public.weights;
create policy "weights_insert_own" on public.weights
for insert with check (auth.uid() = user_id);

drop policy if exists "weights_update_own" on public.weights;
create policy "weights_update_own" on public.weights
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "weights_delete_own" on public.weights;
create policy "weights_delete_own" on public.weights
for delete using (auth.uid() = user_id);

-- Usuarios ya existentes antes de crear el trigger: creáles fila en public.usuarios
insert into public.usuarios (id)
select id from auth.users
on conflict (id) do nothing;
