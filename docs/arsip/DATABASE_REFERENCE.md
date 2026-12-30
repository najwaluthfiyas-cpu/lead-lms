LEAD LMS — DATABASE REFERENCE
Project: LEAD LMS Document: Database Reference Last Updated: 30 December 2026 Database: PostgreSQL ORM: Drizzle ORM Migration Directory: drizzle/ Schema Definition: src/db/schema.ts

1. PURPOSE
This document describes the database architecture, migration history, data access patterns, and database management rules of LEAD LMS.
Its primary objectives are:
	•	Preserve existing database structures.
	•	Document migration history.
	•	Prevent accidental schema modifications.
	•	Maintain relational data integrity.
	•	Ensure consistency between application code and database schema.
	•	Support future development and database maintenance.
The actual source code and migration files remain the authoritative references.
2. DATABASE TECHNOLOGY
LEAD LMS uses the following database technologies:
Component
Technology
Responsibility
Database
PostgreSQL
Primary relational data storage
ORM
Drizzle ORM
Database queries and schema management
Migration Tooling
Drizzle Kit
Database migration management
Hosting
Google Cloud SQL
Managed database infrastructure
The database is designed to support employee learning activities, learning content management, knowledge resources, community interactions, AI-assisted learning, and administrative operations.
3. DATABASE DIRECTORY STRUCTURE
The database-related source code is organized as follows:
LEAD-LMS/
│
├── drizzle/
│   ├── 0001_create_system_test_records.sql
│   ├── 0002_core_learning_experience.sql
│   ├── 0003_knowledge_hub.sql
│   ├── 0004_learning_community.sql
│   ├── 0005_ai_companion_and_interests.sql
│   └── 0006_learning_modules_topics.sql
│
└── src/
    └── db/
        ├── schema.ts
        ├── index.ts
        ├── drizzle.config.ts
        ├── repository.ts
        ├── learning-repository.ts
        ├── knowledge-repository.ts
        ├── community-repository.ts
        ├── ai-companion-repository.ts
        ├── ai-source-retriever.ts
        ├── seed.ts
        └── grant-role.ts
4. DATABASE SCHEMA
The primary schema definition is located at:
src/db/schema.ts
This file defines the application's database structures and relationships.
All future database development must maintain consistency between:
	1	Database schema definitions.
	2	SQL migration files.
	3	Repository implementations.
	4	Backend API requirements.
	5	Existing production database structures.
Important: This document does not replace the actual schema definitions. Exact column names, data types, constraints, indexes, and foreign-key relationships must be read directly from schema.ts and the migration files.
5. MIGRATION HISTORY
The project currently contains six migration files.
5.1 Migration 0001 — System Test Records
File:
drizzle/0001_create_system_test_records.sql
Purpose:
Establishes the initial system test-record database foundation.
The exact table definitions and relationships must be verified from the migration file.
5.2 Migration 0002 — Core Learning Experience
File:
drizzle/0002_core_learning_experience.sql
Purpose:
Introduces the core learning experience infrastructure.
Known database components include:
	•	Learning stages.
	•	Worksheet submissions.
	•	Evaluation attempts.
	•	Module feedback.
	•	Competency-based learning structures.
	•	Learning progression configuration.
Known competency levels:
	•	L1
	•	L2
	•	L3
	•	L4
Supported learning progression modes:
Mode
Description
sequential
Structured learning sequence.
guided_flexible
Guided but flexible learning.
hybrid
Combination of sequential and flexible learning.
Worksheet configurations:
	•	none
	•	optional
	•	required
Evaluation configurations:
	•	Optional
	•	Required
This migration establishes important foundations for employee learning progression and evaluation.
5.3 Migration 0003 — Knowledge Hub
File:
drizzle/0003_knowledge_hub.sql
Purpose:
Introduces the Knowledge Hub database infrastructure.
Known tables include:
	•	knowledge_resource_types
	•	knowledge_resources
The migration also references existing application entities such as:
	•	module_categories
	•	users
Known resource-related attributes include:
	•	Resource title.
	•	Description.
	•	Category.
	•	Resource type.
	•	Content format.
	•	Topics.
	•	Author or source.
	•	Content body.
	•	Resource URL.
	•	Download URL.
	•	Download permissions.
	•	Content owner.
	•	Access rights.
The exact definitions must be verified against the migration file.
5.4 Migration 0004 — Learning Community
File:
drizzle/0004_learning_community.sql
Purpose:
Introduces database structures supporting the Learning Community functionality.
The migration supports the development of community-related features and moderation capabilities.
The exact table names, relationships, and constraints must be extracted from the SQL migration before extending this module.
5.5 Migration 0005 — AI Companion and Interests
File:
drizzle/0005_ai_companion_and_interests.sql
Purpose:
Introduces database structures supporting AI Companion functionality and employee learning interests.
Related application repositories:
	•	ai-companion-repository.ts
	•	ai-source-retriever.ts
