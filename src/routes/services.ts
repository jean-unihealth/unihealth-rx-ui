import { Router, Request, Response } from 'express';

const router = Router();

// ─── Services Page ────────────────────────────────────────────────────────────
// Mounted at /services in server.ts, so this handles GET /services
router.get('/', (req: Request, res: Response) => {
  res.render('services', { title: 'Our Services – UniHealth' });
});

export default router;
