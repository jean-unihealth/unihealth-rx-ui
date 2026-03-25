/**
 * appointments.ts – In-memory telehealth appointment store
 *
 * Appointments are held in a module-level array and are cleared
 * whenever the server restarts. This is intentional for the MVP.
 *
 * TODO: Replace the in-memory array with a database call, e.g.:
 *   await db.appointments.create({ data: appointmentData });
 *
 * TODO: After saving, trigger a notification (email / WhatsApp) to
 *   the UniHealth pharmacist team so they can confirm the booking.
 */

// ─── Type Definitions ─────────────────────────────────────────────────────────

export type ConsultationType =
  | 'medication-counseling'
  | 'prescription-review'
  | 'minor-illness'
  | 'refill-assistance';

export const CONSULTATION_TYPES: { id: ConsultationType; label: string; description: string }[] = [
  {
    id: 'medication-counseling',
    label: 'Medication Counselling',
    description: 'Ask a pharmacist about dosage, interactions, or side effects.',
  },
  {
    id: 'prescription-review',
    label: 'Prescription Review',
    description: 'Review your current prescriptions with a licensed pharmacist.',
  },
  {
    id: 'minor-illness',
    label: 'Minor Illness Consultation',
    description: 'Get guidance on treating common minor ailments at home.',
  },
  {
    id: 'refill-assistance',
    label: 'Refill Assistance',
    description: 'Help managing and timing your repeat prescription refills.',
  },
];

export const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
];

export interface Appointment {
  id: string;
  name: string;
  email: string;
  phone: string;
  consultationType: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
  createdAt: Date;
}

// ─── In-Memory Store ──────────────────────────────────────────────────────────

const appointments: Appointment[] = [];

/** Saves a new appointment and returns the created record. */
export function addAppointment(
  data: Omit<Appointment, 'id' | 'createdAt'>
): Appointment {
  const appointment: Appointment = {
    ...data,
    id: `APT-${Date.now()}`,
    createdAt: new Date(),
  };

  appointments.push(appointment);

  // Log to console for now — replace with notification logic later
  console.log('─── New Telehealth Booking ───────────────');
  console.log(`Ref:    ${appointment.id}`);
  console.log(`Name:   ${appointment.name}`);
  console.log(`Email:  ${appointment.email}`);
  console.log(`Type:   ${appointment.consultationType}`);
  console.log(`Date:   ${appointment.preferredDate} @ ${appointment.preferredTime}`);
  console.log('──────────────────────────────────────────');

  return appointment;
}

/** Looks up an appointment by its unique reference ID. */
export function findAppointment(id: string): Appointment | undefined {
  return appointments.find((a) => a.id === id);
}

/** Returns a copy of all stored appointments. */
export function getAllAppointments(): Appointment[] {
  return [...appointments];
}
