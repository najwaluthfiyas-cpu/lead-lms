LEAD LMS — SYSTEM ARCHITECTURE
Project: LEAD LMS Document: System Architecture Last Updated: 30 December 2026 Status: Initial Architecture Documentation Branch: main

1. ARCHITECTURE OVERVIEW
LEAD LMS is built using a React-based frontend, an Express backend, PostgreSQL as its primary relational database, Firebase Authentication for identity management, and Google Gemini for AI-assisted learning capabilities.
The architecture follows a modular application structure that separates:
	1	User Interface
	2	Application Logic
	3	API and Backend Services
	4	Authentication and Authorization
	5	Database and Data Access
	6	External Integrations
The objective is to maintain a scalable, secure, maintainable, and extensible learning management platform.
The architecture must support three primary roles:
	•	Employee
	•	Learning Academy
	•	System Administrator
2. HIGH-LEVEL SYSTEM ARCHITECTURE
The following diagram represents the known architectural components. Exact runtime connections must be verified against the implementation.
flowchart TB
    U[Users]

    subgraph FRONTEND["Frontend Layer"]
        UI[React + TypeScript]
        APP[App.tsx]
        SHELL[AppShell]
        VIEWS[Feature Views]
        UI --> APP
        APP --> SHELL
        SHELL --> VIEWS
    end

    subgraph BACKEND["Backend Layer"]
        SERVER[Express Server]
        AUTH[Authentication Middleware]
        ROUTES[API Endpoints]
        REPO[Repositories]
        SERVER --> AUTH
        AUTH --> ROUTES
        ROUTES --> REPO
    end

    subgraph DATA["Data Layer"]
        ORM[Drizzle ORM]
        PG[(PostgreSQL)]
        MIG[Database Migrations]
        REPO --> ORM
        ORM --> PG
        MIG --> PG
    end

    subgraph EXTERNAL["External Services"]
        FIREBASE[Firebase Authentication]
        ADMIN[Firebase Admin SDK]
        GEMINI[Google Gemini API]
        CLOUDSQL[Google Cloud SQL]
    end

    U --> UI
    VIEWS --> SERVER
    AUTH --> ADMIN
    ADMIN --> FIREBASE
    REPO --> GEMINI
    PG --- CLOUDSQL
Note: This is a conceptual architecture diagram, not a verified execution trace. Confirm actual API routing, authentication, and repository connections before changing implementation.
3. FRONTEND ARCHITECTURE
3.1 Technology
The frontend uses:
	•	React
	•	TypeScript
	•	Vite
	•	CSS-based styling
	•	Reusable UI components
The main application entry points are:
File
Responsibility
src/main.tsx
Frontend application entry point
src/App.tsx
Main application component
src/index.css
Global styling
index.html
HTML application entry
3.2 Component Structure
The frontend follows a modular component structure.
AI Components
Location: src/components/ai/
Contains:
	•	AiMessageBubble.tsx
	•	ContextualTutorDrawer.tsx
These components support AI-assisted learning interactions.
Authentication Components
Location: src/components/auth/
Contains:
	•	LoginPage.tsx
Responsible for the authentication interface.
Brand Components
Location: src/components/brand/
Contains:
	•	LeadLogo.tsx
Responsible for brand identity and reusable logo presentation.
Layout Components
Location: src/components/layout/
Contains:
	•	AppShell.tsx
Provides the main application layout and navigation structure.
UI Components
Location: src/components/ui/
Contains reusable interface components, including:
	•	Avatar
	•	Badge
	•	Button
	•	Card
	•	Dialog
	•	Dropdown Menu
	•	Feedback
	•	Input
	•	Label
	•	Progress
	•	Separator
	•	Tabs
	•	Toast
These components should remain reusable and consistent across the application.
Feature Views
Location: src/components/views/
Contains feature-specific screens:
	•	AdminViews.tsx
	•	AiCompanionView.tsx
	•	CommunityModerationView.tsx
	•	EmployeeViews.tsx
	•	KnowledgeHubView.tsx
	•	KnowledgeManagementView.tsx
	•	LearningCommunityView.tsx
	•	ModuleManagementView.tsx
	•	ModulePlayerView.tsx
	•	ProfileView.tsx
