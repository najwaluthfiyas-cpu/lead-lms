LEAD LMS — PRODUCT & DEVELOPMENT ROADMAP
Project: LEAD LMS Document: Product and Development Roadmap Last Updated: 30 December 2026 Repository: https://github.com/saalwamohamad-rgb/LEAD-LMS Current Branch: main

1. PRODUCT VISION
LEAD LMS is intended to become an integrated internal Learning Management System that supports continuous employee development, competency improvement, knowledge sharing, and organizational learning.
The long-term vision is to transform LEAD LMS from its existing application foundation into a reliable daily learning platform for employees.
The platform should integrate:
	•	Structured learning management.
	•	Competency-based development.
	•	Personalized learning recommendations.
	•	Knowledge management.
	•	Learning community.
	•	AI-assisted learning.
	•	Learning analytics.
	•	Gamification.
	•	Administrative governance.
The objective is not simply to add more features, but to build a cohesive learning ecosystem in which every feature supports the employee learning journey.
2. CURRENT PROJECT POSITION
As of 30 December 2026:
Area
Current Position
Initial application
Developed in Google AI Studio
Source code export
Completed
Local development repository
Established
GitHub repository
Created and connected
Initial Git commit
Completed
Initial GitHub push
Completed
Project documentation
Handover documentation being prepared
Architecture audit
Pending
Database audit
Pending
Security audit
Initial checks completed; comprehensive audit pending
Backend migration decision
Not yet approved
UI/UX redesign
Employee Home pilot completed
Remaining page redesign
Pending
Comprehensive integration testing
Pending
Staging deployment
Pending
Production deployment
Pending
The project must continue from the existing GitHub baseline.
Do not recreate the application from scratch.
3. DEVELOPMENT STRATEGY
The development strategy follows these principles:
	1	Secure and document the existing source code.
	2	Understand the current technical architecture.
	3	Audit existing functionality and business logic.
	4	Evaluate infrastructure and backend alternatives.
	5	Establish a consistent design system.
	6	Improve the user experience incrementally.
	7	Verify integration between features.
	8	Introduce useful APIs and open-source software.
	9	Deploy to a controlled testing environment.
	10	Complete security, integration, and regression testing.
	11	Prepare production deployment.
Development must be incremental and evidence-based.
Do not begin major redesign or backend migration before understanding the existing implementation.
4. PHASE 1 — SOURCE CODE HANDOVER
Priority: CRITICAL
Objective: Establish a reliable and documented source-code baseline that can be continued by another developer or AI assistant.
Activities
	•	Complete project handover documentation.
	•	Verify the GitHub repository.
	•	Verify source-code integrity.
	•	Document architecture.
	•	Document existing features.
	•	Document database structure.
	•	Document technical decisions.
	•	Document future development priorities.
	•	Prepare instructions for the next ChatGPT account.
	•	Connect the next development environment to GitHub.
Expected Deliverables
	•	HANDOVER.md
	•	ARCHITECTURE.md
	•	FEATURE_STATUS.md
	•	DATABASE_REFERENCE.md
	•	DEVELOPMENT_GUIDE.md
	•	ROADMAP.md
	•	DECISIONS.md
Completion Criteria
	•	All documentation is available in the repository.
	•	Important project decisions are documented.
	•	The next GPT can understand the project without reconstructing its history.
	•	The repository remains private.
	•	Source-code history is preserved.
5. PHASE 2 — TECHNICAL AND ARCHITECTURE AUDIT
Priority: CRITICAL
Objective: Understand the actual implementation before making major technical changes.
5.1 Frontend Audit
Review:
	•	React component hierarchy.
	•	Application entry points.
	•	Navigation and routing.
	•	Reusable UI components.
	•	State management.
	•	API consumption.
	•	Authentication state.
	•	Responsive behavior.
	•	Error and loading states.
5.2 Backend Audit
Review:
	•	Express server configuration.
	•	API endpoint inventory.
	•	Middleware.
	•	Authentication verification.
	•	Role-based authorization.
	•	Business logic.
	•	Repository patterns.
	•	Error handling.
	•	Logging.
	•	Data validation.
5.3 Database Audit
Review:
	•	PostgreSQL schema.
	•	Existing tables.
	•	Foreign-key relationships.
	•	Indexes.
	•	Database constraints.
	•	Migration history.
	•	Production migration status.
	•	Connection management.
	•	Backup and recovery strategy.
5.4 Authentication and Security Audit
Review:
	•	Firebase Authentication.
	•	Firebase Admin SDK.
	•	Token verification.
	•	RBAC enforcement.
	•	User data isolation.
	•	API key restrictions.
	•	Firebase Security Rules.
	•	App Check.
	•	Environment variable handling.
	•	Database permissions.
	•	API security.
