# Career OS — Product UX Blueprint

Status: product architecture for the personal-first build  
Principle: one connected career workspace, not a collection of CRUD pages.

## Product promise

Career OS helps a person understand their professional value, discover opportunities, make a convincing case for a role, build independent work, and learn from the results. The experience library is the reusable foundation. Jobs, research, applications, projects and career decisions are connected views over that foundation.

The first release is for one person's real workflow. The public GitHub repository contains reusable application code only. Personal records must remain private; a no-login experience must be implemented through a private access mechanism, never by exposing private records to the public browser.

## Information architecture

Primary navigation:

1. **Home** — a decision-oriented command centre: current focus, next actions, active applications, recent research and independent-work signals.
2. **Discover** — job and opportunity discovery, company and people investigation, industry and business-model research.
3. **Pipeline** — saved opportunities, fit assessment, application stage, contacts, follow-ups and activity history.
4. **Career Library** — experiences, achievements/evidence, skills, projects, stories, education and CV profiles.
5. **Application Studio** — a guided job-to-evidence-to-CV workflow, with a saved workspace for each application.
6. **Independent Work** — ventures, shops, clients, services, social channels, experiments, revenue and learning.
7. **Direction & Learning** — evolving career hypotheses, experiments, feedback, outcomes, skill gaps and decisions.

Global utilities: universal search, quick capture, recent items, help/feedback, sync/privacy status and settings. On small screens, primary navigation becomes a compact bottom bar or drawer; secondary navigation stays within the current section.

## Core user journeys

### A. Turn a vacancy into a tailored application

1. Capture a vacancy by URL, pasted description or an existing saved opportunity.
2. Parse the actual job ad into requirements. Label each item as explicitly stated in the ad or inferred from a role template.
3. Review the role summary: responsibilities, must-haves, nice-to-haves, seniority, location/work model and uncertainties.
4. Run semantic matching against the Career Library. For every requirement show:
   - match class: direct evidence, transferable evidence, partial evidence, or gap;
   - ranked achievement bullets and source experience;
   - a short explanation of why each item is relevant;
   - evidence strength (specificity, ownership, outcome/metric and recency);
   - confidence and any assumptions.
5. User accepts, rejects or manually adds evidence. Never silently invent qualifications or metrics.
6. Select a positioning/CV profile. Show how the structure changes and warn about profile-specific bullet limits.
7. Edit wording in the context of the selected evidence. Keep original wording, prepared wording and application-specific edits separately; provide undo/reset.
8. Preview the actual document at realistic page size. Export PDF first; DOCX is a separate implementation milestone.
9. Save the submitted version, date, job URL and application activity.
10. Capture outcome and feedback later. Feed patterns into career direction without treating one result as proof.

### B. Investigate a company or person

1. Create/open a company or person profile.
2. Capture source links and dated research notes.
3. Connect people to companies and roles; connect companies to industries, products and business models.
4. Record hypotheses separately from verified facts.
5. Link the research to an opportunity, career hypothesis or independent-work idea.
6. Show a source trail and last-researched date.

### C. Develop a career hypothesis

1. Record a direction as a hypothesis, not a permanent identity.
2. Define why it is interesting, what evidence supports it, what is uncertain and what would disconfirm it.
3. Create small tests: targeted applications, conversations, short projects or market research.
4. Capture results and personal energy/interest as distinct signals.
5. Review confidence and priority over time with a visible change history.

### D. Develop independent work

1. Capture a business idea, client, service or existing venture.
2. Track experiments, audience/channel, effort, costs, revenue and outcomes.
3. Link work to reusable projects and evidence in the Career Library.
4. Compare independent work with employment opportunities without forcing them into one pipeline.

## Page-level UX

### Home
- Header: greeting/context, date range, quick capture.
- Primary panel: one recommended next action with its reason.
- Application pipeline snapshot and upcoming follow-ups.
- Career library snapshot (experience/evidence/project counts).
- Research queue and recently viewed companies/people.
- Independent-work snapshot.
- Career signals panel: recurring requirements, emerging strengths, unresolved gaps. Signals must show their underlying records and must not present weak patterns as certainty.

### Discover
- Search-first landing with tabs: Jobs, Companies, People, Industries.
- Saved searches and filters.
- Company/person cards show only grounded information, source and last updated date.
- Research detail uses tabs: Overview, People, Products/business model, Notes & sources, Related opportunities.
- Quick actions: save opportunity, add research note, link to direction, create experiment.

### Pipeline
- Toggle between table and kanban.
- Filters: status, direction, fit label, location, work arrangement, source and date.
- Opportunity detail drawer/page: original job ad, role facts, fit assessment, contacts, application history, notes and next action.
- Fit labels remain categorical unless a calibrated scoring model is explicitly validated. Do not convert subjective labels into fake precision.

