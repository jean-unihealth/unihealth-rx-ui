import { Router, Request, Response } from 'express';
import { findProductById } from '../data/products';

const router = Router();

// ─── View Cart ────────────────────────────────────────────────────────────────
// GET /cart
router.get('/', (req: Request, res: Response) => {
  const cart = req.session.cart || {};
  const items = Object.values(cart);

  // Calculate order total in GHS
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  res.render('shop/cart', {
    title: 'Your Cart – UniHealth',
    items,
    total,
  });
});

// ─── Add to Cart ──────────────────────────────────────────────────────────────
// POST /cart/add
// Expects: productId (string), quantity (number, optional — defaults to 1)
router.post('/add', (req: Request, res: Response) => {
  const { productId } = req.body as { productId: string; quantity?: string };
  const quantity = Math.max(1, parseInt(req.body.quantity as string, 10) || 1);

  // Find the product in our catalogue
  const product = findProductById(productId);
  if (!product) {
    // If the product ID is invalid or not found, just redirect back safely
    return res.redirect('/shop');
  }

  if (!product.inStock) {
    return res.redirect('back');
  }

  // Initialise cart if this is the first item
  const cart = req.session.cart || {};

  if (cart[productId]) {
    // Product already in cart — increase quantity
    cart[productId].quantity += quantity;
  } else {
    // New item — add to cart
    cart[productId] = {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
    };
  }

  req.session.cart = cart;

  // Redirect back to whatever page the user was on (shop, category, etc.)
  // Falls back to /shop if Referer header is not set.
  const referer = req.headers.referer || '/shop';
  res.redirect(referer);
});

// ─── Update Quantity ──────────────────────────────────────────────────────────
// POST /cart/update
// Expects: productId (string), quantity (number)
router.post('/update', (req: Request, res: Response) => {
  const { productId } = req.body as { productId: string };
  const quantity = parseInt(req.body.quantity as string, 10);

  const cart = req.session.cart || {};

  if (cart[productId]) {
    if (quantity <= 0) {
      // Treat setting quantity to 0 as a removal
      delete cart[productId];
    } else {
      cart[productId].quantity = quantity;
    }
    req.session.cart = cart;
  }

  res.redirect('/cart');
});

// ─── Remove from Cart ─────────────────────────────────────────────────────────
// POST /cart/remove
// Expects: productId (string)
router.post('/remove', (req: Request, res: Response) => {
  const { productId } = req.body as { productId: string };
  const cart = req.session.cart || {};

  delete cart[productId];
  req.session.cart = cart;

  res.redirect('/cart');
});

// ─── Clear Cart ───────────────────────────────────────────────────────────────
// POST /cart/clear
router.post('/clear', (req: Request, res: Response) => {
  req.session.cart = {};
  res.redirect('/cart');
});

export default router;
