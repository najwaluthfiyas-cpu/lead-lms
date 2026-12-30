LEAD LMS — DEVELOPMENT GUIDE
Project: LEAD LMS Document: Development Guide Last Updated: 30 December 2026 Repository: https://github.com/saalwamohamad-rgb/LEAD-LMS Default Branch: main

1. PURPOSE
This document provides operational instructions for developing, maintaining, testing, and extending LEAD LMS.
It is intended for:
	•	Project owners.
	•	Developers.
	•	AI coding assistants.
	•	Future technical contributors.
The primary objective is to ensure that development continues consistently without losing existing functionality, architecture, or project decisions.
LEAD LMS is an existing application. Development must continue from the current GitHub source baseline rather than starting from scratch.
2. DEVELOPMENT ENVIRONMENT
2.1 Current Development Environment
The project owner currently uses:
Component
Environment
Operating System
macOS
Code Editor / Development Tools
Google AI Studio and local development tools
Local Project Directory
~/Documents/LEAD-LMS
Version Control
Git
Repository Hosting
GitHub
Repository Client
GitHub Desktop
Package Manager
Bun lockfile present
Source Repository
Private GitHub repository
The local project directory is:
~/Documents/LEAD-LMS
The GitHub repository is:
https://github.com/saalwamohamad-rgb/LEAD-LMS
2.2 Development Environment Requirements
Known technology requirements:
	•	Node.js runtime.
	•	Bun package manager.
	•	React.
	•	TypeScript.
	•	Vite.
	•	Express.
	•	PostgreSQL.
	•	Drizzle ORM.
	•	Firebase integration.
	•	Google Gemini API integration.
Exact runtime versions must be checked against the actual project configuration.
3. PROJECT INITIALIZATION
Before starting development, verify the local project environment.
3.1 Open the Project
Open Terminal and execute:
cd ~/Documents/LEAD-LMS
Verify the current location:
pwd
Expected directory:
/Users/[username]/Documents/LEAD-LMS
3.2 Verify Git
Check Git installation:
git --version
Check the current branch:
git branch --show-current
Check repository status:
git status
The initial source baseline was committed on the main branch.
3.3 Verify Package Manager
Check whether Bun is installed:
bun --version
The repository includes bun.lock, indicating Bun is part of the existing dependency-management setup.
Before installing dependencies, inspect package.json and the lockfile.
If Bun is available, install dependencies using:
bun install
Do not replace the existing package manager or lockfile without an explicit technical reason.
4. ENVIRONMENT CONFIGURATION
The project uses environment variables for application configuration.
The repository contains:
.env.example
The actual local environment file should be:
.env
4.1 Creating the Local Environment File
If a valid local .env does not already exist:
cp .env.example .env
Populate the required values using the authorized development configuration.
Known environment variable names:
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
The actual required variables and default behavior must be verified against the source code.
4.2 Environment Security Rules
	•	Never commit .env.
	•	Never upload passwords or private credentials to GitHub.
	•	Never paste production credentials into AI conversations.
	•	Never expose Gemini API keys in frontend code.
	•	Never expose Firebase service account private keys.
	•	Keep .env.example free from real secrets.
	•	Use separate credentials for development and production.
If a credential is accidentally exposed, assess whether it must be revoked or rotated.
5. RUNNING THE APPLICATION
Before starting the application, inspect package.json.
Identify the available scripts under the scripts section.
Do not assume development, build, or testing script names without verification.
Common tasks may include:
	•	Starting the Vite development environment.
	•	Starting the Express server.
	•	Running TypeScript checks.
	•	Building the frontend.
	•	Running lint checks.
	•	Executing tests.
Use the actual scripts defined in package.json.
For example, if a development script named dev exists:
bun run dev
If a build script exists:
bun run build
If a TypeScript validation script exists, run the exact script defined in the project configuration.
5.1 Application Startup Verification
After starting the application, verify:
	1	The server starts without errors.
	2	The frontend loads correctly.
	3	Firebase authentication initializes.
	4	Backend API requests respond appropriately.
	5	PostgreSQL connectivity works.
	6	User authentication works.
	7	Role-based navigation works.
	8	Employee and administrative views load correctly.