### Career Library
- Left-level tabs: Experiences, Evidence, Skills, Projects, Stories, Education, CV Profiles.
- Experience detail shows role context and linked achievement bullets.
- Evidence is the atomic reusable unit. Each bullet has source experience/project, original wording, prepared wording, tags, metrics, ownership, dates, provenance and verification status.
- Skill pages show linked evidence rather than unsupported self-ratings.
- Global search and filters across all library content.
- Editing an experience must not overwrite application-specific CV wording.

### Application Studio
Use a persistent stepper:
1. Job
2. Requirements
3. Evidence
4. Positioning
5. CV editor
6. Preview & export
7. Submitted version

Desktop layout: left step/navigation rail, central working canvas, right context/evidence panel. Mobile: sequential full-width steps. The requirement/evidence view should support requirement-first and evidence-first browsing. Selected evidence is explicit and reversible. Every AI-generated suggestion is labelled as a suggestion until accepted.

### Independent Work
- Overview plus tabs: Ventures, Clients, Services, Experiments, Channels, Revenue.
- Each experiment records hypothesis, action, time/cost, result, interpretation and next decision.
- Link experiments to projects, skills and evidence.

### Direction & Learning
- Direction cards show hypothesis, confidence, priority, status, supporting evidence, counter-evidence and active tests.
- Comparison view across directions: market demand, evidence fit, gaps, personal interest, constraints and next test.
- Learning log captures interview feedback, application results, conversations and project outcomes.
- Timeline shows how a direction changed and why.

## Design system and interaction principles

- Visual tone: calm, editorial, precise and professional; closer to a research/workbench product than an HR portal.
- Use a neutral warm/cool surface palette, restrained deep-green accent, clear typography and generous but efficient spacing.
- Use consistent page headers, action placement, cards, tables, filters, drawers, empty states and inline validation.
- Avoid decorative charts without decisions behind them. Prefer evidence lists, timelines, comparison tables and clear status labels.
- Use progressive disclosure: show the next useful decision first; expose detail on demand.
- All destructive actions require confirmation. Preserve original source data and provide undo where practical.
- Every important AI result must be inspectable, explainable and editable.
- Empty states teach the next action and explain what will become possible after data is added.
- Accessibility: keyboard navigation, visible focus, semantic labels, sufficient contrast and responsive layouts.

## Data and privacy rules

- Source imports are preserved with provenance and original identifiers.
- A reusable achievement/evidence record is separate from an application-specific selected/edited version.
- Job-ad requirements are separate from generic role templates.
- Application outcome is linked to the application, not written back as a mutation of the original job or CV profile.
- Career directions are hypotheses with history, not static profile labels.
- Public repository must never contain personal exports, service-role keys, private access tokens or personal records.
- Do not remove RLS or make private staging/public tables anonymously readable to avoid sign-in.
- The requested no-login personal experience requires a private access mechanism (for example, a server-validated private access link/session) before personal records can be loaded. Until that is implemented and tested, do not expose data through the static public site.

## Delivery sequence and acceptance criteria

### Phase 1 — Foundation and coherent shell
- Finalise navigation and responsive layout.
- Build consistent page templates, global search/quick capture, loading/error/empty states.
- Remove the impression of disconnected CRUD pages.
- Acceptance: every primary section has a coherent landing page, detail view, clear next action and responsive behaviour.

### Phase 2 — Import and Career Library
- Convert staged Job Magician data into private relational records while preserving IDs and source payloads.
- Convert the 196 Notion opportunities and validate counts/relationships.
- Acceptance: every imported record is traceable to its source; no silent loss; duplicates and review flags are visible.

### Phase 3 — Application Studio
- Port Job Magician's actual matching rules and profile-specific CV structures.
- Add semantic interpretation and evidence-strength reasoning, with transparent explanations.
- Acceptance: a real job description produces reviewable requirements, ranked evidence, explicit gaps, editable CV and a saved application-specific version.

### Phase 4 — Discovery and independent work
- Add linked company/person research and venture/experiment workflows.
- Acceptance: records link across sections and can be navigated in both directions.

### Phase 5 — Learning loop and personal access
- Connect outcomes and experiments to direction reviews.
- Implement and security-test private no-login access for the personal instance.
- Acceptance: the owner can open the app without creating an account, private data is not available to unauthorised visitors, and public source code contains no private credentials or data.

## Explicit non-goals for the first release

- A public multi-user SaaS with billing.
- Automated mass job applications.
- A black-box fit score that claims objective certainty.
- Automatic rewriting of the master experience library.
- A complex analytics dashboard before the underlying data is trustworthy.
