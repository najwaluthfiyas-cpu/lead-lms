LEAD LMS — PROJECT DECISION LOG
Project: LEAD LMS Document: Project Decisions Last Updated: 30 December 2026 Repository: https://github.com/saalwamohamad-rgb/LEAD-LMS Branch: main Document Status: Initial Decision Register

1. PURPOSE
This document records important product, technical, architectural, design, and development decisions made during LEAD LMS development.
Its objectives are to:
	•	Preserve decisions across development sessions.
	•	Prevent unnecessary changes to approved implementations.
	•	Maintain consistency between developers and AI assistants.
	•	Distinguish approved decisions from proposals.
	•	Provide a reference for future architectural discussions.
All future contributors must review this document before proposing major changes.
2. DECISION STATUS DEFINITIONS
Status
Meaning
APPROVED
Explicitly agreed upon by the project owner.
PROVISIONAL
Agreed as a temporary direction pending further evaluation.
UNDER EVALUATION
Being investigated; no final decision.
PROPOSED
Suggested but not yet approved.
DEFERRED
Intentionally postponed.
REJECTED
Not selected by the project owner.
A proposal must never be treated as an approved decision.
3. PRODUCT AND PROJECT DIRECTION
D-001 — LEAD LMS as an Internal Learning Ecosystem
Status: APPROVED
Decision:
LEAD LMS is intended to become an integrated internal Learning Management System supporting employee learning, competency development, knowledge management, and organizational learning.
Implications:
	•	The platform must support real employee learning workflows.
	•	Features must work together rather than operate as isolated modules.
	•	User experience and learning outcomes must remain central.
	•	Future development must prioritize functionality, maintainability, and scalability.
D-002 — Preserve Existing Application Development
Status: APPROVED
Decision:
The existing application developed in Google AI Studio must be treated as the foundation of LEAD LMS.
The project must not be recreated from scratch without a compelling and explicitly approved reason.
Implications:
	•	Preserve existing source code.
	•	Preserve working features.
	•	Audit before rebuilding.
	•	Avoid unnecessary duplication.
	•	Use incremental improvements.
4. TECHNICAL ARCHITECTURE DECISIONS
D-003 — Existing Technology Stack
Status: PROVISIONAL — CURRENT IMPLEMENTATION
Decision:
The existing technology stack is retained as the baseline until a comprehensive architecture audit is completed.
Current technologies:
Layer
Technology
Frontend
React + TypeScript
Build
Vite
Backend
Express + Node.js
Database
PostgreSQL
ORM
Drizzle ORM
Authentication
Firebase Authentication
Backend Identity
Firebase Admin SDK
AI
Google Gemini
Database Hosting
Google Cloud SQL
Implications:
	•	Do not replace existing infrastructure before auditing it.
	•	Evaluate technical limitations and operational costs.
	•	Preserve existing data and functionality.
	•	Document any approved architectural changes.
D-004 — Supabase Backend Evaluation
Status: UNDER EVALUATION
Decision:
Supabase is being considered as a potential backend or infrastructure alternative.
However, migration has not been approved.
Evaluation criteria:
	•	PostgreSQL compatibility.
	•	Authentication integration.
	•	Row Level Security.
	•	Storage capabilities.
	•	Realtime capabilities.
	•	Existing Express dependencies.
	•	Drizzle ORM compatibility.
	•	Migration complexity.
	•	Data preservation.
	•	Security.
	•	Operational cost.
Important:
Do not migrate the existing database or authentication system simply because Supabase is available.
A technical comparison and migration feasibility assessment must be completed before requesting project-owner approval.
D-005 — GitHub as the Source Code Repository
Status: APPROVED
Decision:
GitHub is the central source-code version control platform for LEAD LMS.
Repository:
https://github.com/saalwamohamad-rgb/LEAD-LMS
Repository visibility: Private.
Default branch: main.
Initial commit:
e3a18ff
Commit message:
chore: initial LEAD LMS source baseline
Implications:
	•	Preserve Git history.
	•	Commit meaningful changes.
	•	Review staged changes before committing.
	•	Keep credentials out of GitHub.
	•	Use branches for substantial development work.
	•	Maintain a stable main branch.
