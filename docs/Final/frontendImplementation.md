# propertyConnect frontend implementation

propertyConnect is the rental marketplace and management workspace by Kamate Group Ltd in Entebbe, Uganda. This milestone wires the React frontend to the existing Django REST API and provides explicitly labeled browser records for features awaiting backend endpoints.

## Public screens and navigation

| Route | Screen and actions |
| --- | --- |
| / | Home shows Demo User Accounts beside the hero and a pictured demo catalog with UGX rents. It also lists live available rentals when the API returns records. Location, property type and maximum-rent search open the catalog. |
| /properties | The public catalog reads available listings and follows Django REST Framework pagination. It supports search, location, property-type and maximum-rent filters, clear filters, and results pagination. The public query intentionally reads public inventory so owner and broker tokens do not narrow the marketplace to their assignments. |
| /properties/:id | Listing details show a selectable photo gallery, monthly UGX rent, status, amenities when supplied, and phone or email contact links. Signed-in users can save or unsave the property, send a message or request a viewing with a preferred Uganda-local date and time. The detail call prefers the token and retries the public view for a manager when a listing is outside their management scope. Only available listings accept new inquiries. |
| /agents | Searchable broker directory by name, username or zone. Public visitors see a clearly labeled sample directory and a link to call Kamate Group. Demo sessions see approved local demo brokers and their test contact information. |
| /about and /how-it-works | Company and marketplace information, contact links and a short renter guide with a direct path to the catalog. |
| /login and /register | Login accepts a username and password or a one-click demo role. The former registration route explains that only the Super Admin creates accounts and links to the account access contact. Successful login opens the dashboard or resumes the requested protected page. |
| Other paths | A page-not-found screen provides a path back to Home. |

The top navigation includes Home, Browse Properties, Agents, About and a login or role-labeled dashboard link. The mobile menu collapses on navigation. The shared footer includes the propertyConnect blurb, browse and help links, hostel/room/apartment shortcuts, Entebbe contact details and Kamate Group copyright. The hero, listing cards and galleries use the supplied rental JPEGs from Frontend/src/assets. The photos illustrate sample rentals in Entebbe, Kampala, Nkumba, Kisaasi and Ntinda. Vite bundles the images for Nginx, and cards have a bundled fallback for missing images.

## Identity, role navigation and testing

| Role | Temporary test identity | Workspace permissions and actions |
| --- | --- | --- |
| Super User | admin3 | All management routes, visible inventory, broker onboarding and approval, payment recording, reports, requests and System Settings. |
| Agent | broker | Assigned listings, owner selection or confirmed owner reference, photo management, client requests, commission information, payments and reports. |
| Landlord | landlord | Owned listings, ownership registration, client requests, rent records, reports and account preferences. |
| Tenant | tenant | Available rentals, saved listings, inquiries and viewings, profile and notification settings. |

- The Homepage and Login testing cards start tokenless sessions with distinct roles and scoped records. The username/password form tries the Django login first for admin3. The requested temporary credentials can enter the local Super User workspace when the server rejects them, returns an HTTP 500-series response or is unavailable and testing is enabled. Provisioned demo accounts authenticate locally with their generated password on the same browser, even while Django is unavailable. Local credentials are checked without sending them to Django.
- Testing cards, fallback data and local account creation are enabled by default in Vite development and the workstation Docker Compose build. A standalone Vite production or Dockerfile build disables them by default. Set VITE_ENABLE_DEMO to false for production Compose builds. The authenticated admin3 UI role override applies only when testing is enabled. Outside that mode a live Super User requires the server to identify the account as privileged.
- Session state drives the public navbar and persistent management sidebar. Protected routes require a session and restrict management routes by role. Server-side authorization remains authoritative for real operations. Profile choices or modifiable browser storage cannot grant Django permissions.
- Logout attempts server token revocation before clearing the token and identity. A server failure produces a local sign-out message that identifies the unconfirmed revocation. Authenticated unauthorized responses clear the matching session and return protected views to login. The old browser signup record is removed on startup. The public registration form has been removed. Generated passwords are shown in the creation dialog with reveal and copy controls. The browser store retains a salted verifier rather than the password.

## Management routes and widgets

