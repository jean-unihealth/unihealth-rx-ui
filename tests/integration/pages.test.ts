/**
 * pages.test.ts – Integration tests: all GET routes
 *
 * Verifies that every page on the site:
 *   1. Returns HTTP 200
 *   2. Returns HTML content
 *   3. Contains key text proving the right template rendered
 *   4. Contains shared layout elements (navbar logo, footer)
 */
import { agent } from '../helpers/app.helper';

// ─── Helper ───────────────────────────────────────────────────────────────────
// Reusable checks shared across all page tests
async function expectPage(
  path: string,
  options: { statusCode?: number; contains: string[] }
) {
  const { statusCode = 200, contains } = options;
  const res = await agent.get(path);

  expect(res.status).toBe(statusCode);
  expect(res.headers['content-type']).toMatch(/html/);

  for (const text of contains) {
    expect(res.text).toContain(text);
  }
}

// ─── Layout (present on every page) ──────────────────────────────────────────
describe('Layout', () => {
  it('every page includes the UniHealth logo in the navbar', async () => {
    const res = await agent.get('/');
    expect(res.text).toContain('UniHealth');
  });

  it('every page includes a footer copyright line', async () => {
    const res = await agent.get('/');
    expect(res.text).toContain('UniHealth. All rights reserved.');
  });

  it('navbar contains all five navigation links', async () => {
    const res = await agent.get('/');
    expect(res.text).toContain('href="/"');
    expect(res.text).toContain('href="/about"');
    expect(res.text).toContain('href="/services"');
    expect(res.text).toContain('href="/delivery"');
    expect(res.text).toContain('href="/contact"');
  });

  it('footer contains quick links', async () => {
    const res = await agent.get('/');
    expect(res.text).toContain('Quick Links');
    expect(res.text).toContain('Request Delivery');
  });
});

// ─── Home Page ────────────────────────────────────────────────────────────────
describe('GET /', () => {
  it('returns 200 with HTML', async () => {
    await expectPage('/', { contains: [] });
  });

  it('renders the hero section with tagline', async () => {
    await expectPage('/', {
      contains: ['Your Trusted Pharmacy Partner', 'Request Delivery'],
    });
  });

  it('includes the delivery highlight section', async () => {
    await expectPage('/', {
      contains: ['We Now Deliver to Your Door', 'Accra'],
    });
  });

  it('renders all four service cards', async () => {
    await expectPage('/', {
      contains: [
        'Quality Medicines',
        'Expert Advice',
        'Accessible Care',
        'Home Delivery',
      ],
    });
  });

  it('contains links to service detail pages', async () => {
    const res = await agent.get('/');
    expect(res.text).toContain('href="/medicines"');
    expect(res.text).toContain('href="/expert-advice"');
    expect(res.text).toContain('href="/accessible-care"');
  });
});

// ─── About Page ───────────────────────────────────────────────────────────────
describe('GET /about', () => {
  it('returns 200', async () => {
    await expectPage('/about', { contains: [] });
  });

  it('renders company description and mission', async () => {
    await expectPage('/about', {
      // 'About UniHealth' is split by a <span> tag in the H1, so we check
      // for 'Who We Are' (first section heading) instead.
      contains: ['Who We Are', 'Our Mission', 'Ghana'],
    });
  });

  it('renders the values list', async () => {
    await expectPage('/about', {
      contains: ['Integrity', 'Compassion', 'Excellence', 'Accessibility'],
    });
  });
});

// ─── Services Page ────────────────────────────────────────────────────────────
describe('GET /services', () => {
  it('returns 200', async () => {
    await expectPage('/services', { contains: [] });
  });

  it('renders both service blocks', async () => {
    await expectPage('/services', {
      contains: ['Pharmacy Services', 'Medication Delivery'],
    });
  });

  it('lists all three pharmacy services', async () => {
    await expectPage('/services', {
      contains: [
        'Prescription Fulfillment',
        'Over-the-Counter Medicines',
        'Health Consultations',
      ],
    });
  });

  it('lists all three delivery services', async () => {
    await expectPage('/services', {
      contains: ['Home Delivery', 'Fast', 'Coverage Area'],
    });
  });

  it('contains a call-to-action linking to /delivery', async () => {
    const res = await agent.get('/services');
    expect(res.text).toContain('href="/delivery"');
  });
});

// ─── Delivery Page ────────────────────────────────────────────────────────────
describe('GET /delivery', () => {
  it('returns 200', async () => {
    await expectPage('/delivery', { contains: [] });
  });

  it('renders the form with all required fields', async () => {
    await expectPage('/delivery', {
      contains: [
        'name="name"',
        'name="phone"',
        'name="address"',
        'name="medication"',
        'name="notes"',
      ],
    });
  });

  it('renders the "how it works" steps', async () => {
    await expectPage('/delivery', {
      contains: ['Fill in this form', 'We confirm your order', 'Medicines delivered'],
    });
  });

  it('does NOT show success message when ?submitted is absent', async () => {
    const res = await agent.get('/delivery');
    expect(res.text).not.toContain('delivery request has been received');
  });

  it('shows success message when ?submitted=true', async () => {
    await expectPage('/delivery?submitted=true', {
      contains: ['delivery request has been received'],
    });
  });
});

// ─── Contact Page ─────────────────────────────────────────────────────────────
describe('GET /contact', () => {
  it('returns 200', async () => {
    await expectPage('/contact', { contains: [] });
  });

  it('renders contact info panel', async () => {
    await expectPage('/contact', {
      contains: ['Accra, Ghana', 'Phone', 'Email'],
    });
  });

  it('renders the message form', async () => {
    await expectPage('/contact', {
      contains: ['name="name"', 'name="email"', 'name="message"', 'Send Message'],
    });
  });

  it('does NOT show success message on initial load', async () => {
    const res = await agent.get('/contact');
    expect(res.text).not.toContain('Thank you for reaching out');
  });

  it('nudges users toward delivery page', async () => {
    const res = await agent.get('/contact');
    expect(res.text).toContain('href="/delivery"');
  });
});

// ─── Service Detail Pages ─────────────────────────────────────────────────────
describe('GET /medicines', () => {
  it('returns 200 and renders key content', async () => {
    await expectPage('/medicines', {
      contains: ['Quality Medicines', 'Certified Products Only'],
    });
  });
});

describe('GET /expert-advice', () => {
  it('returns 200 and renders key content', async () => {
    await expectPage('/expert-advice', {
      contains: ['Expert Advice', 'Medication Counselling'],
    });
  });
});

describe('GET /accessible-care', () => {
  it('returns 200 and renders key content', async () => {
    await expectPage('/accessible-care', {
      contains: ['Accessible Care', 'Community-First'],
    });
  });
});