5. USER ROLES AND SECURITY DECISIONS
D-006 — Three Primary User Roles
Status: APPROVED
Decision:
The application recognizes three primary roles:
	1	employee
	2	learning_academy
	3	system_admin
Role-based access control must remain enforced by the backend.
D-007 — Administrative Security
Status: APPROVED
Decision:
The following safeguards must be preserved:
	•	Users cannot change their own roles.
	•	System administrator privileges must be protected.
	•	The last system administrator cannot be accidentally removed.
	•	Unauthorized users cannot access restricted administrative functionality.
	•	User-specific data must remain isolated.
Any changes to RBAC require an explicit security review.
D-008 — Credential Protection
Status: APPROVED
Decision:
Sensitive credentials must never be committed to the repository.
Protected information includes:
	•	Gemini API keys.
	•	Database passwords.
	•	Firebase service account private keys.
	•	OAuth client secrets.
	•	Access tokens.
	•	Private authentication credentials.
The .env file must remain excluded through .gitignore.
.env.example may be committed only when it contains placeholders or empty values.
Firebase client configuration must be distinguished from server-side private credentials and must receive appropriate API restrictions and security configuration.
6. LEARNING EXPERIENCE DECISIONS
D-009 — Learning Competency Structure
Status: APPROVED — EXISTING IMPLEMENTATION
Decision:
The Core Learning Experience uses four competency levels:
	•	L1
	•	L2
	•	L3
	•	L4
The learning progression supports:
	•	Sequential.
	•	Guided Flexible.
	•	Hybrid.
Future modifications must preserve existing learning progression behavior unless explicitly approved.
D-010 — Worksheet Configuration
Status: APPROVED — EXISTING IMPLEMENTATION
Decision:
Learning modules support three worksheet configurations:
Configuration
Meaning
None
No worksheet
Optional
Submission is optional
Required
Submission is mandatory
The configuration must remain synchronized between module authoring, employee learning, and completion logic.
D-011 — Evaluation Configuration
Status: APPROVED — EXISTING IMPLEMENTATION
Decision:
Evaluation supports:
	•	Optional.
	•	Required.
When evaluation is Required, the publishing process must validate that at least one question exists.
Evaluation configuration must remain synchronized across authoring, publishing, employee learning, and completion workflows.
D-012 — Gamification Rules
Status: APPROVED — EXISTING IMPLEMENTATION
Decision:
The existing gamification foundation uses the following base XP values:
Activity Level
Base XP
Basic
50
Intermediate
100
Advanced
150
Learning streaks, XP transactions, and level progression must be preserved.
Any changes to XP rules must be evaluated for duplicate rewards, historical consistency, and existing employee progress.
7. LEARNING INTERESTS DECISIONS
D-013 — Content-Driven Dynamic Learning Topics
Status: APPROVED — IMPLEMENTED IN EXISTING BASELINE
Decision:
Learning Interests must use a content-driven dynamic topic system rather than relying exclusively on a static topic catalog.
Available topics are derived from published learning modules and published Knowledge Hub resources.
The predefined 22-topic catalog remains available as a reference and autocomplete source for Learning Academy when creating content.
Key rules:
	1	Published content determines which topics employees can select.
	2	Draft content must not appear as an available employee interest.
	3	Archived content must not appear as a new available interest.
	4	Duplicate topics across modules and Knowledge Hub resources must be deduplicated.
	5	Existing saved interests must not be silently deleted when their source content is archived.
	6	Invalid topic submissions must be rejected.
	7	Learning recommendations and AI functionality must use the saved interests appropriately.
