import { Router, Request, Response } from 'express';

const router = Router();

// ─── Contact Page (GET) ───────────────────────────────────────────────────────
// Mounted at /contact in server.ts, so this handles GET /contact
router.get('/', (req: Request, res: Response) => {
  res.render('contact', {
    title: 'Contact Us – UniHealth',
    submitted: false,
  });
});

// ─── Contact Page (POST) ──────────────────────────────────────────────────────
// Handles the contact form submission
router.post('/', (req: Request, res: Response) => {
  const { name, email, message } = req.body as {
    name: string;
    email: string;
    message: string;
  };

  // Log to the console for now
  // TODO: Integrate with Nodemailer or SendGrid to email the UniHealth team
  // TODO: Save enquiries to a database for follow-up tracking
  console.log('─── New Contact Submission ───────────────');
  console.log(`Name:    ${name}`);
  console.log(`Email:   ${email}`);
  console.log(`Message: ${message}`);
  console.log('──────────────────────────────────────────');

  // Re-render the contact page with submitted: true to show the success banner
  res.render('contact', {
    title: 'Contact Us – UniHealth',
    submitted: true,
  });
});

export default router;
