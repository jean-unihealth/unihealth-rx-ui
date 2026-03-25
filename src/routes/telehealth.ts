import { Router, Request, Response } from 'express';
import {
  CONSULTATION_TYPES,
  TIME_SLOTS,
  addAppointment,
  findAppointment,
} from '../data/appointments';

const router = Router();

// ─── Telehealth Landing Page ──────────────────────────────────────────────────
// GET /telehealth
router.get('/', (_req: Request, res: Response) => {
  res.render('telehealth/index', {
    title: 'Telehealth Consultations – UniHealth',
    consultationTypes: CONSULTATION_TYPES,
  });
});

// ─── Booking Form ─────────────────────────────────────────────────────────────
// GET /telehealth/book
router.get('/book', (_req: Request, res: Response) => {
  res.render('telehealth/book', {
    title: 'Book a Consultation – UniHealth',
    consultationTypes: CONSULTATION_TYPES,
    timeSlots: TIME_SLOTS,
    // Minimum date for the date picker = today
    minDate: new Date().toISOString().split('T')[0],
  });
});

// ─── Handle Booking Submission ────────────────────────────────────────────────
// POST /telehealth/book
// The spec references POST /api/telehealth/book for a future REST API layer.
// For now, the HTML form posts here directly.
// TODO: Add a separate /api/telehealth/book route that accepts JSON for
//       mobile app or third-party integrations.
router.post('/book', (req: Request, res: Response) => {
  const { name, email, phone, consultationType, preferredDate, preferredTime, notes } =
    req.body as {
      name: string;
      email: string;
      phone: string;
      consultationType: string;
      preferredDate: string;
      preferredTime: string;
      notes?: string;
    };

  // Basic server-side guard — client HTML validation handles most cases,
  // but we double-check required fields here.
  if (!name || !email || !phone || !consultationType || !preferredDate || !preferredTime) {
    // In a production app, re-render the form with inline error messages.
    // For the MVP, redirect back so the user can try again.
    return res.redirect('/telehealth/book');
  }

  // Save the appointment to our in-memory store
  // TODO: Persist to a database and send a confirmation email/WhatsApp
  const appointment = addAppointment({
    name,
    email,
    phone,
    consultationType,
    preferredDate,
    preferredTime,
    notes: notes || '',
  });

  // PRG pattern: redirect to confirmation page with the appointment reference
  res.redirect(`/telehealth/confirmation?ref=${appointment.id}&name=${encodeURIComponent(name)}`);
});

// ─── Booking Confirmation ─────────────────────────────────────────────────────
// GET /telehealth/confirmation
router.get('/confirmation', (req: Request, res: Response) => {
  const { ref, name } = req.query as { ref?: string; name?: string };

  // Try to look up the appointment details to show a richer confirmation.
  // Falls back gracefully if the ref is missing or the server restarted.
  const appointment = ref ? findAppointment(ref) : undefined;

  res.render('telehealth/confirmation', {
    title: 'Booking Confirmed – UniHealth',
    appointment,
    name: appointment?.name || name || 'there',
    ref: appointment?.id || ref || 'N/A',
  });
});

export default router;
