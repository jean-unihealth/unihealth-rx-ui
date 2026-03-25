# UniHealth – Pharmacy Marketing Website

A simple, clean marketing website for **UniHealth**, a pharmacy business based in Ghana.
Built with Node.js, Express, TypeScript, and EJS.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| Node.js | Runtime |
| Express.js | Web server |
| TypeScript | Typed JavaScript |
| EJS + express-ejs-layouts | HTML templating |
| dotenv | Environment variables |
| ts-node | Run TypeScript in development |
| nodemon | Auto-restart on file changes |

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` if you want to change the port (default is `3000`).

### 3. Run in development mode

```bash
npm run dev
```

The server starts at **http://localhost:3000** and restarts automatically when you save a file.

---

## Build for Production

Compile TypeScript to JavaScript in the `dist/` folder:

```bash
npm run build
```

Run the compiled output:

```bash
npm start
```

---

## Project Structure

```
Unihealth/
├── src/
│   ├── server.ts          # Express app setup and server entry point
│   ├── types.d.ts         # Type declarations for packages without @types
│   ├── routes/
│   │   └── index.ts       # All page routes (Home, About, Contact)
│   ├── views/
│   │   ├── layout.ejs     # Shared HTML shell (navbar + footer)
│   │   ├── home.ejs       # Home page content
│   │   ├── about.ejs      # About page content
│   │   └── contact.ejs    # Contact form page
│   └── public/
│       └── css/
│           └── styles.css # All styling
├── .env                   # Your local environment variables (git-ignored)
├── .env.example           # Template for .env
├── package.json
├── tsconfig.json
└── README.md
```

---

## Pages

| Route | Description |
|---|---|
| `/` | Home page with hero, features, and CTA |
| `/about` | Company description, mission, and values |
| `/contact` | Contact form (submissions logged to console) |

---

## Next Steps

- **Contact form**: Replace `console.log` in `src/routes/index.ts` with an email service (e.g. Nodemailer, SendGrid).
- **Database**: Add a database (e.g. PostgreSQL, MongoDB) to store contact submissions.
- **Deployment**: Deploy to Railway, Render, Fly.io, or any Node.js-compatible host.
- **Images**: Add a logo image to `src/public/images/` and reference it in `layout.ejs`.
