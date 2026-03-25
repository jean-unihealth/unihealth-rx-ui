/**
 * app.helper.ts – Shared test utilities
 *
 * Exports a pre-configured supertest instance so every test file
 * doesn't have to import and wire up `app` independently.
 *
 * supertest binds the Express app to an ephemeral port automatically,
 * so no real port 3000 is used and tests can run in parallel safely.
 */
import request from 'supertest';
import app from '../../src/app';

// `agent` keeps connection state between requests (useful for cookies/sessions
// in the future). For stateless GET/POST tests, plain `request(app)` also works.
export const agent = request(app);