5.5 Feature Integration Audit
Verify connections between:
	•	Employee Dashboard and learning data.
	•	Explore Learning and Module Management.
	•	My Learning and enrollment.
	•	Learning completion and XP.
	•	Evaluation and learning progression.
	•	Content publication and notifications.
	•	Knowledge Hub and AI Companion.
	•	Learning Community and moderation.
	•	User roles and administrative operations.
Expected Deliverables
	•	Technical audit report.
	•	API endpoint inventory.
	•	Database relationship map.
	•	Authentication and authorization flow.
	•	Feature dependency map.
	•	Identified technical risks.
	•	Recommended improvement plan.
Completion Criteria
The team understands how the existing application actually works and has identified the necessary changes.
No major backend migration should begin before this phase is completed.
6. PHASE 3 — INFRASTRUCTURE AND BACKEND STRATEGY
Priority: HIGH
Objective: Determine the most suitable long-term infrastructure without unnecessarily replacing working components.
6.1 Evaluate Existing Architecture
The current architecture includes:
	•	React.
	•	TypeScript.
	•	Vite.
	•	Express.
	•	PostgreSQL.
	•	Drizzle ORM.
	•	Firebase Authentication.
	•	Google Cloud SQL.
	•	Google Gemini API.
Evaluate its strengths, limitations, scalability, maintenance requirements, and operational costs.
6.2 Evaluate Supabase
Supabase is being considered as a potential alternative or complementary backend platform.
Evaluate:
	•	PostgreSQL hosting.
	•	Authentication.
	•	Row Level Security.
	•	Storage.
	•	Realtime capabilities.
	•	Edge Functions.
	•	Database management.
	•	Integration with existing Drizzle ORM.
	•	Migration complexity.
	•	Cost and scalability.
6.3 Backend Decision
Compare at least two approaches:
Option A — Maintain the current architecture
Continue using PostgreSQL on Google Cloud SQL, Firebase Authentication, Express, and Drizzle.
Option B — Migrate selected infrastructure to Supabase
Evaluate whether Supabase can replace or complement existing infrastructure.
The decision must consider:
	•	Existing data.
	•	Authentication compatibility.
	•	Backend dependencies.
	•	Database migration complexity.
	•	Security.
	•	Operational cost.
	•	Maintenance.
	•	Long-term scalability.
Rules
	•	Do not migrate simply because Supabase is available.
	•	Do not create duplicate authentication systems without a clear reason.
	•	Do not abandon Google Cloud SQL before understanding existing dependencies.
	•	Preserve existing production data.
	•	Obtain project-owner approval before migration.
Expected Deliverables
	•	Infrastructure comparison.
	•	Architecture recommendation.
	•	Migration feasibility assessment.
	•	Cost comparison.
	•	Approved backend strategy.
7. PHASE 4 — DESIGN SYSTEM AND UI/UX REDESIGN
Priority: HIGH
Objective: Establish a consistent and professional user experience across all LEAD LMS menus.
The redesign should improve the entire application, not just individual pages.
7.1 Agreed Design Direction
Design Style: Modern Creative LMS
The visual direction should combine:
	•	Modern enterprise design.
	•	Creative learning-platform aesthetics.
	•	Clear visual hierarchy.
	•	Balanced information density.
	•	Consistent navigation.
	•	Responsive layouts.
	•	Reusable components.
7.2 Brand Color Palette
The approved color palette is:
Color
Hex
Usage
Primary Navy
#041562
Main brand identity
Secondary Blue
#11468F
Secondary elements
Accent Red
#DA1212
Important highlights
White
#FFFFFF
Dominant background
White must remain a dominant color.
Navy and blue provide structure and hierarchy, while red should be used selectively.
7.3 Layout Principles
	•	Balanced information density.
	•	Collapsible sidebar.
	•	Consistent spacing.
	•	Reusable cards.
	•	Clear typography.
	•	Responsive desktop, tablet, and mobile layouts.
	•	Accessible contrast.
	•	Consistent button and interaction patterns.
	•	Meaningful empty, loading, and error states.
7.4 Design Reference Workflow
Pinterest is used to collect visual inspiration.
Figma is used to translate references into actual design specifications and prototypes.
The approved design should then be implemented in the existing React application.
The workflow:
	1	Identify design references.
	2	Select suitable patterns.
	3	Create design specifications.
	4	Establish reusable design tokens.
	5	Create Figma prototypes where appropriate.
	6	Review and approve the design.
	7	Implement UI changes.
	8	Compare the result against the approved reference.
	9	Test responsive behavior.
	10	Verify that live functionality remains intact.
