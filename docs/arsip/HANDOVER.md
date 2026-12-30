LEAD LMS — PROJECT HANDOVER
Last Updated: 30 December 2026 Project: LEAD LMS (Learning & Employee Development LMS) Repository: https://github.com/saalwamohamad-rgb/LEAD-LMS Repository Visibility: Private Default Branch: main Initial Commit: e3a18ff

1. PROJECT OVERVIEW
LEAD LMS is an internal Learning Management System designed to support employee learning, competency development, knowledge management, and organizational learning.
The primary objective is to develop LEAD LMS from its technical foundation into a fully integrated platform used in employees' daily learning activities.
The project is initiated and owned by the user.
The platform is intended to serve three primary user roles:
	1	Employee
	2	Learning Academy
	3	System Administrator
The system should provide a consistent learning experience while maintaining appropriate access control and administrative governance.
2. PROJECT OBJECTIVES
The main objectives are:
	•	Provide employees with a centralized learning platform.
	•	Organize learning modules and competency development.
	•	Support structured learning journeys and evaluations.
	•	Enable knowledge sharing and organizational learning.
	•	Introduce AI-assisted learning experiences.
	•	Implement gamification to encourage learning consistency.
	•	Provide administrative tools for learning management.
	•	Establish a scalable and maintainable technical architecture.
The long-term objective is to make LEAD LMS a reliable internal learning ecosystem rather than simply a collection of online courses.
3. CURRENT TECHNICAL STACK
The current project uses the following technologies:
Layer
Technology
Frontend
React + TypeScript
Build Tool
Vite
Backend
Node.js + Express
Database
PostgreSQL
Database ORM
Drizzle ORM
Authentication
Firebase Authentication
Backend Authentication
Firebase Admin SDK
AI Integration
Google Gemini API
Database Hosting
Google Cloud SQL
Package Manager
Bun (lockfile present)
Important architecture notes:
	•	The application uses an Express middleware-mode integration with Vite.
	•	PostgreSQL is used as the primary relational database.
	•	Drizzle ORM manages database schema and migrations.
	•	Firebase Authentication handles user authentication.
	•	Firebase Admin SDK is used for backend authentication verification.
	•	Gemini is integrated for AI-related functionality.
The exact implementation and configuration must be verified by inspecting the current repository before making architectural changes.
4. REPOSITORY STRUCTURE
The initial source baseline contains 71 files.
Important directories and files:
LEAD-LMS/
├── drizzle/
│   ├── 0001_create_system_test_records.sql
│   ├── 0002_core_learning_experience.sql
│   ├── 0003_knowledge_hub.sql
│   ├── 0004_learning_community.sql
│   ├── 0005_ai_companion_and_interests.sql
│   └── 0006_learning_modules_topics.sql
│
├── src/
│   ├── components/
│   │   ├── ai/
│   │   ├── auth/
│   │   ├── brand/
│   │   ├── layout/
│   │   ├── ui/
│   │   └── views/
│   │
│   ├── data/
│   ├── db/
│   ├── lib/
│   ├── middleware/
│   ├── shared/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── .env.example
├── .gitignore
├── bun.lock
├── firebase-applet-config.json
├── index.html
├── metadata.json
├── package.json
├── README.md
├── server.ts
├── tsconfig.json
└── vite.config.ts
5. EXISTING FEATURES
The following features have been implemented or developed in the existing project baseline. Their current runtime condition must be verified before further development.
5.1 Employee Dashboard
The Employee Home Dashboard includes eight major sections:
	1	Learning snapshot (XP and level).
	2	Eight-week ISO learning streak.
	3	Continue Learning.
	4	Recommended Learning.
	5	New Content.
	6	Notifications.
	7	Milestones.
	8	Weekly Consistency.
The dashboard is intended to provide employees with an overview of their learning activities and progress.
5.2 Explore Learning
The core learning experience includes:
	•	Learning competencies from L1 to L4.
	•	Sequential learning mode.
	•	Guided flexible learning mode.
	•	Hybrid learning mode.
	•	Learning stages.
	•	Worksheets.
	•	Evaluation attempts.
	•	Module feedback.
Worksheet configuration:
	•	None.
	•	Optional.
	•	Required.
Evaluation configuration:
	•	Optional.
	•	Required.
Publishing validation requires at least one question when evaluation is marked as Required.
5.3 My Learning
The My Learning experience includes:
	•	Actual user enrollment.
	•	Learning progress tracking.
	•	Worksheet submissions.
	•	Evaluation attempts.
	•	All, In Progress, and Completed filters.
	•	Learning tier distribution.
5.4 Notification System
Notification functionality includes:
	•	Automatic notification on module publication.
	•	Learning completion notifications.
	•	Learning streak notifications.
	•	Mark as read.
	•	Mark all as read.
	•	User-specific notification isolation.
5.5 Gamification
Existing gamification foundations include:
	•	XP-based learning rewards.
	•	Base XP values of 50, 100, and 150.
	•	Internal levels 4–5.
	•	Learning streaks.
	•	Weekly learning consistency.
Gamification should support learning engagement without compromising the actual learning objectives.
5.6 Knowledge Hub
Knowledge Hub is part of the platform's knowledge management ecosystem.
Related capabilities include:
	•	Knowledge resource types.
	•	Knowledge resources.
	•	Categories.
	•	Topics.
	•	Resource access management.
	•	Resource ownership and attribution.
5.7 Learning Community
The Learning Community is intended to support employee knowledge sharing and interaction.
Related components include:
	•	Learning community views.
	•	Community repositories.
	•	Community moderation.
	•	Community-related database migrations.
5.8 AI Companion
The AI Companion provides AI-assisted learning capabilities.
Related components include:
	•	AI message interface.
	•	Contextual tutor drawer.
	•	AI source retrieval.
	•	AI Companion repository.
	•	User interests and personalization foundations.
	•	Gemini integration.
