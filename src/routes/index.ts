import { Router, Request, Response } from 'express';

const router = Router();

// ─── Home Page ────────────────────────────────────────────────────────────────
router.get('/', (req: Request, res: Response) => {
  res.render('home', { title: 'UniHealth – Your Trusted Pharmacy Partner' });
});

// ─── Quality Medicines Page ───────────────────────────────────────────────────
router.get('/medicines', (req: Request, res: Response) => {
  res.render('medicines', { title: 'Quality Medicines – UniHealth' });
});

// ─── Expert Advice Page ───────────────────────────────────────────────────────
router.get('/expert-advice', (req: Request, res: Response) => {
  res.render('expert-advice', { title: 'Expert Advice – UniHealth' });
});

// ─── Accessible Care Page ─────────────────────────────────────────────────────
router.get('/accessible-care', (req: Request, res: Response) => {
  res.render('accessible-care', { title: 'Accessible Care – UniHealth' });
});

// ─── About Page ───────────────────────────────────────────────────────────────
router.get('/about', (req: Request, res: Response) => {
  res.render('about', { title: 'About Us – UniHealth' });
});

// NOTE: /contact, /services, and /delivery are handled in their own route files
// and mounted in server.ts. Do not add them here.

export default router;