7.5 Redesign Implementation Strategy
The redesign should be performed incrementally.
The first pilot is:
Employee Home
The Employee Home redesign has already been implemented using the Modern Creative LMS direction.
It includes:
	•	Welcome and hero section.
	•	Learning snapshot.
	•	Continue Learning.
	•	Recommended Learning.
	•	New Learning Content.
	•	Notification Preview.
	•	Weekly Consistency.
	•	Milestone Summary.
The pilot must be evaluated before using its design principles across other menus.
7.6 Recommended Redesign Order
	1	Employee Home refinement.
	2	Explore Learning.
	3	Module Player.
	4	My Learning.
	5	Knowledge Hub.
	6	Learning Community.
	7	AI Companion.
	8	Profile.
	9	Learning Academy workspace.
	10	System Administration.
The order may be adjusted based on user workflows and dependencies.
Important Rules
	•	Do not modify backend logic during UI-only redesign.
	•	Preserve live API integrations.
	•	Preserve database contracts.
	•	Preserve authentication and RBAC.
	•	Do not replace real data with mock data.
	•	Do not remove existing functionality to simplify the design.
	•	Evaluate each pilot before moving to the next major menu.
8. PHASE 5 — FEATURE COMPLETION AND INTEGRATION
Priority: HIGH
Objective: Ensure that all existing features work together as a cohesive platform.
8.1 Core Learning Experience
Verify and improve:
	•	Module discovery.
	•	Module enrollment.
	•	Learning stages.
	•	Learning progression.
	•	Worksheets.
	•	Evaluations.
	•	Learning completion.
	•	Feedback.
8.2 Gamification
Verify:
	•	XP calculations.
	•	XP transaction integrity.
	•	Level progression.
	•	Streak calculation.
	•	Weekly consistency.
	•	Milestone tracking.
	•	Duplicate reward prevention.
Preserve the established gamification rules unless a change is explicitly approved.
8.3 Notifications
Verify:
	•	Publication notifications.
	•	Completion notifications.
	•	Streak notifications.
	•	Duplicate prevention.
	•	Read and unread states.
	•	User-specific isolation.
	•	Event consistency.
8.4 Learning Interests
Preserve the content-driven dynamic topic system.
The current design principle is:
	•	Topics are derived from published learning modules and Knowledge Hub resources.
	•	The predefined 22-topic catalog remains available as a reference and autocomplete source for content authors.
	•	Draft and archived content must not appear as new published interest options.
	•	Existing saved interests must not be silently discarded when their associated content is archived.
Verify synchronization with:
	•	Employee Profile.
	•	Employee Home recommendations.
	•	AI Learning Advisor.
	•	AI Practice Partner.
	•	Knowledge source retrieval.
8.5 Knowledge Hub
Complete verification of:
	•	Resource creation.
	•	Resource editing.
	•	Publication.
	•	Search.
	•	Filtering.
	•	Access permissions.
	•	Downloads.
	•	Employee consumption.
	•	AI source integration.
8.6 Learning Community
Verify:
	•	Community interaction.
	•	Content creation.
	•	Moderation.
	•	Reporting.
	•	User permissions.
	•	Notifications.
8.7 AI Companion
Verify:
	•	Gemini API connectivity.
	•	Conversation persistence.
	•	Context management.
	•	Source retrieval.
	•	Grounded responses.
	•	Access-controlled content.
	•	Error handling.
	•	API quotas and cost management.
Completion Criteria
All major employee and administrative workflows are verified across their frontend, backend, database, and authorization dependencies.
9. PHASE 6 — API AND OPEN-SOURCE INTEGRATION
Priority: MEDIUM TO HIGH
Objective: Expand platform capabilities using appropriate APIs and maintained open-source software.
Potential areas include:
Area
Potential Integration
Rich Text Editor
TipTap, Lexical
Document Viewing
PDF.js
File Storage
Supabase Storage or compatible object storage
Video Learning
Video.js or native video components
Charts
Recharts
Search
PostgreSQL Full-Text Search or dedicated search engine
Authentication
Existing Firebase or an approved alternative
AI
Google Gemini API
Learning Content
Approved external learning resources
These are candidates for evaluation, not approved dependencies.
Evaluation Criteria
Every integration must be reviewed for:
	•	License compatibility.
	•	Security.
	•	Maintenance activity.
	•	Documentation.
	•	Technical compatibility.
	•	Performance.
	•	Accessibility.
	•	Scalability.
	•	Hosting requirements.
	•	Total cost.
Do not add tools simply to increase the number of integrations.
Every integration must solve a clearly identified product or technical problem.
10. PHASE 7 — STAGING DEPLOYMENT
Priority: HIGH
Objective: Establish a controlled environment for realistic testing before production.
Potential platforms:
	•	Vercel.
	•	Netlify.
	•	Other suitable hosting providers.
