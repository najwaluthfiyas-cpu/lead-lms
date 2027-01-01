import config from '../src/db/drizzle.config.ts';

// S21 before adding registry and supervisor assignments.
export default { ...config, schema: ['./src/db/schema.ts', './src/db/password-schema.ts'] };