| Route | Workflow |
| --- | --- |
| /dashboard | Shows role and workspace, data refresh time, quick actions, role-specific KPIs and recent requests. Managers see property breakdown, the six-month UGX trend, and recent payments. Active tenant, commission, agent or aggregate revenue numbers without APIs are labeled sample or browser data. Property counts, occupancy and request counts use visible records from the API for live sessions. |
| /my-properties | Managers see scoped DRF pages with previous and next controls, edit links and a delete confirmation. The UI removes a property only after a successful API response or demo update. |
| /list-property and /properties/:id/edit | Managers create or update listings, choose property types, supply an owner where required and preserve phone formatting. Photo uploads run after the listing saves. Failed photos retain per-file feedback, can be retried or removed independently, and retrying does not recreate the listing within that form session. Existing photos can be removed. |
| /dashboard/users | The Super Admin creates browser-local Super User, Agent, Landlord and Tenant accounts. The modal generates a temporary password, offers reveal and copy, and adds the account to the visible list. Agent provisioning also adds an approved broker record and landlord provisioning creates a separate ownership record. The dashboard, Agents panel and System Settings link to this route. |
| /dashboard/agents | Super User can open Add New Agent by button or dashboard deep link. The form captures name, username, phone, email and zone. Demo mode creates an approved local broker plus a generated local test login, displays the temporary password once and activates the directory entry immediately. In live mode, the form saves a labeled local draft pending server provisioning. Approval and suspension update browser state. |
| /dashboard/payments | Managers record a positive UGX payment against a visible listing in a modal. The record includes tenant, date and optional reference. Month filtering and CSV export operate on the visible browser records. Agent commission settlement is pending. |
| /dashboard/reports | Managers see occupancy, property types, payments and request metrics. The six-month bar chart exposes month values on hover or keyboard focus. The Super User report includes labeled illustrative property totals and revenue history alongside computed workspace summaries. |
| /dashboard/requests | Viewing and inquiry activity shows date, type, property or tenant, message, status and available actions. View Details opens the message and links to the property. Demo managers can approve and resolve sample requests. Live managers mark inquiries in progress or resolved using the status values supported by Django. Viewing requests are stored as inquiry text and remain requests. |
| /favorites | Signed-in users see, open and remove saved properties. Signed-in demo users have a per-identity local shortlist. |
| /profile and /dashboard/settings | The profile shows server identity and edits phone and location. Settings summarizes role permissions and saves browser-only notification preferences. A live landlord can create the ownership record required before adding listings. |

## API and storage contracts

| Contract | Frontend behavior |
| --- | --- |
| /api/accounts/login/ | Public credential POST for live accounts. The frontend no longer calls the public registration API. The current Django signup endpoint still exists and requires a backend policy change. |
| /api/accounts/logout/ and /api/accounts/profile/ | Authenticated POST for logout, GET and PATCH for phone and location. |
| /api/accounts/favorites/ | Authenticated GET, POST and DELETE using the property reference expected by Django. |
| /api/properties/, /api/property-types/ and /api/property-owners/ | Reads DRF results and page links. Management sends authenticated listing creation, updates and deletes. Owner settings can create a linked ownership record. The current API supplies no owner directory to an agent, so agents with an empty result can enter a confirmed owner reference. |
| /api/property-images/ | Multipart image creation and authenticated individual image deletion. Image URLs and paginated absolute links are normalized through the configured API origin where applicable. |
| /api/inquiries/ | Authenticated listing, creation and status updates. A viewing preference is included in the inquiry message until a booking model is available. |
| Pending server modules | Payments, notification preferences and broker management drafts are browser records. Broker credentials, demo properties, inquiries, payments and saved properties are isolated from live sessions. Live errors remain visible and do not silently switch an account into demo mode. |

The centralized client defaults to the browser origin under /api/. Vite proxies /api/ and /media/ to its configured development target. VITE_API_BASE_URL can specify a different API origin, and the frontend Dockerfile exposes an explicit testing build option. Management supports deep links on servers with SPA fallback, including the repository's Nginx configuration.

The directory, payment, commission, aggregate and booking limitations are tracked in [backend tasks](backend-tasks.md). Deployment gates and the later search phase are tracked in [next steps](nextSteps.md).

## Catalog behavior during API failure

- The Homepage displays demo rows immediately and loads live listings independently. An empty response, HTTP 500 or connection failure leaves the bundled samples available.
- The catalog defaults to available live listings when present and falls back to sample listings if the API is empty or unavailable. Explicit live and demo catalog links keep the two inventories distinct. Sample preview links retain the source through navigation, so sample IDs cannot be submitted to live favorites or inquiry endpoints.

## Verification

- ESLint, the Vite production build and the full Docker Compose build and startup passed. A Chromium smoke test through Nginx on port 8021 verified bundled photos, catalog fallback under HTTP 500 and connection failure, all four one-click roles and all four locally provisioned roles using generated passwords. It also checked that live listings and demo listings keep distinct links.
- The earlier frontend wiring smoke test used Vite and an isolated copy of the actual Django API on temporary SQLite. It exercised all four testing roles, local broker provisioning and sign-in, payment recording, guarded navigation, live registration and sign-in, server token revocation, favorites, profile updates, inquiries, and listing creation with a photo, editing and deletion.
- The public deployment, PostgreSQL and pending server modules remain separate acceptance work. The repository Backend directory was left untouched.

### Local testing with Docker

Compose defaults to enabling demo accounts and sample inventory, and binds Nginx to loopback port 8021. The Homepage and Login are available immediately after rebuilding and starting Compose. Production must explicitly disable VITE_ENABLE_DEMO and configure the listener for its ingress. REST calls use relative API paths and uploaded media is routed through Nginx.
