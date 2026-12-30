# Career OS

A personal career workspace for building a career path, researching companies and opportunities, and preparing stronger applications.

## Current status

This is an early application shell, not a finished product. It currently includes:

- Email/password sign-up and sign-in with Supabase
- Owner-scoped data access protected by Supabase Row Level Security
- Overview dashboard
- Job Tracker
- Experience Library
- CV Workshop
- Explore & Research
- Independent Work
- Initial create flows for opportunities and experiences

## Run locally

Serve this directory with any static web server and open `index.html`. The app uses Supabase JS v2 from a CDN.

The browser uses a Supabase publishable key, which is designed for client-side use. Access to personal records must be enforced by database grants and Row Level Security. Never put a Supabase service-role key in browser code or commit personal career data to this repository.

## Data and privacy

Personal records belong in the authenticated user's Supabase account, not in GitHub. Source systems such as Notion and Job Magician should remain unchanged during migration. Imported records should preserve source provenance and be marked for review where dates or metrics conflict.

## Roadmap

- Import existing career experiences, projects, achievements, skills, stories and CV profiles
- Import saved opportunities while preserving original source fields
- Rebuild the Job Magician matching workflow in this interface
- Improve CV layout and add reliable DOCX/PDF exports
- Add company, founder and business-model research
- Add independent-work and experiment tracking

## Security

Before enabling public use, review Supabase RLS policies, auth settings, rate limits, and deployment configuration. Do not expose service-role credentials or personal user data.
