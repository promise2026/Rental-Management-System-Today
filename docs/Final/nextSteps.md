# Next steps after frontend wiring

## 1. Complete the backend API

- Agree on effective roles, staff identity, broker and owner approval, and server-side authorization. Implement the outstanding contracts in [backend tasks](backend-tasks.md).
- Replace browser-only agent and payment records with live APIs and wire booking status, maintenance, notification preferences, dashboard aggregates and reports. Retain the local testing workspaces only in explicitly enabled development or testing builds.
- Restrict the current public signup endpoint and implement Super Admin provisioning with temporary passwords. Seed the designated test Super User and representative broker, landlord and seeker accounts. Verify signup, login, revocation, protected routes and deep links, listing approval, image retries, scoped inquiries, broker provisioning, payments and reports. Test from clean browsers and across accounts.

## 2. Deploy Django and React with Docker and PostgreSQL

- Externalize Django settings. Keep SQLite for local development and use the Compose PostgreSQL service with production credentials, persistent database and media storage, migrations and backups.
- Serve frontend and API from the same origin. Explicitly disable demo mode for the production Compose frontend build and configure the bind address for the chosen ingress. The workstation Compose build enables demo mode on loopback. Verify container health and dependency readiness, collect Django admin static assets, and configure controlled static and media delivery.
- Use Nginx on port 8021 as the application listener and serve the public site over HTTPS at rentalconnect.kamategroup.online through TLS termination. Configure DNS, certificates, trusted forwarded headers, allowed hosts and admin CSRF settings. Keep internal services off public interfaces.
- Validate direct dashboard URLs, login, API proxying, media and admin assets, migrations, restart persistence, backup restore and rollback on the deployed environment. Run browser smoke tests against the public entry point and confirm production accounts use server-assigned permissions.

## 3. Integrate Gemini API retrieval-augmented search

- Begin after the core release has reliable listing publication and access controls. Choose a retrieval index over published property data and keep PostgreSQL as the source of truth.
- Implement server-side Gemini embeddings and index synchronization for adds, edits, status changes and deletes. Add scoped retrieval that respects availability, location, property type and budget. Send only permitted retrieved content to Gemini and tie generated suggestions back to listings.
- Evaluate freshness, grounded answers, privacy, restrictive queries, relevance, latency and cost before enabling the interface. Keep filtered catalog search available when Gemini is unavailable.