Implications:
Do not revert Learning Interests to the previous static-only catalog.
Do not introduce a separate topic system that conflicts with the existing implementation.
8. DESIGN AND UI/UX DECISIONS
D-014 — Modern Creative LMS Design Direction
Status: APPROVED
Decision:
The approved visual direction is:
Modern Creative LMS
The design should feel modern, professional, creative, and suitable for an internal enterprise learning platform.
The interface should not look overly formal, cluttered, or visually monotonous.
D-015 — Approved Brand Color Palette
Status: APPROVED
Decision:
The approved brand palette is:
Color
Hex
RGB
Usage
Primary Navy
#041562
rgb(4, 21, 98)
Main brand identity
Secondary Blue
#11468F
rgb(17, 70, 143)
Navigation and secondary accents
Accent Red
#DA1212
rgb(218, 18, 18)
Important highlights
White
#FFFFFF
rgb(255, 255, 255)
Dominant background
Important design requirements:
	•	White must remain a dominant color.
	•	Navy provides the primary visual identity.
	•	Blue provides supporting visual hierarchy.
	•	Red must be used selectively.
	•	Do not replace the palette without approval.
D-016 — Balanced Information Density
Status: APPROVED
Decision:
The interface should use balanced information density.
Avoid:
	•	Excessively empty layouts.
	•	Overcrowded dashboards.
	•	Oversized cards without functional purpose.
	•	Excessive decorative elements.
	•	Unnecessary scrolling.
Information must be organized according to user priorities and workflows.
D-017 — Collapsible Sidebar
Status: APPROVED
Decision:
The application uses a collapsible sidebar.
The sidebar must support:
	•	Expanded navigation.
	•	Collapsed navigation.
	•	Clear active navigation states.
	•	Tooltips when collapsed.
	•	Accessible interaction.
	•	Responsive behavior.
Do not remove the collapsible navigation pattern without approval.
D-018 — Employee Home as the First Redesign Pilot
Status: APPROVED — IMPLEMENTED
Decision:
Employee Home was selected as the first pilot for the Modern Creative LMS redesign.
The pilot includes:
	•	Welcome and hero section.
	•	Snapshot cards.
	•	Continue Learning.
	•	Recommended for You.
	•	New Learning Content.
	•	Notification Preview.
	•	Weekly Consistency.
	•	Milestone Summary.
The pilot also introduced refinements to sidebar tooltips and responsive card layouts.
The remaining menus should follow a shared design system rather than being redesigned independently.
D-019 — UI-Only Redesign Must Preserve Live Functionality
Status: APPROVED
Decision:
The initial redesign scope must not unnecessarily modify backend functionality.
During UI-only redesign:
	•	Preserve existing API contracts.
	•	Preserve database schemas.
	•	Preserve Firebase Authentication.
	•	Preserve RBAC.
	•	Preserve gamification logic.
	•	Preserve notification logic.
	•	Preserve AI integrations.
	•	Preserve existing live data bindings.
Backend changes must be handled as separate, explicitly scoped tasks.
9. DESIGN REFERENCE AND DEVELOPMENT TOOL DECISIONS
D-020 — Pinterest as a Design Inspiration Source
Status: APPROVED
Decision:
Pinterest may be used to collect design references and inspiration for LEAD LMS.
However, Pinterest references must be translated into a consistent product design rather than copied without evaluation.
D-021 — Figma as a Design Planning Tool
Status: PLANNED
Decision:
Figma is intended to support:
	•	Design specifications.
	•	Wireframes.
	•	Prototypes.
	•	Component systems.
	•	Design consistency.
The integration and workflow are not yet finalized.
D-022 — GitHub as the Development Baseline
Status: APPROVED
Decision:
The local GitHub repository is the source-code baseline for future development.
Google AI Studio remains part of the project's development history, but future work should be managed through a controlled source-code workflow.
Do not assume that connecting another tool automatically synchronizes all project changes.
10. DEPLOYMENT DECISIONS
D-023 — Deployment Before Production Release
Status: APPROVED IN PRINCIPLE
Decision:
The project should establish a staging deployment environment before production release.
Potential deployment platforms:
	•	Vercel.
	•	Netlify.
	•	Other technically suitable hosting platforms.
The final platform has not been selected.
Important considerations:
	•	Express backend compatibility.
	•	PostgreSQL connectivity.
	•	Authentication domain configuration.
	•	Environment variable management.
	•	Runtime compatibility.
	•	Monitoring.
	•	Deployment costs.
