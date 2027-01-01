// Loaded only by the extra invalid-configuration probe, never by the app.
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'pg' || specifier.startsWith('drizzle-orm') || specifier.startsWith('firebase-admin/')) {
      console.error('Runtime dependency requested before rejection.');
      process.exit(2);
    }
    return nextResolve(specifier, context);
  },
});