A successful frontend startup does not automatically confirm that backend services and database connections are working.
6. DEVELOPMENT WORKFLOW
All feature development should follow a controlled workflow.
Step 1 — Understand the Requirement
Before writing code:
	•	Understand the requested feature.
	•	Identify the affected user role.
	•	Identify the existing workflow.
	•	Determine whether the functionality already exists.
	•	Identify potential backend and database dependencies.
Do not immediately write new code based on assumptions.
Step 2 — Inspect Existing Implementation
Inspect relevant files.
For example:
Feature
Relevant Source
Employee Dashboard
EmployeeViews.tsx
Navigation
AppShell.tsx
Profile
ProfileView.tsx
Module Management
ModuleManagementView.tsx
Knowledge Hub
KnowledgeHubView.tsx
AI Companion
AiCompanionView.tsx
Community
LearningCommunityView.tsx
Backend
server.ts
Database Schema
src/db/schema.ts
Authentication
src/middleware/auth.ts
Inspect related repositories and APIs before modifying a feature.
Step 3 — Define the Implementation Scope
Before implementation, document:
	•	Files that will be modified.
	•	Files that may need to be created.
	•	Existing functionality that must be preserved.
	•	Potential database changes.
	•	Potential API changes.
	•	Security implications.
	•	Testing requirements.
Avoid unrelated modifications.
Step 4 — Implement Incrementally
Development should be performed in manageable stages.
Recommended sequence:
	1	Backend or business logic.
	2	Database changes, if required.
	3	API integration.
	4	Frontend implementation.
	5	UI and interaction refinement.
	6	Error handling.
	7	Testing.
The sequence may differ depending on the feature, but existing dependencies must be respected.
Step 5 — Verify Implementation
After development:
	•	Run the available build checks.
	•	Run TypeScript validation.
	•	Review affected API endpoints.
	•	Verify database persistence.
	•	Test relevant user roles.
	•	Test normal and error states.
	•	Check for regressions.
Do not declare a feature complete based solely on successful compilation.
Step 6 — Document Changes
Record:
	•	What changed.
	•	Why it changed.
	•	Which files were modified.
	•	Whether the database changed.
	•	Whether API contracts changed.
	•	Testing results.
	•	Known limitations.
Update the relevant project documentation.
7. GIT AND GITHUB WORKFLOW
GitHub is the primary source-code version control platform for LEAD LMS.
The initial source baseline has already been committed and pushed.
7.1 Current Baseline
Branch: main

Initial commit:
e3a18ff

Commit message:
chore: initial LEAD LMS source baseline
7.2 Before Making Changes
Check repository status:
git status
Ensure the local source code is synchronized with the remote repository before beginning work.
For a clean working tree, update the current branch safely:
git pull --ff-only origin main
Do not use this command blindly if local changes exist. Inspect and preserve those changes first.
7.3 Recommended Branch Strategy
For significant new features, use a separate development branch.
Examples:
git switch -c feat/knowledge-hub-improvements
git switch -c feat/learning-community
git switch -c design/employee-dashboard
Keep main as the stable baseline.
For small documentation-only changes, a direct change to main may be acceptable if the project owner approves.
7.4 Reviewing Changes
Before committing:
git status
Review unstaged changes:
git diff
Review staged changes:
git diff --cached
Check whitespace:
git diff --check
Stage selected changes:
git add [file-or-directory]
Avoid staging unrelated files or local credentials.
7.5 Commit Changes
Use descriptive commit messages.
Examples:
git commit -m "feat: improve knowledge hub filtering"
git commit -m "fix: correct learning progress calculation"
git commit -m "design: refine employee dashboard layout"
7.6 Push Changes
Push the current branch:
git push
For a new branch:
git push -u origin [branch-name]
Use GitHub Desktop when it is easier for authentication and repository management.
7.7 Git Safety Rules
Never execute these commands without understanding their consequences and obtaining appropriate approval:
git reset --hard
git clean -fd
git push --force
Never delete .git.
Never overwrite historical commits unnecessarily.
Never commit production credentials.
8. DATABASE DEVELOPMENT WORKFLOW
Database changes require additional care.
Before changing the database:
	1	Inspect src/db/schema.ts.
	2	Inspect existing migrations.
	3	Inspect affected repositories.
	4	Identify existing relationships.
	5	Verify the target database.
	6	Determine whether the change is additive or destructive.
