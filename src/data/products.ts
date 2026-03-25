/**
 * products.ts – Mock OTC product catalogue
 *
 * ⚠️  COMPLIANCE NOTE
 * This file contains ONLY over-the-counter (OTC) products.
 * Prescription medications must NOT be added here — they require
 * pharmacist review and cannot be sold online per regulatory rules.
 *
 * TODO: Replace this mock data with a real database (e.g. PostgreSQL)
 *       when the shop goes live. The Category and Product interfaces
 *       below define the expected data shape.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Category {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;   // matches a Category.id
  description: string;
  price: number;      // in GHS (₵)
  emoji: string;      // image placeholder – replace with real image URLs later
  inStock: boolean;
}

// ─── Categories ───────────────────────────────────────────────────────────────

export const CATEGORIES: Category[] = [
  {
    id: 'pain-relief',
    label: 'Pain Relief',
    emoji: '💊',
    description: 'Analgesics, anti-inflammatories, and topical pain relief products.',
  },
  {
    id: 'cold-flu',
    label: 'Cold & Flu',
    emoji: '🤧',
    description: 'Cough syrups, decongestants, throat lozenges, and cold remedies.',
  },
  {
    id: 'vitamins',
    label: 'Vitamins & Supplements',
    emoji: '🌿',
    description: 'Essential vitamins, minerals, and daily health supplements.',
  },
  {
    id: 'first-aid',
    label: 'First Aid',
    emoji: '🩹',
    description: 'Wound care, bandages, antiseptics, and emergency supplies.',
  },
  {
    id: 'personal-care',
    label: 'Personal Care',
    emoji: '🧼',
    description: 'Hand sanitizers, hygiene products, and protective equipment.',
  },
  {
    id: 'baby-care',
    label: 'Baby Care',
    emoji: '👶',
    description: 'Safe OTC products formulated for infants and toddlers.',
  },
  {
    id: 'medical-devices',
    label: 'Medical Devices',
    emoji: '🩺',
    description: 'Home monitoring equipment and diagnostic devices.',
  },
];

// ─── Products ─────────────────────────────────────────────────────────────────

export const PRODUCTS: Product[] = [
  // ── Pain Relief ──────────────────────────────────────────────────────────
  {
    id: 'pr-001',
    name: 'Paracetamol 500mg (24 tablets)',
    category: 'pain-relief',
    description: 'Effective relief from mild to moderate pain, fever, and headaches.',
    price: 18.00,
    emoji: '💊',
    inStock: true,
  },
  {
    id: 'pr-002',
    name: 'Ibuprofen 400mg (24 tablets)',
    category: 'pain-relief',
    description: 'Anti-inflammatory pain relief for headaches, muscle pain, and fever.',
    price: 25.00,
    emoji: '💊',
    inStock: true,
  },
  {
    id: 'pr-003',
    name: 'Aspirin 75mg (28 tablets)',
    category: 'pain-relief',
    description: 'Low-dose aspirin for pain relief and cardiovascular support.',
    price: 15.00,
    emoji: '💊',
    inStock: true,
  },
  {
    id: 'pr-004',
    name: 'Diclofenac Gel 30g',
    category: 'pain-relief',
    description: 'Topical anti-inflammatory gel for joint and muscle pain.',
    price: 45.00,
    emoji: '🧴',
    inStock: true,
  },
  {
    id: 'pr-005',
    name: 'Deep Heat Spray 150ml',
    category: 'pain-relief',
    description: 'Fast-acting heat spray for back pain, muscle aches, and sports injuries.',
    price: 38.00,
    emoji: '🧴',
    inStock: false,
  },

  // ── Cold & Flu ───────────────────────────────────────────────────────────
  {
    id: 'cf-001',
    name: 'Piriton Syrup 100ml',
    category: 'cold-flu',
    description: 'Antihistamine syrup that relieves allergic symptoms and hay fever.',
    price: 22.00,
    emoji: '🍶',
    inStock: true,
  },
  {
    id: 'cf-002',
    name: 'Loratadine 10mg (10 tablets)',
    category: 'cold-flu',
    description: 'Non-drowsy antihistamine for hay fever, allergies, and runny nose.',
    price: 18.00,
    emoji: '💊',
    inStock: true,
  },
  {
    id: 'cf-003',
    name: 'Otrivin Nasal Spray 10ml',
    category: 'cold-flu',
    description: 'Fast-acting decongestant spray for blocked nose relief.',
    price: 35.00,
    emoji: '💨',
    inStock: true,
  },
  {
    id: 'cf-004',
    name: 'Strepsils Honey & Lemon (24 lozenges)',
    category: 'cold-flu',
    description: 'Soothing throat lozenges for sore throats and mouth infections.',
    price: 28.00,
    emoji: '🍋',
    inStock: true,
  },
  {
    id: 'cf-005',
    name: 'Actifed Cold & Flu (12 tablets)',
    category: 'cold-flu',
    description: 'Relieves nasal congestion, runny nose, and flu symptoms.',
    price: 32.00,
    emoji: '💊',
    inStock: true,
  },

  // ── Vitamins & Supplements ───────────────────────────────────────────────
  {
    id: 'vi-001',
    name: 'Vitamin C 1000mg (30 tablets)',
    category: 'vitamins',
    description: 'High-strength Vitamin C to support immune function and skin health.',
    price: 35.00,
    emoji: '🍊',
    inStock: true,
  },
  {
    id: 'vi-002',
    name: 'Vitamin D3 1000IU (30 capsules)',
    category: 'vitamins',
    description: 'Supports bone health, immune function, and mood regulation.',
    price: 40.00,
    emoji: '☀️',
    inStock: true,
  },
  {
    id: 'vi-003',
    name: 'Complete Multivitamin (60 tablets)',
    category: 'vitamins',
    description: 'Daily multivitamin with 20+ essential vitamins and minerals.',
    price: 55.00,
    emoji: '🌿',
    inStock: true,
  },
  {
    id: 'vi-004',
    name: 'Zinc 10mg (30 tablets)',
    category: 'vitamins',
    description: 'Supports immune health, wound healing, and normal metabolism.',
    price: 25.00,
    emoji: '💊',
    inStock: true,
  },
  {
    id: 'vi-005',
    name: 'Iron + Vitamin C (30 tablets)',
    category: 'vitamins',
    description: 'Iron supplement with added Vitamin C for better absorption.',
    price: 30.00,
    emoji: '💊',
    inStock: true,
  },
  {
    id: 'vi-006',
    name: 'Folic Acid 5mg (28 tablets)',
    category: 'vitamins',
    description: 'Essential for women of childbearing age; supports healthy pregnancy.',
    price: 20.00,
    emoji: '💊',
    inStock: true,
  },

  // ── First Aid ────────────────────────────────────────────────────────────
  {
    id: 'fa-001',
    name: 'Elastoplast Bandages (10 pack)',
    category: 'first-aid',
    description: 'Sterile adhesive bandages for minor cuts, scrapes, and wounds.',
    price: 25.00,
    emoji: '🩹',
    inStock: true,
  },
  {
    id: 'fa-002',
    name: 'Dettol Antiseptic Liquid 100ml',
    category: 'first-aid',
    description: 'Kills 99.9% of germs. For wound cleansing and surface disinfection.',
    price: 22.00,
    emoji: '🫧',
    inStock: true,
  },
  {
    id: 'fa-003',
    name: 'Sterile Gauze Swabs (5 pack)',
    category: 'first-aid',
    description: 'Highly absorbent sterile gauze for wound dressing and cleaning.',
    price: 15.00,
    emoji: '🩹',
    inStock: true,
  },
  {
    id: 'fa-004',
    name: 'Crepe Bandage 7.5cm',
    category: 'first-aid',
    description: 'Conforming bandage for sprains, strains, and support dressings.',
    price: 18.00,
    emoji: '🩹',
    inStock: true,
  },
  {
    id: 'fa-005',
    name: 'Digital Thermometer',
    category: 'first-aid',
    description: 'Fast, accurate oral or axillary temperature measurement.',
    price: 85.00,
    emoji: '🌡️',
    inStock: true,
  },

  // ── Personal Care ────────────────────────────────────────────────────────
  {
    id: 'pc-001',
    name: 'Dettol Hand Sanitizer 200ml',
    category: 'personal-care',
    description: '70% alcohol gel that kills 99.99% of bacteria without water.',
    price: 28.00,
    emoji: '🧴',
    inStock: true,
  },
  {
    id: 'pc-002',
    name: 'Surgical Face Masks (10 pack)',
    category: 'personal-care',
    description: '3-ply disposable masks for everyday protection.',
    price: 20.00,
    emoji: '😷',
    inStock: true,
  },
  {
    id: 'pc-003',
    name: 'Dettol Antiseptic Soap 100g',
    category: 'personal-care',
    description: 'Antibacterial bar soap for daily hand and body washing.',
    price: 12.00,
    emoji: '🧼',
    inStock: true,
  },
  {
    id: 'pc-004',
    name: 'Cotton Wool 100g',
    category: 'personal-care',
    description: 'Soft, absorbent cotton for wound care and hygiene routines.',
    price: 15.00,
    emoji: '🌸',
    inStock: true,
  },
  {
    id: 'pc-005',
    name: 'Latex Disposable Gloves (20 pack)',
    category: 'personal-care',
    description: 'Powder-free latex gloves for hygienic use during care tasks.',
    price: 25.00,
    emoji: '🧤',
    inStock: false,
  },

  // ── Baby Care ────────────────────────────────────────────────────────────
  {
    id: 'bc-001',
    name: 'Baby Paracetamol Suspension 100ml',
    category: 'baby-care',
    description: 'Sugar-free paracetamol syrup for infants. Relieves pain and fever.',
    price: 35.00,
    emoji: '🍶',
    inStock: true,
  },
  {
    id: 'bc-002',
    name: 'Woodward\'s Gripe Water 150ml',
    category: 'baby-care',
    description: 'Soothes infant colic, wind, and stomach discomfort.',
    price: 28.00,
    emoji: '🍶',
    inStock: true,
  },
  {
    id: 'bc-003',
    name: 'Baby Multivitamin Drops 30ml',
    category: 'baby-care',
    description: 'Essential vitamins A, C, and D for healthy infant development.',
    price: 45.00,
    emoji: '💧',
    inStock: true,
  },
  {
    id: 'bc-004',
    name: 'Sudocrem Antiseptic Cream 125g',
    category: 'baby-care',
    description: 'Treats and protects against nappy rash, eczema, and minor burns.',
    price: 55.00,
    emoji: '🧴',
    inStock: true,
  },
  {
    id: 'bc-005',
    name: 'Baby Digital Thermometer',
    category: 'baby-care',
    description: 'Gentle, flexible tip for safe underarm use on infants.',
    price: 95.00,
    emoji: '🌡️',
    inStock: true,
  },

  // ── Medical Devices ──────────────────────────────────────────────────────
  {
    id: 'md-001',
    name: 'Omron Blood Pressure Monitor',
    category: 'medical-devices',
    description: 'Clinically validated upper-arm BP monitor with irregular heartbeat detection.',
    price: 350.00,
    emoji: '💓',
    inStock: true,
  },
  {
    id: 'md-002',
    name: 'Blood Glucose Meter Kit',
    category: 'medical-devices',
    description: 'Includes meter, 10 test strips, lancets, and carry case.',
    price: 280.00,
    emoji: '🩸',
    inStock: true,
  },
  {
    id: 'md-003',
    name: 'Fingertip Pulse Oximeter',
    category: 'medical-devices',
    description: 'Measures blood oxygen saturation (SpO2) and pulse rate accurately.',
    price: 180.00,
    emoji: '🫀',
    inStock: true,
  },
  {
    id: 'md-004',
    name: 'Portable Nebulizer Machine',
    category: 'medical-devices',
    description: 'Compact compressor nebulizer for asthma and respiratory therapy.',
    price: 450.00,
    emoji: '🌬️',
    inStock: false,
  },
  {
    id: 'md-005',
    name: 'Littmann Stethoscope',
    category: 'medical-devices',
    description: 'Professional-grade stethoscope for home or clinical use.',
    price: 120.00,
    emoji: '🩺',
    inStock: true,
  },
];

// ─── Helper Functions ─────────────────────────────────────────────────────────

/** Returns all products in a given category. */
export function getProductsByCategory(categoryId: string): Product[] {
  return PRODUCTS.filter((p) => p.category === categoryId);
}

/** Finds a single product by its unique ID. Returns undefined if not found. */
export function findProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

/** Returns the category metadata object for a given category ID. */
export function findCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

/** Returns a sample of featured products (first N in stock). */
export function getFeaturedProducts(count = 4): Product[] {
  return PRODUCTS.filter((p) => p.inStock).slice(0, count);
}