The actual production readiness and API integration status must be audited.
6. USER ROLES AND ACCESS CONTROL
The project uses three primary roles:
Role
Responsibility
employee
Access learning activities and personal learning dashboard
learning_academy
Manage learning content and learning operations
system_admin
System-level administration and governance
Existing security requirements:
	•	Role-based access control.
	•	User-specific data isolation.
	•	Employees must not access administrative functionality without authorization.
	•	System administrator privileges must be protected.
	•	Users must not be allowed to change their own roles.
	•	The last system administrator must be protected from accidental removal.
These requirements must be preserved during future development.
7. DATABASE MIGRATIONS
The repository currently contains six migration files.
Migration
Scope
0001
System test records
0002
Core Learning Experience
0003
Knowledge Hub
0004
Learning Community
0005
AI Companion and Interests
0006
Learning Modules and Topics
Database changes must follow a controlled migration process.
Do not delete, rewrite, or reorder existing migrations without first understanding the current database state and migration history.
Prefer additive migrations when introducing new functionality.
Never run destructive database operations against a production database without explicit approval and a verified backup.
8. ENVIRONMENT CONFIGURATION
The project uses environment variables for sensitive configuration.
Known environment variable names include:
GEMINI_API_KEY=
APP_URL=

SQL_HOST=
SQL_PORT=
SQL_USER=
SQL_PASSWORD=
SQL_DB_NAME=

SQL_ADMIN_USER=
SQL_ADMIN_PASSWORD=

INITIAL_ADMIN_EMAIL=
Important rules:
	•	Never commit .env.
	•	Never expose API keys, passwords, or private credentials.
	•	.env.example may be committed with placeholders.
	•	Never upload Firebase service account private keys.
	•	Do not copy real production credentials into handover documentation.
The current repository contains firebase-applet-config.json, which holds Firebase client configuration.
Its API key restrictions and Firebase security configuration require a separate security review.
9. CURRENT GITHUB BASELINE
The initial source code has been committed and pushed successfully.
Repository:
https://github.com/saalwamohamad-rgb/LEAD-LMS
Initial commit:
e3a18ff
Commit message:
chore: initial LEAD LMS source baseline
Initial commit statistics:
	•	71 files.
	•	30,128 insertions.
	•	Branch: main.
	•	Repository visibility: Private.
The source baseline is now available on GitHub.
Important distinction:
A successful GitHub push does not mean that the application has been successfully built, tested, deployed, or verified in production.
Those activities remain separate tasks.
10. DEVELOPMENT PRINCIPLES
All future development must follow these principles.
10.1 Preserve Existing Functionality
Do not remove existing features simply to simplify implementation.
Before modifying a component, inspect its dependencies, interfaces, database interactions, and related functionality.
10.2 Understand Before Rebuilding
Do not immediately redesign or rewrite the application.
First understand:
	•	Existing architecture.
	•	Database relationships.
	•	Authentication flow.
	•	API endpoints.
	•	Component dependencies.
	•	Existing user workflows.
10.3 Database Safety
All schema changes must be documented and migrated properly.
Avoid destructive changes.
Preserve existing data and relationships.
10.4 Security First
Never expose sensitive credentials.
Preserve role-based access control and user data isolation.
Review API security, Firebase rules, authentication, and database permissions before production deployment.
10.5 Incremental Development
Work in small, understandable stages.
For every major change:
	1	Inspect existing implementation.
	2	Define the intended change.
	3	Implement the change.
	4	Run appropriate checks.
	5	Review affected functionality.
	6	Commit the changes.
	7	Push to GitHub.
Avoid making large architectural changes without an agreed implementation plan.
11. CURRENT PROJECT PRIORITIES
The next development phases are:
	1	Complete project documentation and handover.
	2	Audit existing source code and architecture.
	3	Verify application setup and local execution.
	4	Audit database schema and relationships.
	5	Review Firebase authentication and security.
	6	Evaluate the current backend architecture.
	7	Establish a consistent design system.
	8	Redesign and improve the overall UI/UX.
	9	Review existing features and complete missing integrations.
	10	Evaluate useful external APIs and open-source software.
	11	Perform comprehensive testing.
	12	Prepare deployment and production readiness.
Backend migration, including potential alternatives such as Supabase, must only be considered after the current architecture has been properly audited and compared.
Do not assume that a backend migration has already been approved.
12. INSTRUCTIONS FOR THE NEXT GPT
You are continuing an existing software development project.
You are not starting a new LMS from scratch.
Your responsibility is to continue developing LEAD LMS while preserving its existing architecture, functionality, decisions, and development history.
Before implementing changes:
	1	Read this HANDOVER.md.
	2	Read ARCHITECTURE.md when available.
	3	Read FEATURE_STATUS.md when available.
	4	Read ROADMAP.md when available.
	5	Read DECISIONS.md when available.
	6	Inspect the actual GitHub repository.
	7	Verify important assumptions against the source code.
	8	Identify incomplete or unverified implementations.
	9	Propose the next logical development step.
Do not assume that a feature is production-ready merely because its component or database migration exists.
Do not invent completed functionality.
Do not unnecessarily repeat work that has already been implemented.
Do not perform destructive operations without explicit approval.
Maintain the project as an evolving internal LMS with a focus on scalability, security, maintainability, and employee learning experience.
13. IMPORTANT HANDOVER NOTE
This document represents the known project context as of 30 December 2026.
Some implementation details and runtime statuses have not yet been independently revalidated against the latest source code.
The next GPT must perform a source-code audit before making major technical decisions.
Primary objective: Continue LEAD LMS from its existing baseline without losing project context or unnecessarily rebuilding completed work.
