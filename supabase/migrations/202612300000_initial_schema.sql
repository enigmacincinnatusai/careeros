-- Career OS initial schema. Personal rows are isolated by user_id and RLS.
create extension if not exists pgcrypto;

create table if not exists public.experiences (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null,
 organization text,
 experience_type text default 'employment',
 location text,
 start_date date,
 end_date date,
 is_current boolean default false,
 summary text,
 responsibilities text,
 metadata jsonb default '{}'::jsonb,
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);
create table if not exists public.projects (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 experience_id uuid references public.experiences(id) on delete set null,
 name text not null,
 description text,
 role text,
 start_date date,
 end_date date,
 status text default 'active',
 metadata jsonb default '{}'::jsonb,
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);
create table if not exists public.skills (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null,
 category text,
 proficiency text,
 description text,
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);
create table if not exists public.evidence (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 experience_id uuid references public.experiences(id) on delete set null,
 project_id uuid references public.projects(id) on delete set null,
 skill_id uuid references public.skills(id) on delete set null,
 title text not null,
 evidence_type text,
 description text,
 metric_value text,
 metric_unit text,
 source_url text,
 date_recorded date,
 metadata jsonb default '{}'::jsonb,
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);
create table if not exists public.career_stories (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 experience_id uuid references public.experiences(id) on delete set null,
 project_id uuid references public.projects(id) on delete set null,
 title text not null,
 story_type text,
 situation text,
 task text,
 action text,
 result text,
 lesson text,
 tags text[] default '{}',
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);
create table if not exists public.opportunities (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null,
 company text,
 opportunity_type text default 'job',
 location text,
 work_arrangement text,
 source text,
 url text,
 description text,
 fit_score numeric,
 status text default 'to_review',
 notes text,
 discovered_at timestamptz,
 closing_date date,
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);
create table if not exists public.applications (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 opportunity_id uuid references public.opportunities(id) on delete set null,
 status text default 'planning',
 applied_at date,
 cv_version text,
 cover_letter text,
 interview_notes text,
 feedback text,
 next_step text,
 next_step_date date,
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);
create table if not exists public.career_direction (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 category text,
 title text not null,
 description text,
 confidence text,
 status text default 'exploring',
 priority integer,
 notes text,
 created_at timestamptz default now(),
 updated_at timestamptz default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = pg_catalog
as $$ begin new.updated_at = now(); return new; end $$;

do $$
declare t text; p text;
begin
 foreach t in array array['experiences','projects','skills','evidence','career_stories','opportunities','applications','career_direction']
 loop
  p := case t when 'applications' then 'Own applications only' when 'career_direction' then 'Own career direction only' when 'career_stories' then 'Own stories only' when 'evidence' then 'Own evidence only' when 'experiences' then 'Own experiences only' when 'opportunities' then 'Own opportunities only' when 'projects' then 'Own projects only' else 'Own skills only' end;
  execute format('alter table public.%I enable row level security',t);
  execute format('drop policy if exists %I on public.%I',p,t);
  execute format('create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',p,t);
  execute format('revoke all on table public.%I from anon',t);
  execute format('grant select, insert, update, delete on table public.%I to authenticated',t);
  execute format('drop trigger if exists set_updated_at on public.%I',t);
  execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',t);
 end loop;
end $$;
