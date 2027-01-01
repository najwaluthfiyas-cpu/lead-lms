import config from '../src/db/drizzle.config.ts';

// The S23 snapshot before activity responses and positions.
export default { ...config, schema: [
  './src/db/schema.ts', './src/db/password-schema.ts', './src/db/people-schema.ts', './src/db/limits-schema.ts',
] };
