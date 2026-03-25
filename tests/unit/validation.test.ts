/**
 * validation.test.ts – Unit tests: src/utils/validation.ts
 *
 * Tests each helper function in isolation — no HTTP, no Express.
 * These run extremely fast and catch logic errors early.
 */
import {
  isValidEmail,
  isNonEmpty,
  sanitizeInput,
  validateContactForm,
  validateDeliveryForm,
} from '../../src/utils/validation';

// ─── isValidEmail ─────────────────────────────────────────────────────────────
describe('isValidEmail()', () => {
  it('accepts a standard email address', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
  });

  it('accepts email with subdomain', () => {
    expect(isValidEmail('user@mail.example.com')).toBe(true);
  });

  it('accepts email with dots in local part', () => {
    expect(isValidEmail('first.last@example.com')).toBe(true);
  });

  it('rejects a string without @', () => {
    expect(isValidEmail('notanemail')).toBe(false);
  });

  it('rejects a string without domain', () => {
    expect(isValidEmail('user@')).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(isValidEmail('')).toBe(false);
  });

  it('rejects whitespace-only string', () => {
    expect(isValidEmail('   ')).toBe(false);
  });

  it('trims surrounding whitespace before checking', () => {
    expect(isValidEmail('  user@example.com  ')).toBe(true);
  });
});

// ─── isNonEmpty ───────────────────────────────────────────────────────────────
describe('isNonEmpty()', () => {
  it('returns true for a normal string', () => {
    expect(isNonEmpty('hello')).toBe(true);
  });

  it('returns false for an empty string', () => {
    expect(isNonEmpty('')).toBe(false);
  });

  it('returns false for whitespace-only string', () => {
    expect(isNonEmpty('   ')).toBe(false);
  });

  it('returns true for a string with surrounding spaces', () => {
    expect(isNonEmpty('  hello  ')).toBe(true);
  });
});

// ─── sanitizeInput ────────────────────────────────────────────────────────────
describe('sanitizeInput()', () => {
  it('trims leading and trailing whitespace', () => {
    expect(sanitizeInput('  hello  ')).toBe('hello');
  });

  it('collapses multiple internal spaces to one', () => {
    expect(sanitizeInput('hello   world')).toBe('hello world');
  });

  it('handles an already-clean string', () => {
    expect(sanitizeInput('clean input')).toBe('clean input');
  });

  it('handles an empty string', () => {
    expect(sanitizeInput('')).toBe('');
  });

  it('handles a whitespace-only string', () => {
    expect(sanitizeInput('   ')).toBe('');
  });

  it('collapses tabs and newlines to a single space', () => {
    expect(sanitizeInput('hello\t\nworld')).toBe('hello world');
  });
});

// ─── validateContactForm ──────────────────────────────────────────────────────
describe('validateContactForm()', () => {
  it('returns no errors for valid data', () => {
    const errors = validateContactForm({
      name: 'Ama Owusu',
      email: 'ama@example.com',
      message: 'Hello, do you stock amoxicillin?',
    });
    expect(errors).toHaveLength(0);
  });

  it('returns an error when name is empty', () => {
    const errors = validateContactForm({
      name: '',
      email: 'ama@example.com',
      message: 'Hello',
    });
    expect(errors).toContain('Name is required.');
  });

  it('returns an error when email is invalid', () => {
    const errors = validateContactForm({
      name: 'Ama',
      email: 'not-an-email',
      message: 'Hello',
    });
    expect(errors).toContain('A valid email address is required.');
  });

  it('returns an error when message is empty', () => {
    const errors = validateContactForm({
      name: 'Ama',
      email: 'ama@example.com',
      message: '   ',
    });
    expect(errors).toContain('Message is required.');
  });

  it('returns multiple errors when all fields are invalid', () => {
    const errors = validateContactForm({ name: '', email: '', message: '' });
    expect(errors.length).toBe(3);
  });
});

// ─── validateDeliveryForm ─────────────────────────────────────────────────────
describe('validateDeliveryForm()', () => {
  it('returns no errors for valid data', () => {
    const errors = validateDeliveryForm({
      name: 'Kwame Boateng',
      phone: '+233 24 123 4567',
      address: '12 Liberation Road, Accra',
      medication: 'Metformin 500mg x30',
    });
    expect(errors).toHaveLength(0);
  });

  it('returns an error when name is missing', () => {
    const errors = validateDeliveryForm({
      name: '',
      phone: '+233 24 123 4567',
      address: 'Accra',
      medication: 'Paracetamol',
    });
    expect(errors).toContain('Name is required.');
  });

  it('returns an error when phone is missing', () => {
    const errors = validateDeliveryForm({
      name: 'Kwame',
      phone: '',
      address: 'Accra',
      medication: 'Paracetamol',
    });
    expect(errors).toContain('Phone number is required.');
  });

  it('returns an error when address is missing', () => {
    const errors = validateDeliveryForm({
      name: 'Kwame',
      phone: '+233 24 123 4567',
      address: '',
      medication: 'Paracetamol',
    });
    expect(errors).toContain('Delivery address is required.');
  });

  it('returns an error when medication is missing', () => {
    const errors = validateDeliveryForm({
      name: 'Kwame',
      phone: '+233 24 123 4567',
      address: 'Accra',
      medication: '',
    });
    expect(errors).toContain('Please specify the medication needed.');
  });

  it('returns four errors when all required fields are empty', () => {
    const errors = validateDeliveryForm({
      name: '',
      phone: '',
      address: '',
      medication: '',
    });
    expect(errors).toHaveLength(4);
  });
});
