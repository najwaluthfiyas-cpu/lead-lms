import { sql } from 'drizzle-orm';
import { knowledgeResources as k } from './schema.ts';

// Only an explicit Academy publication under the new review gate creates an edition.
export const visibleKnowledge = sql`${k.status}='published' AND ${k.edition}>0 AND
  ${k.reviewedBy} IS NOT NULL AND btrim(${k.authorSource})<>'' AND btrim(${k.accessRights})<>''
  AND btrim(${k.contentBody})<>'' AND ${k.publicationChecklist} @> '{"clearUsageRights":true,"academyReviewedApproved":true,"accessAndDownloadConfigured":true}'::jsonb`;
