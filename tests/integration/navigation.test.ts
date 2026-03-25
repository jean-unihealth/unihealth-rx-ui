/**
 * navigation.test.ts – Integration tests: routing and error handling
 *
 * Verifies 404 behaviour, correct HTTP methods, and that the app
 * handles unexpected input gracefully.
 */
import { agent } from '../helpers/app.helper';

// ─── 404 Handling ─────────────────────────────────────────────────────────────
describe('404 – unknown routes', () => {
  it('returns 404 for a completely unknown path', async () => {
    const res = await agent.get('/this-does-not-exist');
    expect(res.status).toBe(404);
  });

  it('404 response contains a helpful message', async () => {
    const res = await agent.get('/unknown-page');
    expect(res.text).toContain('404');
  });

  it('returns 404 for a nested unknown path', async () => {
    const res = await agent.get('/services/nonexistent-service');
    expect(res.status).toBe(404);
  });

  it('returns 404 for an unknown delivery sub-path', async () => {
    const res = await agent.get('/delivery/track');
    expect(res.status).toBe(404);
  });
});

// ─── Method Handling ──────────────────────────────────────────────────────────
describe('HTTP method handling', () => {
  it('GET /delivery returns 200 (not a 405)', async () => {
    const res = await agent.get('/delivery');
    expect(res.status).toBe(200);
  });

  it('POST /delivery redirects (not a 404)', async () => {
    const res = await agent.post('/delivery').send({
      name: 'Test',
      phone: '00000',
      address: 'Accra',
      medication: 'Test med',
    });
    expect(res.status).toBe(302);
  });

  it('POST /contact returns 200 (not a 404)', async () => {
    const res = await agent.post('/contact').send({
      name: 'Test',
      email: 'test@test.com',
      message: 'Test',
    });
    expect(res.status).toBe(200);
  });
});

// ─── Query String Handling ────────────────────────────────────────────────────
describe('Query string handling', () => {
  it('GET /delivery with ?submitted=false does NOT show success message', async () => {
    const res = await agent.get('/delivery?submitted=false');
    expect(res.text).not.toContain('delivery request has been received');
  });

  it('GET /delivery with garbage query param still returns 200', async () => {
    const res = await agent.get('/delivery?foo=bar&baz=123');
    expect(res.status).toBe(200);
  });
});

// ─── Content-Type ─────────────────────────────────────────────────────────────
describe('Content-Type headers', () => {
  const htmlRoutes = ['/', '/about', '/services', '/delivery', '/contact'];

  htmlRoutes.forEach((route) => {
    it(`${route} responds with text/html`, async () => {
      const res = await agent.get(route);
      expect(res.headers['content-type']).toMatch(/text\/html/);
    });
  });
});
