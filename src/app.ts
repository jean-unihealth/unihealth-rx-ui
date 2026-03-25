/// <reference path="./session.d.ts" />
/**
 * app.ts – Express application factory
 *
 * This file creates and configures the Express app but does NOT call
 * app.listen(). Keeping them separate means tests can import `app`
 * without accidentally starting a live server on port 3000.
 *
 * Entry point (server.ts) imports this and calls listen() there.
 */
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const expressLayouts = require('express-ejs-layouts') as (req: Request, res: Response, next: NextFunction) => void;
import session from 'express-session';

import indexRouter from './routes/index';
import servicesRouter from './routes/services';
import deliveryRouter from './routes/delivery';
import contactRouter from './routes/contact';
import shopRouter from './routes/shop';
import cartRouter from './routes/cart';
import telehealthRouter from './routes/telehealth';

const app = express();

// ─── Template Engine ──────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// ─── Static Files ─────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ─── Body Parsing ─────────────────────────────────────────────────────────────
// Needed to read HTML form POST data (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: false }));

// ─── Session ──────────────────────────────────────────────────────────────────
// Used for the shopping cart. In production, replace MemoryStore with a
// persistent store (e.g. connect-redis) and set a strong SESSION_SECRET.
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'unihealth-dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }, // set secure:true in production behind HTTPS
  })
);

// ─── Cart Count Local ─────────────────────────────────────────────────────────
// Makes `cartCount` available in every EJS template so the navbar badge
// can show how many distinct items are in the cart.
app.use((req: Request, res: Response, next: NextFunction) => {
  const cart = req.session.cart ?? {};
  res.locals.cartCount = Object.values(cart).reduce(
    (sum: number, item) => sum + item.quantity,
    0
  );
  next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/', indexRouter);
app.use('/services', servicesRouter);
app.use('/delivery', deliveryRouter);
app.use('/contact', contactRouter);
app.use('/shop', shopRouter);
app.use('/cart', cartRouter);
app.use('/telehealth', telehealthRouter);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).send('<h1>404 – Page Not Found</h1><a href="/">Go home</a>');
});

// ─── Error Handler ────────────────────────────────────────────────────────────
// Must have 4 parameters for Express to recognise it as an error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).send('Something went wrong. Please try again later.');
});

export default app;
