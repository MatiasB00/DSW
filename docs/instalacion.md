# Installation and Setup Guide

Step-by-step instructions for installing and running **DupliK8** from scratch.

---

## 1. Prerequisites

* **Node.js** version 20 or later (includes `npm`).
* Access to a **MySQL 8.0+** server (local or an external cloud service such as Aiven).

---

## 2. Installation

1. Clone the repository and enter the project directory:
   ```bash
   git clone <REPOSITORY_URL>
   cd DSW
   ```

2. Install all backend and frontend dependencies:
   ```bash
   npm install
   ```

3. Create the environment file by copying the `.env.example` template:
   ```bash
   cp .env.example .env
   ```
   *(In Windows PowerShell: `Copy-Item .env.example .env`.)*

4. Edit `.env` with your configuration:
   * `PORT`: port the server listens on (default: `3000`).
   * `HOST`: listening host (`0.0.0.0` or `localhost`).
   * `DATABASE_URL`: MySQL connection string. Local example:
     ```env
     DATABASE_URL="mysql://root:1234@localhost:3306/imprenta_mayorista"
     ```
     Aiven example (with SSL):
     ```env
     DATABASE_URL="mysql://username:password@host:port/defaultdb?ssl-mode=REQUIRED"
     ```
   * `JWT_SECRET`: random secret string. Generate one with:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   * `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` *(optional)*: Brevo credentials for sending confirmation emails. If these are not configured, the application works normally without sending email.

5. Create the database tables and generate the Prisma client:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
   *(Alternatively, for a local MySQL database without `prisma db push`, run the initial schema in [database/schema.sql](../database/schema.sql).)*

---

## 3. Running the application

### Development mode (backend and frontend run separately with hot reload)

* **Terminal 1 — API backend (`http://localhost:3000`):**
  ```bash
  npm run dev
  ```
* **Terminal 2 — React/Vite frontend (`http://localhost:5173`):**
  ```bash
  npm run front
  ```
  The Vite server automatically forwards `/api/*` requests to `http://localhost:3000`.

### Production mode (single server)

1. Build Prisma, the frontend (in `dist/public`), and the TypeScript backend (in `dist/`):
   ```bash
   npm run build
   ```
2. Start the server:
   ```bash
   npm start
   ```
   Open `http://localhost:3000` in a browser.

---

## 4. Creating the initial administrator account

1. Register normally at `/register` in the web interface (the account is created with the `cliente` role).
2. Run this SQL statement in MySQL against the configured database:
   ```sql
   UPDATE usuario SET rol = 'admin' WHERE email = 'your_email@example.com';
   ```
3. Sign in again to access `/admin`.

---

## 5. Running automated tests

* **Unit tests (no database required):** `npm test`
* **Integration test (requires a `_test` database and `.env.test`):** `npm run test:integration`
* **End-to-End test (Playwright):** `npm run test:e2e`

See [Test documentation and execution evidence](testing.md) for configuration details, requirements, and evidence.
