# PetCare (mobile-first)

Web app para seguimiento de salud de mascotas (perros y gatos).

## Stack

- React + Vite + TypeScript
- Tailwind CSS
- Supabase (Auth + Postgres + Edge Functions)

## Setup local

1) Instalar dependencias

```bash
npm install
```

2) Crear `.env` (tomá como base `.env.example`)

```bash
cp .env.example .env
```

3) Correr dev server

```bash
npm run dev
```

## Supabase

### Schema

Ejecutá `supabase/schema.sql` en el SQL Editor de tu proyecto Supabase.

### Edge Function (Claude → razas)

La función `supabase/functions/generate-raza` genera y guarda una raza si no existe.

- Setear secrets en Supabase:
  - `ANTHROPIC_API_KEY`
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`

## Seed de razas (30 populares en Argentina)

Este script pre-genera razas en la tabla `razas` (usa Claude solo si falta).

```bash
npm run seed:razas
```

Requiere en `.env`:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ANTHROPIC_API_KEY`

