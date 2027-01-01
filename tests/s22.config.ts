import config from '../src/db/drizzle.config.ts';

// The S22 snapshot before shared request counters.
export default { ...config, schema: [
  './src/db/schema.ts', './src/db/password-schema.ts', './src/db/people-schema.ts',
] };
