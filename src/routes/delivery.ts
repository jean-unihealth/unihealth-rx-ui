import { Router, Request, Response } from 'express';

const router = Router();

// ─── Delivery Request Page (GET) ──────────────────────────────────────────────
// After a successful POST, we redirect here with ?submitted=true
// This is called the PRG (Post-Redirect-Get) pattern — it prevents the browser
// from resubmitting the form if the user refreshes the page.
router.get('/', (req: Request, res: Response) => {
  const submitted = req.query.submitted === 'true';

  res.render('delivery', {
    title: 'Request Delivery – UniHealth',
    submitted,
  });
});

// ─── Delivery Request Page (POST) ─────────────────────────────────────────────
// Handles the delivery form submission
router.post('/', (req: Request, res: Response) => {
  const { name, phone, address, medication, notes } = req.body as {
    name: string;
    phone: string;
    address: string;
    medication: string;
    notes: string;
  };

  // Log to console for now
  // TODO: Connect to WhatsApp Business API to notify the pharmacy team
  // TODO: Save to a database (e.g. PostgreSQL, MongoDB) for order tracking
  // TODO: Send SMS confirmation to the customer via Twilio or similar
  console.log('─── New Delivery Request ─────────────────');
  console.log(`Name:       ${name}`);
  console.log(`Phone:      ${phone}`);
  console.log(`Address:    ${address}`);
  console.log(`Medication: ${medication}`);
  console.log(`Notes:      ${notes || 'N/A'}`);
  console.log('──────────────────────────────────────────');

  // Redirect with a query flag so the GET route shows the success message
  res.redirect('/delivery?submitted=true');
});

export default router;