Future development should preserve separation between feature-specific logic and reusable UI components.
4. BACKEND ARCHITECTURE
4.1 Backend Technology
The backend uses:
	•	Node.js
	•	Express
	•	TypeScript
The primary backend entry point is:
server.ts
The project also uses Vite in middleware mode.
The backend is responsible for:
	•	API processing.
	•	Authentication verification.
	•	Authorization.
	•	Business logic.
	•	Database access.
	•	AI integration.
	•	User-specific data handling.
4.2 Authentication Middleware
Location:
src/middleware/auth.ts
Authentication middleware is responsible for validating incoming requests and protecting restricted functionality.
The implementation must be inspected to establish:
	•	How Firebase tokens are verified.
	•	How user identities are extracted.
	•	How roles are resolved.
	•	How unauthorized requests are rejected.
	•	How administrative endpoints are protected.
Never bypass authentication middleware to make an endpoint work.
4.3 Backend Libraries
Location:
src/lib/
Known modules:
File
Responsibility
firebase.ts
Firebase client integration
firebase-admin.ts
Firebase Admin integration
gemini.ts
Gemini integration
utils.ts
Shared utility functions
The actual dependency and invocation relationships must be verified from the source code.
5. DATABASE ARCHITECTURE
5.1 Database Technology
Primary database:
PostgreSQL
ORM:
Drizzle ORM
The database is intended to run on Google Cloud SQL.
5.2 Database Layer Structure
Location:
src/db/
Known files:
File
Responsibility
schema.ts
Database schema definitions
index.ts
Database initialization
drizzle.config.ts
Drizzle configuration
repository.ts
Shared repository functionality
learning-repository.ts
Learning-related data access
knowledge-repository.ts
Knowledge-related data access
community-repository.ts
Community-related data access
ai-companion-repository.ts
AI Companion data access
ai-source-retriever.ts
AI knowledge source retrieval
seed.ts
Database seed operations
grant-role.ts
Role administration utility
The repository layer should encapsulate data access and reduce unnecessary database logic inside UI components.
5.3 Database Migration Structure
Location:
drizzle/
Existing migration files:
Migration
Description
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
All database schema changes must be introduced through controlled migrations.
Do not manually alter production tables without understanding migration history.
Do not delete existing migration files.
Do not assume the migration files have already been applied to the current database.
6. AUTHENTICATION AND AUTHORIZATION
6.1 Authentication
Firebase Authentication is used as the identity provider.
The backend includes Firebase Admin SDK integration.
The intended authentication flow is:
	1	User accesses the application.
	2	User authenticates through the authentication interface.
	3	Firebase establishes the authenticated identity.
	4	The frontend communicates with protected backend endpoints.
	5	The backend verifies authentication.
	6	Authorization determines whether the user can access the requested functionality.
The exact token handling and session implementation must be verified in firebase.ts, firebase-admin.ts, and auth.ts.
6.2 Role-Based Access Control
The application recognizes three roles:
Role
Access
employee
Employee learning experience
learning_academy
Learning content and learning operations
system_admin
System administration
Security requirements:
	•	Validate user roles on the backend.
	•	Never rely solely on frontend visibility to enforce permissions.
	•	Prevent unauthorized role escalation.
	•	Prevent users from modifying their own roles.
	•	Protect the last system administrator.
	•	Maintain user-specific data isolation.
7. AI INTEGRATION ARCHITECTURE
The platform integrates Google Gemini for AI-assisted learning.
Known related components:
	•	src/lib/gemini.ts
	•	src/components/ai/AiMessageBubble.tsx
	•	src/components/ai/ContextualTutorDrawer.tsx
	•	src/db/ai-companion-repository.ts
	•	src/db/ai-source-retriever.ts
The intended AI architecture includes:
	1	User interaction.
	2	Context preparation.
	3	AI request processing.
	4	Knowledge source retrieval where applicable.
	5	Gemini response generation.
	6	Response presentation.
Important security requirements:
	•	Gemini API keys must remain server-side.
	•	Never expose private API credentials in frontend code.
	•	Validate user inputs.
	•	Apply authorization to restricted learning resources.
	•	Ensure retrieved knowledge respects user access permissions.
