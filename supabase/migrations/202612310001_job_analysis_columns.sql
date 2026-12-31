-- Readable columns for the job analysis stored in opportunities.fit_assessment->'deep'.
-- Generated from that JSON, so there is one source of truth.
alter table public.opportunities
  add column if not exists verdict text generated always as (fit_assessment->'deep'->>'verdict') stored,
  add column if not exists cv_to_use text generated always as (fit_assessment->'deep'->>'best_cv_profile') stored,
  add column if not exists must_needs jsonb generated always as (jsonb_path_query_array(coalesce(fit_assessment,'{}'::jsonb), '$.deep.discourse.levels[*] ? (@.level == "must").need')) stored,
  add column if not exists should_needs jsonb generated always as (jsonb_path_query_array(coalesce(fit_assessment,'{}'::jsonb), '$.deep.discourse.levels[*] ? (@.level == "should").need')) stored,
  add column if not exists plus_needs jsonb generated always as (jsonb_path_query_array(coalesce(fit_assessment,'{}'::jsonb), '$.deep.discourse.levels[*] ? (@.level == "plus").need')) stored,
  add column if not exists ad_checked_on text generated always as (fit_assessment->'deep'->>'ad_checked_on') stored;