Do not deploy to production before security and integration testing.
11. OPEN-SOURCE AND API INTEGRATION DECISIONS
D-024 — Evaluate Integrations Based on Actual Needs
Status: APPROVED
Decision:
LEAD LMS may integrate APIs and open-source software to improve functionality.
Potential areas include:
	•	Rich text editing.
	•	Document viewing.
	•	Video learning.
	•	Assessments.
	•	File management.
	•	Search.
	•	Analytics.
	•	AI-assisted learning.
Every integration must be evaluated for licensing, security, compatibility, maintenance, and operational cost.
Do not add integrations solely because they are popular or available.
12. DEVELOPMENT GOVERNANCE
D-025 — Incremental Development
Status: APPROVED
Decision:
Development must proceed incrementally.
Each significant task should follow:
	1	Inspect.
	2	Analyze.
	3	Define scope.
	4	Obtain approval where required.
	5	Implement.
	6	Test.
	7	Review.
	8	Document.
	9	Commit.
	10	Push.
Avoid unnecessary large-scale changes.
D-026 — Preserve Existing Functionality
Status: APPROVED
Decision:
Existing functionality must not be removed, replaced, or simplified without understanding its dependencies and obtaining appropriate approval.
A redesign must not be used as an excuse to remove working features.
D-027 — Evidence-Based Verification
Status: APPROVED
Decision:
Implementation status must be based on evidence.
Examples:
	•	A successful build does not prove API functionality.
	•	A visible UI does not prove database persistence.
	•	A database table does not prove a workflow is complete.
	•	A successful API response does not prove correct authorization.
	•	A successful deployment does not prove production readiness.
Every important feature must be verified at the appropriate technical level.
D-028 — Step-by-Step Project Owner Guidance
Status: APPROVED
Decision:
When guiding the project owner through technical operations:
	•	Explain the purpose of each step.
	•	Use manageable instructions.
	•	Prefer one logical task at a time.
	•	Explain terminal commands before asking the owner to execute them.
	•	Wait for actual results.
	•	Never assume success.
	•	Never ask the owner to expose credentials.
The project owner must understand important technical decisions rather than simply execute commands.
13. DEFERRED DECISIONS
The following decisions are intentionally postponed.
Topic
Current Status
Required Before Approval
Supabase migration
Under evaluation
Architecture and migration assessment
Final hosting platform
Deferred
Runtime and cost comparison
Final deployment architecture
Deferred
Backend and infrastructure audit
Figma integration
Planned
Design workflow definition
Codex Security integration
Planned
Tool capability and security assessment
Additional open-source tools
Deferred
Feature-specific evaluation
Production release
Deferred
Full testing and security approval
14. CHANGE CONTROL
Any major decision affecting the following areas requires explicit project-owner approval:
	•	Database migrations.
	•	Backend replacement.
	•	Authentication replacement.
	•	RBAC modifications.
	•	API contract changes.
	•	Production infrastructure.
	•	Security configuration.
	•	Data deletion or transformation.
	•	Major UI/UX direction.
	•	Gamification business rules.
	•	Removal of existing features.
When an approved decision changes:
	1	Record the previous decision.
	2	Document the reason for the change.
	3	Record the new decision.
	4	Update affected documentation.
	5	Identify migration or implementation consequences.
Do not silently overwrite important historical decisions.
15. INSTRUCTIONS FOR FUTURE GPT
The next GPT must:
	1	Read all project handover documents.
	2	Treat APPROVED decisions as binding constraints.
	3	Treat PROVISIONAL decisions as temporary.
	4	Treat UNDER EVALUATION items as unresolved.
	5	Never interpret proposals as approvals.
	6	Ask for approval before major architectural changes.
	7	Update this decision log when new significant decisions are made.
	8	Preserve the project's development history.
If source code contradicts an older decision, investigate the discrepancy and discuss it with the project owner before making changes.

16. FINAL PROJECT PRINCIPLE
LEAD LMS should be developed through deliberate, incremental, and evidence-based decisions.
The objective is to build a reliable internal learning ecosystem that combines:
	•	Strong technical foundations.
	•	Consistent user experience.
	•	Meaningful learning functionality.
	•	Secure data management.
	•	Integrated learning workflows.
	•	Sustainable future development.
Do not rebuild what already works. Do not change what has been approved without reason. Do not assume what has not been verified.

END OF DOCUMENT — DECISIONS.md
