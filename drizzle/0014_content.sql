ALTER TABLE knowledge_resources
  ADD COLUMN revision integer NOT NULL DEFAULT 0,
  ADD COLUMN edition integer,
  ADD COLUMN pending_edit jsonb;
CREATE INDEX idx_knowledge_page ON knowledge_resources(status, updated_at, id);
CREATE INDEX idx_knowledge_title ON knowledge_resources(status, title, id);
CREATE INDEX idx_community_page ON community_posts(status, created_at, id);