The final platform must support the actual application architecture.
In particular, evaluate:
	•	Express backend hosting.
	•	Frontend deployment.
	•	PostgreSQL connectivity.
	•	Environment variables.
	•	Firebase authentication domains.
	•	Gemini server-side configuration.
	•	Logging.
	•	Build and runtime requirements.
Deployment Strategy
Maintain separate environments where practical:
Environment
Purpose
Local
Development and debugging
Staging
Integration and user acceptance testing
Production
Official employee application
Staging must use appropriate test credentials and controlled data.
Do not point staging at production data without an approved plan.
Staging Acceptance Criteria
	•	Application starts successfully.
	•	Authentication works.
	•	Database connectivity works.
	•	Core APIs respond correctly.
	•	Employee workflows function.
	•	Administrative workflows function.
	•	Security boundaries are maintained.
	•	No critical runtime errors remain.
11. PHASE 8 — COMPREHENSIVE TESTING
Priority: CRITICAL BEFORE PRODUCTION
Testing must cover:
11.1 Functional Testing
Test all major application workflows.
11.2 Integration Testing
Test communication between frontend, backend, database, authentication, and external APIs.
11.3 Role-Based Testing
Verify:
	•	employee.
	•	learning_academy.
	•	system_admin.
11.4 Data Integrity Testing
Verify:
	•	Learning progress.
	•	Enrollment.
	•	Evaluation attempts.
	•	Worksheet submissions.
	•	XP transactions.
	•	Notifications.
	•	Learning interests.
	•	AI conversations.
11.5 Security Testing
Verify:
	•	Authentication.
	•	Authorization.
	•	User data isolation.
	•	Input validation.
	•	API security.
	•	Credential handling.
	•	Database permissions.
	•	File access controls.
11.6 Regression Testing
Ensure existing functionality remains operational after changes.
11.7 User Acceptance Testing
Evaluate the application using realistic employee and administrator workflows.
12. PHASE 9 — PRODUCTION READINESS
Priority: FINAL RELEASE GATE
Before production release:
	•	Architecture review completed.
	•	Database backup verified.
	•	Migration plan approved.
	•	Authentication configuration secured.
	•	RBAC tested.
	•	API security reviewed.
	•	Environment variables configured.
	•	Application build verified.
	•	Staging tests passed.
	•	Critical defects resolved.
	•	Monitoring and logging established.
	•	Recovery procedures documented.
	•	Project-owner approval obtained.
Production deployment must not occur merely because the application builds successfully.
13. TOOL AND PLATFORM STRATEGY
The following tools are part of the planned development ecosystem.
Tool
Intended Role
Current Status
Google AI Studio
Initial development environment
Used
GitHub
Source control
Connected
GitHub Desktop
Repository management
Connected
ChatGPT
Development planning and assistance
In use
Figma
UI/UX design
Planned
Pinterest
Design inspiration
Used
Supabase
Potential infrastructure/backend
Under evaluation
Vercel
Potential deployment
Planned
Netlify
Potential deployment
Planned
Codex Security
Security review
To be evaluated
Not every tool needs to be connected immediately.
Integrations should be introduced when their role in the development workflow is clear.
14. ROADMAP PRIORITY SUMMARY
Phase
Priority
Status
1. Source Code Handover
Critical
In progress
2. Architecture Audit
Critical
Pending
3. Infrastructure Strategy
High
Pending
4. Design System & UI Redesign
High
Employee Home pilot completed
5. Feature Integration
High
Pending comprehensive audit
6. API & Open-Source Integration
Medium–High
Pending
7. Staging Deployment
High
Pending
8. Comprehensive Testing
Critical
Pending
9. Production Readiness
Final
Pending
15. IMMEDIATE NEXT ACTIONS
The recommended immediate sequence after completing this handover package:
	1	Finish and review all documentation.
	2	Commit and push the documentation to GitHub.
	3	Connect the new ChatGPT account to the private GitHub repository.
	4	Verify repository access.
	5	Ask the new GPT to inspect the source code.
	6	Complete the architecture audit.
	7	Complete the feature and database audit.
	8	Prepare a technical recommendation for the backend strategy.
	9	Finalize the shared design system.
	10	Continue the UI redesign using the approved pilot.
Do not begin backend migration or large-scale redesign before the initial audit is complete.
16. PROJECT GOVERNANCE
The project owner retains authority over:
	•	Product direction.
	•	Feature priorities.
	•	Design approval.
	•	Infrastructure decisions.
	•	Database migration approval.
	•	Security decisions.
	•	Production deployment approval.
Developers and AI assistants may provide recommendations, analysis, and implementation proposals.
Major architectural, financial, security, and data-impacting changes require project-owner approval.

END OF DOCUMENT — ROADMAP.md