The exact AI request flow, retrieval strategy, model configuration, and source-grounding behavior must be audited.
8. APPLICATION DATA FLOW
The expected general data flow is:
flowchart TD
    A[User Interaction] --> B[React Component]
    B --> C[Application Logic]
    C --> D[Backend API]
    D --> E[Authentication Verification]
    E --> F[Authorization]
    F --> G[Business Logic]
    G --> H[Repository Layer]
    H --> I[Drizzle ORM]
    I --> J[(PostgreSQL)]
    J --> I
    I --> H
    H --> G
    G --> D
    D --> B
    B --> K[UI Update]
This diagram represents the intended request-response architecture. Confirm the actual implementation before using it as a basis for refactoring.
9. EXTERNAL INFRASTRUCTURE
Known external services:
Service
Purpose
Google Cloud SQL
PostgreSQL database hosting
Firebase Authentication
User authentication
Firebase Admin SDK
Backend identity verification
Google Gemini
AI-assisted learning
Google Cloud
API and infrastructure management
GitHub
Source code version control
The exact Firebase project configuration, Cloud SQL connection method, deployment environment, and enabled APIs must be verified separately.
10. CONFIGURATION AND ENVIRONMENT
Environment configuration is managed through .env.
The repository contains .env.example.
Known configuration variables:
	•	GEMINI_API_KEY
	•	APP_URL
	•	SQL_HOST
	•	SQL_PORT
	•	SQL_USER
	•	SQL_PASSWORD
	•	SQL_DB_NAME
	•	SQL_ADMIN_USER
	•	SQL_ADMIN_PASSWORD
	•	INITIAL_ADMIN_EMAIL
Security requirements:
	•	Keep actual .env files out of Git.
	•	Keep passwords and private credentials outside the repository.
	•	Never expose service account private keys.
	•	Use appropriate environment-specific configuration.
	•	Review Firebase API key restrictions.
	•	Verify Cloud SQL network and database permissions.
11. DEVELOPMENT AND BUILD CONFIGURATION
Known configuration files:
File
Purpose
package.json
Dependencies and scripts
bun.lock
Dependency lockfile
tsconfig.json
TypeScript configuration
vite.config.ts
Vite configuration
server.ts
Express server
The actual development, build, and production commands must be confirmed by inspecting package.json.
Do not invent or assume scripts.
12. ARCHITECTURAL RULES
All future contributors must follow these rules:
	1	Preserve the existing architecture unless a change is justified.
	2	Inspect existing source code before modifying it.
	3	Keep UI components reusable.
	4	Keep business logic out of presentation-only components where practical.
	5	Centralize database access through the established repository and data-access patterns.
	6	Maintain authentication and authorization boundaries.
	7	Introduce database changes through migrations.
	8	Keep secrets outside source control.
	9	Avoid unnecessary dependencies.
	10	Avoid duplicate implementations of existing features.
	11	Preserve existing API contracts unless changes are coordinated.
	12	Test affected functionality after implementation.
13. ARCHITECTURE AUDIT CHECKLIST
The following items must be verified before major architectural changes.
Area
Audit requirement
Status
Frontend
Application component hierarchy
Pending
Frontend
Navigation and routing implementation
Pending
Backend
Express middleware and routing
Pending
Backend
API endpoint inventory
Pending
Authentication
Firebase token verification
Pending
Authorization
Backend RBAC enforcement
Pending
Database
Complete schema and relationships
Pending
Database
Migration application status
Pending
Database
Connection pooling and configuration
Pending
AI
Gemini request and response flow
Pending
AI
Source retrieval and access control
Pending
Security
Secret and credential exposure audit
Pending
Infrastructure
Cloud SQL connectivity
Pending
Deployment
Production build and deployment process
Pending
14. INSTRUCTIONS FOR FUTURE GPT
Before making architectural changes:
	1	Read this document.
	2	Inspect package.json.
	3	Inspect server.ts.
	4	Inspect src/App.tsx.
	5	Inspect src/main.tsx.
	6	Inspect src/middleware/auth.ts.
	7	Inspect Firebase integration files.
	8	Inspect database initialization and schema.
	9	Inspect all existing migrations.
	10	Map API endpoints and repository dependencies.
	11	Verify the real database and authentication flow.
Do not assume this document contains every implementation detail.
If actual source code contradicts this document, prioritize the verified source code and update the documentation accordingly.
Do not migrate the backend, replace the database, or rewrite the application architecture without first producing a technical assessment and obtaining approval.

END OF DOCUMENT — ARCHITECTURE.md
