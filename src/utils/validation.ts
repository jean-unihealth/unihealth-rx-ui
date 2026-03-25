/**
 * validation.ts – Shared input validation utilities
 *
 * These helpers are used by route handlers to check form data.
 * They are also unit-tested directly (tests/unit/validation.test.ts).
 *
 * TODO: Use these in route handlers once backend validation is needed
 *       (e.g. before saving submissions to a database or sending emails).
 */

/**
 * Returns true if the given string looks like a valid email address.
 * Simple regex — not exhaustive but sufficient for a contact form.
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Returns true if the string is non-empty after trimming whitespace.
 * Use this to check that required text fields are not blank.
 */
export function isNonEmpty(value: string): boolean {
  if (typeof value !== 'string') return false;
  return value.trim().length > 0;
}

/**
 * Trims leading/trailing whitespace and collapses internal runs of
 * whitespace to a single space.  Useful before logging or storing input.
 */
export function sanitizeInput(str: string): string {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/\s+/g, ' ');
}

/**
 * Validates a complete contact form submission.
 * Returns an array of error messages — empty array means all good.
 */
export function validateContactForm(data: {
  name: string;
  email: string;
  message: string;
}): string[] {
  const errors: string[] = [];
  if (!isNonEmpty(data.name))    errors.push('Name is required.');
  if (!isValidEmail(data.email)) errors.push('A valid email address is required.');
  if (!isNonEmpty(data.message)) errors.push('Message is required.');
  return errors;
}

/**
 * Validates a delivery request form submission.
 * Returns an array of error messages — empty array means all good.
 */
export function validateDeliveryForm(data: {
  name: string;
  phone: string;
  address: string;
  medication: string;
}): string[] {
  const errors: string[] = [];
  if (!isNonEmpty(data.name))       errors.push('Name is required.');
  if (!isNonEmpty(data.phone))      errors.push('Phone number is required.');
  if (!isNonEmpty(data.address))    errors.push('Delivery address is required.');
  if (!isNonEmpty(data.medication)) errors.push('Please specify the medication needed.');
  return errors;
}
