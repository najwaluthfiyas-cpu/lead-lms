-- Additive migration for LEAD LMS Learning Community MVP (Draft LMS Workflow 3.3.6)
-- Reuses users, module_categories, knowledge_resources, learning_modules, and audit_logs.

CREATE TABLE IF NOT EXISTS community_posts (
  id SERIAL PRIMARY KEY,
  author_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_type TEXT NOT NULL,
  title TEXT,
  body TEXT NOT NULL,
  category_id INTEGER REFERENCES module_categories(id) ON DELETE SET NULL,
  shared_resource_id INTEGER REFERENCES knowledge_resources(id) ON DELETE SET NULL,
  shared_module_id INTEGER REFERENCES learning_modules(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active',
  moderated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  moderated_at TIMESTAMPTZ,
  moderation_reason TEXT,
  share_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_community_posts_type CHECK (post_type IN ('discussion', 'question', 'shared_resource', 'shared_module')),
  CONSTRAINT chk_community_posts_status CHECK (status IN ('active', 'hidden', 'removed')),
  CONSTRAINT chk_community_posts_share_count_non_negative CHECK (share_count >= 0),
  CONSTRAINT chk_community_posts_share_target CHECK (
    (post_type = 'shared_resource' AND shared_module_id IS NULL) OR
    (post_type = 'shared_module' AND shared_resource_id IS NULL) OR
    (post_type IN ('discussion', 'question') AND shared_resource_id IS NULL AND shared_module_id IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_community_posts_status_created
  ON community_posts (status, created_at);
CREATE INDEX IF NOT EXISTS idx_community_posts_author_created
  ON community_posts (author_user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_community_posts_category_status
  ON community_posts (category_id, status);

CREATE TABLE IF NOT EXISTS community_comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  author_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  moderated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  moderated_at TIMESTAMPTZ,
  moderation_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_community_comments_status CHECK (status IN ('active', 'hidden', 'removed'))
);

CREATE INDEX IF NOT EXISTS idx_community_comments_post_status_created
  ON community_comments (post_id, status, created_at);

CREATE TABLE IF NOT EXISTS community_reactions (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reaction_type TEXT NOT NULL DEFAULT 'like',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_community_reactions_post_user UNIQUE (post_id, user_id),
  CONSTRAINT chk_community_reactions_type CHECK (reaction_type = 'like')
);

CREATE INDEX IF NOT EXISTS idx_community_reactions_user
  ON community_reactions (user_id);

CREATE TABLE IF NOT EXISTS community_saved_posts (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_community_saved_posts_post_user UNIQUE (post_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_community_saved_posts_user_created
  ON community_saved_posts (user_id, created_at);

CREATE TABLE IF NOT EXISTS community_reports (
  id SERIAL PRIMARY KEY,
  reporter_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL,
  post_id INTEGER REFERENCES community_posts(id) ON DELETE CASCADE,
  comment_id INTEGER REFERENCES community_comments(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  resolution_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_community_reports_target_type CHECK (target_type IN ('post', 'comment')),
  CONSTRAINT chk_community_reports_status CHECK (status IN ('open', 'action_taken', 'dismissed')),
  CONSTRAINT chk_community_reports_exactly_one_target CHECK (
    (target_type = 'post' AND post_id IS NOT NULL AND comment_id IS NULL) OR
    (target_type = 'comment' AND comment_id IS NOT NULL AND post_id IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_community_reports_status_created
  ON community_reports (status, created_at);
CREATE INDEX IF NOT EXISTS idx_community_reports_reporter
  ON community_reports (reporter_user_id, created_at);
