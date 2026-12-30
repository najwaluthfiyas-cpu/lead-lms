-- Additive migration for LEAD LMS Knowledge Hub (Draft LMS 3.3.5 & 5.1-5.8)
-- Reuses existing module_categories, users, learning_modules, and audit_logs.

CREATE TABLE IF NOT EXISTS knowledge_resource_types (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS knowledge_resources (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES module_categories(id) ON DELETE RESTRICT,
  resource_type_id INTEGER NOT NULL REFERENCES knowledge_resource_types(id) ON DELETE RESTRICT,
  content_format TEXT NOT NULL,
  topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  author_source TEXT NOT NULL,
  content_body TEXT,
  resource_url TEXT,
  download_url TEXT,
  allow_download BOOLEAN NOT NULL DEFAULT FALSE,
  content_owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  access_rights TEXT,
  version TEXT,
  publish_date TIMESTAMPTZ,
  review_date TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft',
  publication_checklist JSONB NOT NULL DEFAULT '{"relevantAndUseful":false,"standaloneComplete":false,"accurateAndCurrent":false,"clearLanguage":false,"completeMetadata":false,"clearUsageRights":false,"accessAndDownloadConfigured":false,"academyReviewedApproved":false}'::jsonb,
  reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_knowledge_resources_format CHECK (content_format IN ('article', 'video', 'pdf', 'presentation')),
  CONSTRAINT chk_knowledge_resources_status CHECK (status IN ('draft', 'published', 'archived'))
);

CREATE INDEX IF NOT EXISTS idx_knowledge_resources_status_cat
  ON knowledge_resources (status, category_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_resources_status_type
  ON knowledge_resources (status, resource_type_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_resources_status_format
  ON knowledge_resources (status, content_format);

CREATE TABLE IF NOT EXISTS knowledge_bookmarks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource_id INTEGER NOT NULL REFERENCES knowledge_resources(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_knowledge_bookmarks_user_resource UNIQUE (user_id, resource_id)
);

CREATE INDEX IF NOT EXISTS idx_knowledge_bookmarks_user_created
  ON knowledge_bookmarks (user_id, created_at);

CREATE TABLE IF NOT EXISTS knowledge_usage_events (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource_id INTEGER NOT NULL REFERENCES knowledge_resources(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_knowledge_usage_event_type CHECK (event_type IN ('access', 'download', 'bookmark', 'share'))
);

CREATE INDEX IF NOT EXISTS idx_knowledge_usage_resource_type
  ON knowledge_usage_events (resource_id, event_type);
CREATE INDEX IF NOT EXISTS idx_knowledge_usage_user_type_created
  ON knowledge_usage_events (user_id, event_type, created_at);

CREATE TABLE IF NOT EXISTS knowledge_resource_relations (
  id SERIAL PRIMARY KEY,
  source_resource_id INTEGER NOT NULL REFERENCES knowledge_resources(id) ON DELETE CASCADE,
  related_resource_id INTEGER REFERENCES knowledge_resources(id) ON DELETE CASCADE,
  related_module_id INTEGER REFERENCES learning_modules(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_knowledge_relations_exactly_one_target CHECK (
    (related_resource_id IS NOT NULL AND related_module_id IS NULL) OR
    (related_resource_id IS NULL AND related_module_id IS NOT NULL)
  ),
  CONSTRAINT chk_knowledge_relations_no_self CHECK (
    related_resource_id IS NULL OR related_resource_id <> source_resource_id
  )
);

CREATE INDEX IF NOT EXISTS idx_knowledge_relations_source
  ON knowledge_resource_relations (source_resource_id);