The exact conversation, context, interest, and retrieval-related table definitions must be verified from the migration and schema files.
5.6 Migration 0006 — Learning Modules and Topics
File:
drizzle/0006_learning_modules_topics.sql
Purpose:
Introduces additional learning module and topic structures.
The migration contains only two lines, so its exact SQL operation must be inspected before making further changes.
6. REPOSITORY ARCHITECTURE
LEAD LMS uses a repository-based data access structure.
The main repository files include:
Repository
Responsibility
repository.ts
Shared repository functionality
learning-repository.ts
Learning-related database operations
knowledge-repository.ts
Knowledge Hub operations
community-repository.ts
Learning Community operations
ai-companion-repository.ts
AI Companion operations
ai-source-retriever.ts
Knowledge source retrieval
Database operations should follow the existing repository patterns.
Avoid placing direct database queries inside presentation-only React components.
Keep business logic and database operations separated from the user interface.
7. DATABASE INITIALIZATION
Main initialization file:
src/db/index.ts
ORM configuration:
src/db/drizzle.config.ts
Database connection configuration is managed through environment variables.
Known variables:
Variable
Purpose
SQL_HOST
Database host
SQL_PORT
Database port
SQL_USER
Database username
SQL_PASSWORD
Database password
SQL_DB_NAME
Database name
SQL_ADMIN_USER
Administrative database username
SQL_ADMIN_PASSWORD
Administrative database password
Actual connection pooling, SSL configuration, and connection behavior must be verified from the implementation.
Never expose database credentials in source code or frontend bundles.
8. DATABASE MIGRATION RULES
All future database modifications must follow controlled migration procedures.
8.1 Before Creating a Migration
	1	Inspect the current schema.
	2	Inspect existing migration files.
	3	Check whether the required table or column already exists.
	4	Check existing foreign-key relationships.
	5	Review repository dependencies.
	6	Identify potential effects on existing functionality.
8.2 When Creating a Migration
	1	Use a new sequential migration number.
	2	Never overwrite an existing migration.
	3	Use appropriate constraints.
	4	Preserve referential integrity.
	5	Consider existing production data.
	6	Update schema.ts consistently.
	7	Update affected repositories.
	8	Test the migration in a safe environment.
8.3 After Creating a Migration
	1	Review the generated SQL.
	2	Verify the schema changes.
	3	Test existing application functionality.
	4	Verify data integrity.
	5	Confirm migration state.
	6	Document significant structural changes.
Never run destructive migrations against production without explicit approval and a verified backup.
9. DATA INTEGRITY AND SECURITY
All database operations must maintain the following principles:
9.1 User Data Isolation
User-specific records must be accessible only to authorized users.
Examples include:
	•	Learning enrollment.
	•	Worksheet submissions.
	•	Evaluation attempts.
	•	Notifications.
	•	AI conversations.
	•	Personal learning interests.
Backend authorization must be enforced independently of frontend restrictions.
9.2 Referential Integrity
Maintain appropriate foreign-key relationships.
Do not remove or modify existing foreign-key constraints without understanding their impact.
Pay attention to:
	•	ON DELETE CASCADE
	•	ON DELETE RESTRICT
	•	ON DELETE SET NULL
The selected behavior must reflect the actual business requirements.
9.3 Role Integrity
The application recognizes three primary roles:
	•	employee
	•	learning_academy
	•	system_admin
Role assignments must remain protected by backend authorization rules.
Database-level changes must not bypass existing administrative safeguards.
9.4 Sensitive Information
Never store or commit:
	•	Database passwords.
	•	Private API credentials.
	•	Firebase service account private keys.
	•	Access tokens.
	•	Private authentication secrets.
10. DATABASE SEEDING
Seed functionality is located at:
src/db/seed.ts
Role administration utility:
src/db/grant-role.ts
Before running seed operations:
	1	Inspect the seed implementation.
	2	Identify which records will be created or modified.
	3	Check whether the operation is idempotent.
	4	Confirm the target database.
	5	Avoid overwriting existing production records.
Never assume a seed script is safe to execute repeatedly.
11. DATABASE BACKUP AND RECOVERY
Database changes must follow appropriate backup practices.
Before major schema modifications:
	•	Verify that a recent backup exists.
	•	Confirm database environment.
	•	Review the migration plan.
	•	Understand rollback limitations.
	•	Avoid destructive operations without recovery procedures.
A rollback migration should be prepared where practical.
Do not assume every migration can be safely reversed.
12. DATABASE AUDIT CHECKLIST
The following areas require direct inspection.
Area
Requirement
Status
Schema
Complete table inventory
Pending
Schema
Column definitions
Pending
Relationships
Foreign-key mapping
Pending
Relationships
Cascade and restrict rules
Pending
Indexes
Index inventory
Pending
Migration
Migration application status
Pending
Migration
Migration consistency
Pending
Connection
PostgreSQL connectivity
Pending
Connection
Connection pooling
Pending
Security
Database credential handling
Pending
Security
User data isolation
Pending
Seeding
Seed execution safety
Pending
Recovery
Backup and restoration procedure
Pending
13. RULES FOR FUTURE GPT
Any GPT or developer continuing LEAD LMS must follow these instructions:
	1	Read this document before making database changes.
	2	Inspect src/db/schema.ts before modifying database structures.
	3	Read existing SQL migrations before creating a new one.
	4	Inspect affected repository implementations.
	5	Preserve existing database relationships.
	6	Do not duplicate existing tables or columns.
	7	Do not modify historical migrations unnecessarily.
	8	Never assume migration files have already been applied.
	9	Never execute destructive SQL without explicit approval.
	10	Never expose database credentials.
	11	Verify application compatibility after database changes.
	12	Update this document whenever significant database structures change.
If this document conflicts with the actual source code, prioritize the verified implementation and update the documentation.
14. CURRENT DATABASE POSITION
As of 30 December 2026:
	•	PostgreSQL is the primary database technology.
	•	Drizzle ORM is used for database access and schema management.
	•	Six migration files exist in the repository.
	•	Database repository modules are separated by functional domains.
	•	Core Learning Experience database structures have been introduced.
	•	Knowledge Hub, Learning Community, and AI Companion database foundations have been introduced.
	•	Full schema inventory and production migration status remain to be verified.
The existing database must be preserved and extended incrementally.

END OF DOCUMENT — DATABASE_REFERENCE.md
