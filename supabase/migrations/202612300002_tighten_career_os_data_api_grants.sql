-- Career OS browser access: grant only the operations the signed-in app needs.
do $$
declare t text;
begin
  foreach t in array array[
    'experiences','projects','evidence','skills','career_stories','opportunities',
    'applications','career_direction','companies','people','research_notes',
    'documents','application_events','business_ideas','experiments','cv_profiles'
  ]
  loop
    execute format('revoke all on table public.%I from anon', t);
    execute format('revoke all on table public.%I from authenticated', t);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', t);
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