When a database change is required:
	1	Create a new sequential migration.
	2	Update the Drizzle schema.
	3	Update related repository implementations.
	4	Update backend validation.
	5	Test the migration in a safe environment.
	6	Verify data integrity.
	7	Update DATABASE_REFERENCE.md.
Never run destructive operations on production without explicit approval and a verified backup.
9. API DEVELOPMENT RULES
All API development must preserve established application contracts.
Before creating a new endpoint:
	•	Search for an existing endpoint.
	•	Inspect its authentication requirements.
	•	Inspect its role requirements.
	•	Inspect its request and response structure.
	•	Check whether existing frontend components already consume it.
New API endpoints must:
	•	Validate request inputs.
	•	Enforce authentication.
	•	Enforce role authorization.
	•	Apply user-specific data isolation.
	•	Return consistent responses.
	•	Handle expected errors.
	•	Avoid leaking sensitive information.
API changes must be coordinated with all affected frontend components.
10. UI/UX DEVELOPMENT RULES
LEAD LMS is undergoing a planned UI/UX redesign.
The agreed initial visual direction is:
Modern Creative LMS
10.1 Brand Color Palette
Color
Hex
Intended Use
Primary Navy
#041562
Main brand and primary surfaces
Secondary Blue
#11468F
Secondary accents and navigation
Accent Red
#DA1212
Important actions and highlights
White
#FFFFFF
Dominant background and visual balance
White should remain the dominant interface color.
10.2 Design Principles
	•	Modern and professional.
	•	Clean visual hierarchy.
	•	Balanced information density.
	•	Consistent spacing.
	•	Reusable components.
	•	Responsive layout.
	•	Clear navigation.
	•	Accessible contrast.
	•	Consistent interaction patterns.
10.3 Existing Design Decisions
Employee Home has already been redesigned as the first pilot.
The design direction includes:
	•	Modern Creative LMS.
	•	Balanced information density.
	•	Collapsible sidebar.
	•	White-dominant interface.
	•	Navy and blue visual hierarchy.
	•	Red as a limited accent.
	•	Responsive desktop, tablet, and mobile layouts.
Do not redesign other pages independently without establishing the shared design system first.
10.4 Design Reference Workflow
Pinterest may be used to collect design inspiration.
Figma should be used to translate selected references into structured design specifications.
The implementation should then follow the approved design system.
Do not copy individual Pinterest designs without evaluating their suitability for the LEAD LMS workflow.
11. TESTING STRATEGY
Testing must be performed at multiple levels.
11.1 Build Verification
Verify:
	•	Frontend build.
	•	Backend compilation.
	•	TypeScript checks.
	•	Lint checks where configured.
11.2 Functional Testing
Verify actual user workflows.
Examples:
	•	Employee login.
	•	Module discovery.
	•	Learning enrollment.
	•	Learning progression.
	•	Worksheet submission.
	•	Evaluation.
	•	Learning completion.
	•	XP updates.
	•	Notification delivery.
	•	Knowledge resource access.
	•	AI interactions.
11.3 Role-Based Testing
Test all three roles:
Role
Testing Scope
employee
Learning activities and personal data
learning_academy
Content and learning management
system_admin
Administrative operations
11.4 Integration Testing
Verify connections between:
	•	Frontend and backend.
	•	Backend and PostgreSQL.
	•	Firebase Authentication and backend middleware.
	•	Backend and Gemini.
	•	Learning modules and progress tracking.
	•	Learning completion and XP.
	•	Content publication and notifications.
	•	Knowledge Hub and AI source retrieval.
