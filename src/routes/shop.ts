import { Router, Request, Response } from 'express';
import {
  CATEGORIES,
  PRODUCTS,
  getProductsByCategory,
  findCategory,
  getFeaturedProducts,
} from '../data/products';

const router = Router();

// ─── Shop Landing Page ────────────────────────────────────────────────────────
// GET /shop
// Shows the compliance notice, all category tiles, and a handful of featured products.
router.get('/', (_req: Request, res: Response) => {
  res.render('shop/index', {
    title: 'OTC Shop – UniHealth',
    categories: CATEGORIES,
    featured: getFeaturedProducts(4),   // first 4 in-stock products
    totalProducts: PRODUCTS.length,
  });
});

// ─── Category Page ────────────────────────────────────────────────────────────
// GET /shop/category/:category
// Shows all products in a given category, filtered and labelled.
router.get('/category/:category', (req: Request, res: Response) => {
  const { category } = req.params;
  const categoryInfo = findCategory(category);

  // If the category slug doesn't match any known category, return 404
  if (!categoryInfo) {
    return res.status(404).send('<h1>Category Not Found</h1><a href="/shop">Back to Shop</a>');
  }

  const products = getProductsByCategory(category);

  res.render('shop/category', {
    title: `${categoryInfo.label} – UniHealth Shop`,
    category: categoryInfo,
    products,
    allCategories: CATEGORIES,   // used for the sidebar / "other categories" list
  });
});

export default router;
