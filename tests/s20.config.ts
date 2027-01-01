import config from '../src/db/drizzle.config.ts';

// The complete original 35-table S20 schema, without password access.
export default { ...config, schema: './src/db/schema.ts' };