11.5 Regression Testing
After modifying a feature, verify that related existing functionality remains operational.
Do not test only the newly modified component.
12. DEPLOYMENT STRATEGY
Deployment is a future development phase.
Potential deployment platforms include:
	•	Vercel.
	•	Netlify.
	•	Other suitable hosting platforms.
The final platform must be selected after reviewing:
	•	Express backend compatibility.
	•	PostgreSQL connectivity.
	•	Firebase configuration.
	•	Environment variable management.
	•	Server runtime requirements.
	•	Background or long-running processes.
	•	Deployment cost.
	•	Monitoring and logging requirements.
Do not deploy the current application to production before completing architecture and security reviews.
Use a staging environment for controlled integration testing when appropriate.
13. EXTERNAL TOOLS AND INTEGRATIONS
The following tools are being considered for the future development workflow.
Tool
Intended Purpose
Status
GitHub
Source code and version control
Connected
GitHub Desktop
Local Git management
Connected
Figma
UI/UX design and prototyping
Planned
Supabase
Potential backend/database alternative
Under evaluation
Vercel
Potential application deployment
Planned
Netlify
Potential application deployment
Planned
Codex Security
Security review and code analysis
To be evaluated
Pinterest
Design inspiration and references
Used as reference source
These integrations must be introduced based on actual project needs.
Do not connect or migrate every service simply because it is available.
14. POTENTIAL OPEN-SOURCE INTEGRATIONS
Future development may evaluate open-source tools that can improve the LMS experience.
Potential areas include:
	•	Rich text editors.
	•	Document viewers.
	•	Video learning components.
	•	Quiz and assessment interfaces.
	•	File upload and processing.
	•	Learning analytics.
	•	Search functionality.
	•	Notification interfaces.
Every proposed integration must be evaluated for:
	1	Licensing.
	2	Security.
	3	Maintenance activity.
	4	Compatibility.
	5	Performance.
	6	Accessibility.
	7	Integration complexity.
	8	Operational cost.
Do not introduce external software without understanding its license and technical implications.
15. AI CODING ASSISTANT WORKING RULES
Any AI assistant working on LEAD LMS must follow these rules:
	1	Read the project handover documents first.
	2	Inspect the actual source code before making changes.
	3	Explain the purpose of proposed modifications.
	4	Identify affected files.
	5	Avoid inventing implementation details.
	6	Do not assume an integration is complete without testing.
	7	Preserve existing features.
	8	Work incrementally.
	9	Provide clear verification results.
	10	Document important decisions.
For interactive guidance with the project owner:
	•	Give instructions in manageable steps.
	•	Prefer one terminal command or logical task at a time.
	•	Explain what the command does.
	•	Wait for the actual result before proceeding.
	•	Never ask the owner to expose passwords, API keys, or private credentials.
	•	Do not claim an operation succeeded before receiving confirmation.
16. CURRENT DEVELOPMENT PRIORITIES
The recommended immediate sequence is:
	1	Complete all project handover documents.
	2	Verify GitHub repository integrity.
	3	Connect GitHub to the next ChatGPT account.
	4	Perform a comprehensive source-code audit.
	5	Verify local application startup.
	6	Audit backend and database architecture.
	7	Evaluate Supabase and other infrastructure alternatives.
	8	Establish a shared design system.
	9	Redesign remaining LMS menus.
	10	Verify cross-feature business logic.
	11	Evaluate APIs and open-source integrations.
	12	Establish staging deployment.
	13	Perform integration, regression, and security testing.
	14	Prepare production deployment.
The order may be adjusted based on audit findings, but architecture and security must be understood before major changes.
17. FINAL DEVELOPMENT PRINCIPLE
LEAD LMS must be developed as a cohesive learning ecosystem.
The goal is not simply to create attractive pages or add more features.
The goal is to ensure that:
	•	Every feature has a clear purpose.
	•	Every workflow is connected.
	•	Data remains consistent.
	•	Permissions are secure.
	•	The user experience is coherent.
	•	The system is maintainable.
	•	Future development does not break existing functionality.
Build incrementally. Verify continuously. Preserve existing work. Document important decisions.

END OF DOCUMENT — DEVELOPMENT_GUIDE.md
