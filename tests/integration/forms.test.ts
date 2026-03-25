/**
 * forms.test.ts – Integration tests: form submission flows
 *
 * Tests the full POST request → response cycle for both forms.
 * Validates status codes, redirect behaviour, and rendered success states.
 */
import { agent } from '../helpers/app.helper';

// ─── Contact Form ─────────────────────────────────────────────────────────────
describe('POST /contact', () => {
  it('returns 200 and shows success message with valid data', async () => {
    const res = await agent.post('/contact').send({
      name: 'Ama Owusu',
      email: 'ama@example.com',
      message: 'I would like to know your opening hours.',
    });

    expect(res.status).toBe(200);
    expect(res.text).toContain('Thank you for reaching out');
  });

  it('re-renders the contact form (not a redirect) on success', async () => {
    const res = await agent.post('/contact').send({
      name: 'Kofi Mensah',
      email: 'kofi@example.com',
      message: 'Do you stock paracetamol?',
    });

    // Contact uses re-render (not redirect), so status is 200
    expect(res.status).toBe(200);
    // The form should still be present so the user can submit again
    expect(res.text).toContain('Send Message');
  });

  it('returns 200 even with empty fields (no server-side validation yet)', async () => {
    // NOTE: Server-side validation is not yet implemented.
    // When it is added (using the validateContactForm() utility in
    // src/utils/validation.ts), this test should be updated to expect
    // a 422 status or error messages in the response body.
    const res = await agent.post('/contact').send({
      name: '',
      email: '',
      message: '',
    });

    expect(res.status).toBe(200);
  });

  it('handles missing body fields without crashing', async () => {
    // Simulates a POST with no body at all
    const res = await agent
      .post('/contact')
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .send('');

    expect(res.status).toBe(200);
  });
});

// ─── Delivery Form ────────────────────────────────────────────────────────────
describe('POST /delivery', () => {
  it('redirects to /delivery?submitted=true with valid data (PRG pattern)', async () => {
    const res = await agent.post('/delivery').send({
      name: 'Abena Asante',
      phone: '+233 24 123 4567',
      address: '12 Liberation Road, Accra',
      medication: 'Metformin 500mg x30, Lisinopril 10mg x30',
      notes: 'Please call before delivery',
    });

    // PRG: POST returns a redirect, not the final page
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/delivery?submitted=true');
  });

  it('redirect destination shows the success message', async () => {
    // First, do the POST
    await agent.post('/delivery').send({
      name: 'Kwame Boateng',
      phone: '+233 20 987 6543',
      address: '5 Ring Road, Accra',
      medication: 'Amoxicillin 250mg',
      notes: '',
    });

    // Then follow the redirect manually and check the page
    const res = await agent.get('/delivery?submitted=true');
    expect(res.status).toBe(200);
    expect(res.text).toContain('delivery request has been received');
  });

  it('redirects even when optional notes field is empty', async () => {
    const res = await agent.post('/delivery').send({
      name: 'Akosua Boateng',
      phone: '+233 27 555 0000',
      address: 'Madina, Accra',
      medication: 'Ibuprofen 400mg',
      notes: '', // notes is optional
    });

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/delivery?submitted=true');
  });

  it('redirects even with empty fields (no server-side validation yet)', async () => {
    // Same note as contact form test above — update when validation is added
    const res = await agent.post('/delivery').send({});
    expect(res.status).toBe(302);
  });
});

// ─── Static CSS asset ─────────────────────────────────────────────────────────
describe('Static files', () => {
  it('serves the CSS file with correct content-type', async () => {
    const res = await agent.get('/css/styles.css');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/css/);
  });
});
