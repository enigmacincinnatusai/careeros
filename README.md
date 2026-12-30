# Career OS

Career OS is a private workspace for career development, job applications, evidence-based CV tailoring, company research and independent ventures.

## Current build

The static web app is built with HTML/CSS/JavaScript and Supabase Auth + Postgres. It includes:

- Private sign-in and account creation
- Overview dashboard
- Job tracker with status pipeline and opportunity records
- Experience Library for roles, achievements, projects, skills and interview stories
- CV Workshop with profile selection, evidence selection, job-description comparison and print-to-PDF output
- Explore & Research for companies, people and research notes
- Independent Work for business ideas and experiments

The matching panel currently uses a transparent keyword-overlap baseline. The original Job Magician matching weights and automatic evidence selection are preserved in the private import staging source and are the next matching-engine integration task.

## Run / deploy

This is a static site. No build command is required.

- Netlify: import this repository and publish the repository root. `netlify.toml` already sets the publish directory to `.`.
- Local: serve this directory with any static web server.

## Supabase setup

1. Create a Supabase project.
2. Apply the migrations in `supabase/migrations` in filename order.
3. Copy the project URL and publishable key into `app.js`.
4. Add the deployed site's URL to Supabase Auth's Site URL and redirect URL allowlist.

The browser uses only a publishable key. Never expose a service-role or secret key in frontend code.

## Data model and privacy

Personal data belongs in the signed-in user's Supabase account, not in this public repository. Every exposed personal table uses Row Level Security and owner-scoped policies. The source Notion and Job Magician exports should be preserved during migration, and imported facts should retain provenance and review flags.

## Roadmap

- Port the full Job Magician matching and profile-weighting logic
- Finish import of existing Notion and Job Magician records
- Improve CV editing and add reliable DOCX export
- Expand application timeline, interview notes and follow-ups
- Add richer research links between companies, founders, roles and business models
- Add independent-work client and experiment tracking

## Status

This is an active early build. The matching engine and data import are not yet complete.


## Product UX blueprint

See [PRODUCT_UX.md](./PRODUCT_UX.md) for the complete product architecture, navigation, core user journeys, page-level UX, interaction principles, privacy requirements and phased acceptance criteria. The current interface is an early prototype and should not be treated as the finished Career OS experience.
