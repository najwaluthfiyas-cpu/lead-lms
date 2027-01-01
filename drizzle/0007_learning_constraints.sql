CREATE INDEX IF NOT EXISTS idx_learning_modules_competency ON learning_modules (competency_level);
CREATE INDEX IF NOT EXISTS idx_learning_stages_module_order ON learning_stages (module_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_evaluation_attempts_user_module ON evaluation_attempts (user_id, module_id);

-- db:push already defines these checks. The runner verifies their definitions
-- against the catalog before recording this migration.
DO $$
DECLARE
  rule record;
BEGIN
  FOR rule IN SELECT * FROM (VALUES
    ('learning_modules', 'chk_learning_modules_competency',
      $expr$competency_level IN ('L1', 'L2', 'L3', 'L4')$expr$),
    ('learning_modules', 'chk_learning_modules_navigation',
      $expr$navigation_mode IN ('sequential', 'guided_flexible', 'hybrid')$expr$),
    ('learning_modules', 'chk_learning_modules_worksheet_req',
      $expr$worksheet_requirement IN ('none', 'optional', 'required')$expr$),
    ('learning_modules', 'chk_learning_modules_passing_score',
      'evaluation_passing_score IS NULL OR (evaluation_passing_score >= 0 AND evaluation_passing_score <= 100)'),
    ('learning_stages', 'chk_learning_stages_type',
      $expr$stage_type IN ('overview', 'content', 'activity', 'worksheet', 'evaluation', 'feedback')$expr$),
    ('learning_stages', 'chk_learning_stages_feedback_optional',
      $expr$stage_type <> 'feedback' OR is_required = false$expr$),
    ('worksheet_submissions', 'chk_worksheet_submissions_status',
      $expr$status IN ('draft', 'submitted')$expr$),
    ('evaluation_attempts', 'chk_evaluation_attempts_score', 'score_percent >= 0 AND score_percent <= 100'),
    ('module_feedback', 'chk_module_feedback_rating', 'rating >= 1 AND rating <= 5')
  ) AS rules(relation, name, expression)
  LOOP
    IF NOT EXISTS (
      SELECT FROM pg_constraint WHERE conrelid = rule.relation::regclass AND conname = rule.name
    ) THEN
      EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I CHECK (%s)', rule.relation, rule.name, rule.expression);
    END IF;
  END LOOP;
END $$;
