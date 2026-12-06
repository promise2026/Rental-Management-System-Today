# Backend work for propertyConnect

The frontend uses the current token, account, catalog, image and inquiry APIs. The following tasks close the gaps between those contracts and the management workspace.

## Identity and permissions

- Seed admin3 as Django staff and superuser only in a designated test environment. Use the agreed temporary test credential there and establish a separate production administrator with a managed credential.
- Return explicit staff and superuser fields or a server-owned effective role and capabilities from login and profile responses. Keep the profile role for agents, owners and seekers distinct from application-wide privilege. Check permissions on every write and object read.
- Restrict or disable the existing public registration endpoint to match the Super Admin-only UI. Create a privileged account provisioning endpoint for Super Users, Agents, Landlords and Tenants. Validate effective roles server-side, generate a temporary password securely, return it once, require rotation or expiry, and avoid logging credentials. Create identity and linked role records atomically.
- Apply the configured password validators and define email verification, password reset, account lifecycle and token expiry or rotation. Keep token revocation behavior explicit.
- Define broker and landlord approval as backend state. Enforce suspension and scoped object permissions for listings, photos, requests, payments, reports and management operations. Validate both current and destination objects when changing a related property.

## Property catalog, ownership and favorites

- Provide a role-safe owner lookup and an explicit broker-to-owner assignment contract. Permit selection of authorized owner records without exposing a global contact directory. Allow staff to establish and manage links from the administration workflow.
- Replace free-text listing agent assignment with a stable account or broker relationship. Define approval and publication transitions and who may change each status. Scope public and authenticated browsing consistently while keeping assigned and owned inventory accessible to managers.
- Support amenity fields and align public landlord contact exposure with the approved business model. Enforce catalog visibility when adding favorites or returning current listing metadata.
- Add server-side maximum-rent and flexible category queries for efficient filtered pagination. Keep paginated links and generated media URLs correct behind the HTTPS proxy.
- Enforce image type, dimensions, size and media authorization. Define repeat-safe image upload and property creation identifiers or a transactional upload workflow. Handle removal and cleanup, including failed or abandoned uploads.

## Broker directory and account provisioning

- Activate and migrate the agent domain or replace the legacy records with the canonical broker model. Support name, username, email, formatted phone, assigned zone, status and timestamps.
- Provide a public directory of approved brokers with consented contact fields. Add staff-only create, list, edit, approve and suspend operations and agent access to their own assigned work.
- Provision a broker profile and linked login atomically. Ensure unique identity, a safe one-time password setup or invitation, authorization for approval, and an audit trail. Return an explicit provisioning result so the frontend confirms success only after the server commits both records. React must stop using browser drafts as the active broker list once this contract is available.

## Persistence for properties, payments, agents and inquiries

- Keep live properties, images and inquiries in the server-backed workflows. Move browser-only broker, booking, maintenance and payment records to the canonical production models, with PostgreSQL persistence, role-scoped APIs and audit history. Never import fixture accounts or demo transactions into production.

## Requests, tenants and payments

- Add dedicated booking and maintenance records or explicitly typed inquiries with preferred times, confirmed times, assigned property, participant, source and status history. Allow role-scoped list and detail views. Validate approval, resolution, rejection and rescheduling transitions and provide reply content and notification delivery.
- Provide tenant and lease identity, occupancy dates and property relationships as required for payment and occupancy reports. Keep contact and tenancy data limited to authorized users.
- Add a scoped payment API with recorded date, currency in UGX, positive amounts, transaction reference, listing or lease, tenant and actor. Define uniqueness, audit history, reconciliation, filtering and export. Specify whether the app records rent, integrates a provider, or does both.
- Define agent commissions, accrual dates, transaction relationships and settlement state before integrating commission cards and payment reporting.

## Dashboard, reporting and preferences

- Expose scoped counts for listings, active tenants, active agents, occupancy and pending requests. Define denominator rules, date ranges, publication status, and comparison periods.
- Expose property-type and occupancy breakdowns, monthly UGX revenue for six months, recent payments and recent request activity. Paginate detailed feeds and document timezone and date boundaries. Apply role scope before aggregation.
- Store per-account notification preferences and implement the agreed email or in-app notification channels.
- Add API and end-to-end acceptance coverage for each role, cross-account access, publish and suspend flows, broker provisioning, duplicate requests, incomplete uploads, payment integrity, report reconciliation and session invalidation.
