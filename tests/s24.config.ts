import config from '../src/db/drizzle.config.ts';
import s23 from './s23.config.ts';

export default { ...config, schema: [...s23.schema, './src/db/response-schema.ts'] };
