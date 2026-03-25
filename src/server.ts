/**
 * server.ts – Entry point
 *
 * Loads environment variables, imports the configured Express app
 * from app.ts, and starts the HTTP server.
 *
 * Tests import from app.ts directly so this file is never loaded
 * during testing, keeping each test run free of a live port binding.
 */
import dotenv from 'dotenv';
import app from './app';

dotenv.config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ UniHealth server running at http://localhost:${PORT}`);
});
