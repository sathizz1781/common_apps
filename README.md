# Commonspace

Commonspace is a Next.js app portal for a collection of integrated team tools. The portal, nested apps, server actions, authentication, and MongoDB models all live in this repository and deploy as one app.

## Get started

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `MONGODB_URI` to your MongoDB Atlas connection string and replace the example `SESSION_SECRET` with a random value of at least 32 bytes. Keep `.env.local` private and out of version control.
4. Choose `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` (at least 12 characters).
5. Create the first administrator and initialize the app catalog:

   ```bash
   npm run seed:admin
   ```

   The command refuses to overwrite an existing account. To set up a different administrator later, create the account through signup and grant admin access through a separate trusted database operation.
6. Start the app with `npm run dev`, then open http://localhost:3000.

The MongoDB connection must use a valid certificate; do not enable options that skip TLS certificate validation. Because the database credential shared during setup may now be exposed, rotate it in MongoDB Atlas before putting the app online.

## Accounts and app access

- The initial administrator is created by `npm run seed:admin`.
- Users can create accounts at `/signup`. New accounts are pending and cannot sign in until approved.
- Administrators sign in at `/admin/signin` (or `/signin`) and manage accounts and enabled apps at `/admin`.
- Approving a user and selecting their apps are saved together. Each nested app is also authorized on the server at `/apps/[slug]`; hiding a link is not used as an access-control boundary.
- A disabled app is unavailable to members and administrators. Administrators can still manage it in the console.

## Adding an integrated app

Add the app's metadata to `DEFAULT_APPS` in `lib/apps.ts`, extend its MongoDB schema/icon mapping if needed, and implement its routes below `app/apps/`. Every nested route and server action that handles app data must check the current user's role, status, and app permissions on the server.

App pages are intentionally starter workspaces; add each product's UI and backend in this repository as its requirements are defined. Use authenticated server actions or route handlers for mutations, and scope all database reads and writes to the authenticated user or authorized workspace.

## Commands

```bash
npm run dev
npm run build
npm run lint
npm run seed:admin
```
