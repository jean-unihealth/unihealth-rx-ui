/**
 * session.d.ts – Custom session data type augmentation
 *
 * Extends express-session's SessionData interface so TypeScript
 * knows about our custom `cart` property on req.session.
 *
 * This file is automatically picked up by the compiler because
 * tsconfig.json includes all files under src/.
 */

// The import is needed to make this a module file, enabling declaration merging.
import 'express-session';

declare module 'express-session' {
  interface SessionData {
    /** Shopping cart: keyed by product ID for O(1) lookups and deduplication. */
    cart: Record<
      string,
      {
        productId: string;
        name: string;
        price: number;      // unit price in GHS
        quantity: number;
      }
    >;
  }
}
