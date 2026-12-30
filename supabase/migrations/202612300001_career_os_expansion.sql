-- Career OS: additive expansion of the initial personal career database.
-- Existing tables and records are preserved. No source data is imported here.

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  website text,
  industry text,
  description text,
  business_model text,
  company_stage text,
  headquarters text,
  source_url text,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  full_name text not null,
  role text,
  person_type text not null default 'contact',
  bio text,
  linkedin_url text,
  relationship_status text,
  notes text,
  source_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.research_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_type text not null default 'other',
  subject_name text,
  company_id uuid references public.companies(id) on delete set null,
  person_id uuid references public.people(id) on delete set null,
  title text not null,
  content text,
  source_url text,
  source_title text,
  published_at date,
  captured_at timestamptz not null default now(),
  confidence text,
  tags text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document_type text not null default 'other',
  title text not null,
  file_name text,
  storage_path text,
  version_label text,
  content_text text,
  source_document_id uuid references public.documents(id) on delete set null,
  related_experience_id uuid references public.experiences(id) on delete set null,
  related_opportunity_id uuid references public.opportunities(id) on delete set null,
  is_current boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.application_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid not null references public.applications(id) on delete cascade,
  event_type text not null,
  title text,
  details text,
  occurred_at timestamptz not null default now(),
  next_step text,
  next_step_date date,
  source text not null default 'user_input',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.business_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  problem text,
  target_customer text,
  value_proposition text,
  business_model text,
  revenue_model text,
  status text not null default 'exploring',
  next_step text,
  notes text,
  source_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_idea_id uuid references public.business_ideas(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  hypothesis text,
  method text,
  success_criteria text,
  result text,
  decision text,
  started_at date,
  completed_at date,
  metrics jsonb not null default '{}'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cv_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  profile_key text not null,
  name text not null,
  target_roles text[] not null default '{}',
  headline text,
  summary text,
  keyword_weights jsonb not null default '{}'::jsonb,
  manual_only boolean not null default false,
  is_default boolean not null default false,
  source text not null default 'job_magician',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, profile_key)
);

-- Preserve provenance and review status when content is imported from older tools.
alter table public.experiences
  add column if not exists source_system text not null default 'user_input',
  add column if not exists source_record_id text,
  add column if not exists verification_status text not null default 'needs_review',
  add column if not exists company_id uuid references public.companies(id) on delete set null,
  add column if not exists raw_source jsonb not null default '{}'::jsonb;

alter table public.projects
  add column if not exists source_system text not null default 'user_input',
  add column if not exists source_record_id text,
  add column if not exists verification_status text not null default 'needs_review',
  add column if not exists raw_source jsonb not null default '{}'::jsonb;

alter table public.evidence
  add column if not exists source_system text not null default 'user_input',
  add column if not exists source_record_id text,
  add column if not exists verification_status text not null default 'needs_review',
  add column if not exists raw_source jsonb not null default '{}'::jsonb;

alter table public.skills
  add column if not exists source_system text not null default 'user_input',
  add column if not exists verification_status text not null default 'needs_review';

alter table public.career_stories
  add column if not exists source_system text not null default 'user_input',
  add column if not exists verification_status text not null default 'needs_review',
  add column if not exists raw_source jsonb not null default '{}'::jsonb;

alter table public.opportunities
  add column if not exists company_id uuid references public.companies(id) on delete set null,
  add column if not exists job_description text,
  add column if not exists requirements text,
  add column if not exists fit_assessment jsonb not null default '{}'::jsonb,
  add column if not exists recommended_profile_id uuid references public.cv_profiles(id) on delete set null,
  add column if not exists source_system text not null default 'user_input',
  add column if not exists source_record_id text,
  add column if not exists raw_source jsonb not null default '{}'::jsonb;

alter table public.applications
  add column if not exists document_id uuid references public.documents(id) on delete set null,
  add column if not exists source_system text not null default 'user_input',
  add column if not exists source_record_id text,
  add column if not exists raw_source jsonb not null default '{}'::jsonb;

alter table public.career_direction
  add column if not exists source_system text not null default 'user_input',
  add column if not exists verification_status text not null default 'needs_review';

-- Indexes for common ownership, relationship, and timeline queries.
create index if not exists companies_user_name_idx on public.companies(user_id, name);
create index if not exists people_user_company_idx on public.people(user_id, company_id);
create index if not exists research_notes_user_captured_idx on public.research_notes(user_id, captured_at desc);
create index if not exists research_notes_company_idx on public.research_notes(company_id);
create index if not exists documents_user_type_idx on public.documents(user_id, document_type);
create index if not exists application_events_app_time_idx on public.application_events(application_id, occurred_at desc);
create index if not exists business_ideas_user_status_idx on public.business_ideas(user_id, status);
create index if not exists experiments_idea_idx on public.experiments(business_idea_id);
create index if not exists cv_profiles_user_default_idx on public.cv_profiles(user_id, is_default);
create index if not exists opportunities_user_status_idx on public.opportunities(user_id, status);
create index if not exists applications_user_status_idx on public.applications(user_id, status);

-- All new tables are private to the authenticated owner.
do $$
declare t text;
begin
  foreach t in array array['companies','people','research_notes','documents','application_events','business_ideas','experiments','cv_profiles']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', 'Owner access', t);
    execute format('create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', 'Owner access', t);
    execute format('revoke all on table public.%I from anon', t);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', t);
  end loop;
end $$;

-- Improve existing owner policies without changing their access model.
drop policy if exists "Own applications only" on public.applications;
create policy "Own applications only" on public.applications for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Own career direction only" on public.career_direction;
create policy "Own career direction only" on public.career_direction for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Own stories only" on public.career_stories;
create policy "Own stories only" on public.career_stories for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Own evidence only" on public.evidence;
create policy "Own evidence only" on public.evidence for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Own experiences only" on public.experiences;
create policy "Own experiences only" on public.experiences for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Own opportunities only" on public.opportunities;
create policy "Own opportunities only" on public.opportunities for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Own projects only" on public.projects;
create policy "Own projects only" on public.projects for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Own skills only" on public.skills;
create policy "Own skills only" on public.skills for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- These functions are not API endpoints. Triggers/event triggers continue to work
-- without granting direct RPC execution to browser roles.
do $ begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $;
alter function public.set_updated_at() set search_path = pg_catalog;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
