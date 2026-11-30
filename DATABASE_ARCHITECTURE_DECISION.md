# COSAi Database Architecture Decision

- **Review date:** 2026-11-30
- **Decision status:** **RECOMMENDED — not yet approved for implementation**
- **Scope:** Read-only application, repository, migration, Vercel variable-name/scope, and available integration review. Companion findings: [`DATABASE_SECURITY_REVIEW.md`](./DATABASE_SECURITY_REVIEW.md).
- **Change control:** No database, role, migration, integration, environment, application-code, or production-deployment changes were made. No secret values were read into this report.

## 1. Existing architecture findings

### Application and authentication

- **VERIFIED — runtime database path.** COSAi is a TanStack Start app. `src/lib/db.server.ts` reads `DATABASE_URL`, creates `@neondatabase/serverless` via `neon()`, and passes that client to `drizzle-orm/neon-http`. Its application schema is `src/lib/db.schema.ts`, not the blank generated `drizzle/schema.ts`.
- **VERIFIED — Clerk is the public account identity provider.** The public sign-in/sign-up routes use Clerk hooks; `src/start.ts` installs Clerk server middleware when its keys are available; `src/lib/owner.server.ts` obtains a Clerk `userId` and verifies the owner email through Clerk. Clerk IDs are not UUIDs and should be treated as opaque text identifiers.
- **VERIFIED — Supabase auth scaffolding is not the active sign-in flow.** A global `attachSupabaseAuth` function middleware forwards a Supabase session token when one exists, and `requireSupabaseAuth` can validate a Supabase token. No application sign-up/sign-in use of Supabase Auth or caller of `requireSupabaseAuth` was found. This middleware/helper should be accounted for in any future Supabase removal, but it does not replace Clerk authentication.
- **VERIFIED — active admin prototype is not a live data console.** `/admin` renders `AdminCommandCentre`, which uses a separate password/session gate and simulated data persisted in that browser. Its UI states that it does not read or write customer, waitlist, contact, payment, AI, or provider systems. A legacy `CommandCentreShell` and Clerk-protected Neon owner data server functions remain in source, but the active route does not render that shell. Do not treat those dormant functions as the active admin experience.

### Neon and contact messages

- **VERIFIED — active contact flow.** `/contact` validates the submission and calls `sendContactMessage`; `src/lib/waitlist.server.ts` inserts `name`, `email`, and `message` into Neon `public.contact_messages` through Drizzle. It then sends a best-effort email alert through FormSubmit. The database insert is the persisted record; the notification is not a second data store.
- **VERIFIED — legacy Neon waitlist paths.** The old owner functions count/page through both `public.waitlist_signups` and `public.contact_messages`, and CSV import can insert into both. Those functions are present in the unmounted legacy shell, not in the current simulated `/admin` route.
- **VERIFIED in the Task 3 live snapshot — current Neon privilege/RLS state.** The previous read-only review found `current_user = neondb_owner`, broad owner privileges including `BYPASSRLS`, application-table ownership by that role, and RLS disabled/no policies on both inspected Neon application tables. Its aggregate preflight saw zero Neon `waitlist_signups` rows at that time. A fresh schema snapshot request in this review failed; these are therefore attributed to the prior live snapshot, not claimed as a new live query.

### Supabase, waitlist, and contact paths

- **VERIFIED — public waitlist submission.** The home-page form calls the validated `joinWaitlist` server function. `joinWaitlistInSupabase` uses one of two paths:
  1. If `EXTERNAL_SUPABASE_URL` and `EXTERNAL_SUPABASE_SERVICE_ROLE_KEY` are present, it looks up and inserts into the external Supabase `waitlist` table (`email`, `full_name`) using a server-only service-role client.
  2. Otherwise, it calls the configured app Supabase `join_waitlist` RPC against `SUPABASE_URL` with the publishable key.
  Successful new signups trigger a best-effort FormSubmit alert. The alert is not the waitlist record.
- **VERIFIED — count path differs by configuration.** With the external variables, the server pages through every email in the external table and normalizes them in memory to compute a count. Without them, the server uses `supabaseAdmin` to count rows in app Supabase `public.waitlist_signups`. The public UI reads only a numeric count and degrades to a null/error state when the request fails.
- **VERIFIED — deployed environment configuration does not select the documented external source.** A read-only Vercel environment-name/scope inventory (names and scopes only) found neither `EXTERNAL_SUPABASE_URL` nor `EXTERNAL_SUPABASE_SERVICE_ROLE_KEY` in any environment. Thus the external-owner branch is not enabled by the currently listed Production/Preview/Development configuration; code takes the fallback branch. This conflicts with `AGENTS.md`, which says the owner's external Supabase project is the registration source of truth.
- **VERIFIED — Production waitlist-count configuration gap.** `SUPABASE_SERVICE_ROLE_KEY` is listed for Development and Preview, but not Production. The fallback count implementation explicitly requires that exact variable; it does not read `SUPABASE_SECRET_KEY` as a substitute. With the current Production variable inventory, the count server function will fail configuration and the public count UI will be in its error/null state. The production route was not called during this review, so the user-visible response was **NOT TESTED**.
- **VERIFIED — Supabase Auth is not the public account auth.** Production/Preview Supabase variables exist, and the generated Supabase client/types plus the global token-attachment middleware remain. However, the public account forms use Clerk, and no Supabase sign-in/sign-up call was found. `GetOrRequestIntegration(fetchAll)` lists Neon and Clerk as connected but not Supabase; Supabase environment variables being present is not evidence that a live Supabase schema or policy audit is available.
- **VERIFIED — possible Supabase contact schema is not an active contact store.** The sole checked-in SQL migration defines Supabase-style `public.contact_messages` and `submit_contact_message()`, and generated Supabase types list them. The active contact form instead writes to Neon. Whether those Supabase objects exist in any deployed Supabase project is **BLOCKED** on authorized live inspection.

### Environment dependencies and migrations

- **VERIFIED — variable names/scopes only.** The inspected code reads `DATABASE_URL` for Neon; `LOVABLE_DB_MIGRATION_URL` for Drizzle Kit; `SUPABASE_URL`/`SUPABASE_PUBLISHABLE_KEY` for the fallback; `SUPABASE_SERVICE_ROLE_KEY` for its fallback count; the two `EXTERNAL_SUPABASE_*` names for the intended external waitlist; Clerk keys for account auth; and `COSAI_ADMIN_PASSWORD`/`COSAI_ADMIN_SESSION_SECRET` for the separate prototype gate. Vercel also lists Postgres aliases such as `DATABASE_URL_UNPOOLED` and `POSTGRES_URL`, but this runtime reads only `DATABASE_URL`. The external Supabase variables and `LOVABLE_DB_MIGRATION_URL` are absent from all Vercel environments; `SUPABASE_SERVICE_ROLE_KEY` is absent from Production. No secret values were captured.
- **VERIFIED — migration state is ambiguous.** There is one checked-in `drizzle/migrations/0000_waitlist_and_contact.sql` and one journal entry, but no `supabase/migrations` files and no migration script in `package.json`. `drizzle.config.ts` points to the intentionally blank generated `drizzle/schema.ts` and `LOVABLE_DB_MIGRATION_URL`, which is absent from the inspected Vercel environments. The migration defines Supabase roles/functions (`anon`, `authenticated`, `service_role`), whereas the app runtime uses Neon. It omits `waitlist_signups.full_name`, which the active Drizzle schema models. The prior live Neon snapshot also differed from the migration in constraints, indexes, functions, and RLS state.
- **VERIFIED — migration governance constraint.** `AGENTS.md` assigns database changes to Lovable and prohibits editing `drizzle/` or `supabase/migrations/` directly. Migration ownership/runner must be resolved before implementation; this report does not authorize editing or executing the current migration.

## 2. Database options comparison

Costs below are qualitative only. **NOT TESTED:** billing plans, current spend, storage volume, or query volume were not inspected; no dollar estimate is justified.

| Criterion | A. Neon primary; remove Supabase waitlist | B. Supabase primary; remove Neon overlap | C. Deliberately separated stores |
|---|---|---|---|
| **Security** | One DB boundary and current Drizzle path, but the confirmed Neon owner role/RLS state must be remediated. Neon RLS can consume verified JWT identity through its supported JWT/Data API path; the current direct driver does not yet attach Clerk claims. | Supabase offers RLS and a documented Clerk third-party-auth integration. Current service-role usage bypasses RLS, the Supabase integration is not connected here, and live grants/policies are unknown. | Two security surfaces and credentials; acceptable only with non-overlapping data ownership, least privilege in both, and no browser exposure of service-role keys. Current split is not yet clean and has a Production count gap. |
| **Operational complexity** | Lowest steady-state: one application database, backup/schema/role process, and fewer connection settings. Cutover still needs an inventory of all Supabase waitlist records. | Lowest steady-state if all Neon data is moved; highest app rewrite because existing Drizzle/Neon paths change. | Highest ongoing burden: two Postgres services, two permission/migration/backup processes, and an explicit service boundary. |
| **Infrastructure cost** | Likely lower long-term if Supabase can be retired, but migration and service retirement are not free. | Likely lower long-term if Neon can be retired; no current billing data supports a numeric comparison. | Likely highest ongoing provider/operations cost, though both are already provisioned in the current app setup. Actual marginal cost is unknown. |
| **Clerk compatibility** | Neon documents RLS using authenticated JWT claims; must choose and test the JWT-to-Postgres path with the current TanStack Start and `@neondatabase/serverless` setup. | Supabase documents Clerk as third-party JWT auth with a role claim and RLS policies. That setup is not present/verified here; the existing Supabase middleware currently expects Supabase-issued session tokens. | Clerk remains the account provider. Use Clerk-backed Neon RLS for future private product data; waitlist is public data and needs no user session for submission. Owner reads need a separately verified server/database authorization path. |
| **Developer experience** | Best fit for existing `db.server.ts`, Drizzle schema, and Neon contact path. One provider is easier to reason about once the waitlist is moved. | Requires porting Neon Drizzle reads/writes/migrations and updating the existing type/access pattern. | Fits the existing runtime split but preserves two clients, duplicated schema concepts, and cross-store admin/count coordination unless the boundary is enforced. |
| **Scalability** | Postgres can scale the current modest application domain; no observed workload requires splitting. | Similar Postgres scaling capability; no current evidence justifies moving. | Independent scaling is possible, but current volumes do not justify the extra boundary; count currently scans all external waitlist emails. |
| **Migration effort and data risk** | Moderate and blocked on knowing which Supabase instance/table contains the production registrations. Must reconcile internal Supabase, external Supabase, and Neon candidates without deletion. | High: move Neon contact/admin data, adapt the app, and establish Supabase migration authority; Supabase waitlist records still require target reconciliation. | Lowest immediate data movement. Still requires one canonical Supabase project/table, migrating any Neon-only waitlist imports if they exist, and routing legacy admin operations to the canonical source. |
| **Vendor dependency** | Neon for app data; Clerk remains a separate identity provider. | Supabase for application data and Clerk for identity. | Highest: Neon, Supabase, and Clerk all remain; FormSubmit is also a notification dependency. |
| **Long-term maintainability** | Strongest if the owner approves a full waitlist transfer and one-store operation. Not safe to assume that approval or data inventory today. | Strong if the team intentionally standardizes all SQL access on Supabase, but least aligned with current app implementation. | Maintainable only with a written boundary: Supabase owns exactly one waitlist dataset; Neon owns contact messages and all core/future product data. No mirrored waitlist writes or competing admin imports. |

## 3. Recommended architecture

**RECOMMENDED — Option C, formal separation, as the lowest-risk decision for the current state.** This is a target architecture, not a statement that the current code is already compliant.

- **Supabase:** the target system of record is the owner's external Supabase project and its `public.waitlist` table, as explicitly stated in `AGENTS.md`. However, Vercel currently lacks both `EXTERNAL_SUPABASE_*` variables, so Production invokes the app-managed Supabase fallback RPC; the checked-in RPC definition writes to `public.waitlist_signups`, but the live function/table and successful writes were not verified. Inventory and reconcile both datasets before cutover; until then, distinguish the configured Production path from the intended canonical target. Production must use exactly one explicit target; no silent fallback between databases.
- **Neon + Drizzle:** contact messages and all future COSAi product data (projects, private scripts/assets metadata, generations, and team-owned resources). Do not create those future product tables in this decision task.
- **Clerk:** public user authentication and stable user identity. It is not a database and does not replace Postgres row authorization.
- **No overlap:** Neon `waitlist_signups` becomes legacy/import-only during reconciliation, then read-only/archived until its records are reconciled and retention is approved. The old Neon admin functions must not remain a second write/list source. The possible Supabase `contact_messages` migration objects are not active app storage; their live presence/data must be checked before any retirement.

**Why C over A now:** Neon is the better existing home for Drizzle-backed product/contact data, but `AGENTS.md` explicitly designates the owner's Supabase project as registration authority. The current Vercel configuration contradicts that intent, and live Supabase data/policies are unavailable for a safe transfer decision. A one-store Neon destination may be a reasonable later simplification, but migrating waitlist records without inspecting the actual Supabase source would be the wrong irreversible assumption. **Why not B:** Supabase is currently limited to waitlist code paths and generic auth scaffolding; moving contact/product data and migration ownership there is a much larger rewrite without an application requirement.

**Operational trade-off:** C costs more to operate than a clean one-database end state. Accept that cost only while the existing waitlist authority is preserved; revisit Option A after the owner explicitly approves a complete, measured data transfer. Do not dual-write while deciding.

## 4. Clerk identity and future database access model

**PROPOSED — design only; no product tables created.**

- Use the verified Clerk session subject (`sub` / Clerk `userId`) as the stable external identity. Store it as `text`; do not cast it to UUID, use email as a key, or trust a client-supplied `user_id`. If multiple Clerk instances/issuers are ever introduced, store the issuer together with the subject (unique on issuer + subject); otherwise keep the single-instance mapping explicit.
- A future internal `users` row may have a local UUID primary key and a unique `clerk_user_id text` mapping. Profile/display fields are mutable attributes, not authorization keys. Account deletion and identity-linking behavior must be specified before creating it.
- User-owned projects, scripts, private assets, and generated content must include an immutable owner key and, when team-owned, an organization/tenant key. Queries and mutations must scope to the verified user or a database-verified membership. Child rows must also prove access to their parent; an authorized project must not indirectly expose another tenant's asset.
- Model teams with organization identifiers and a membership table containing user, organization, and server-controlled role. Never let a user add themself to a membership/role table. Validate membership and role for each operation; signed Clerk organization claims can be an input, but the database membership/policy must be authoritative for sensitive actions.
- **Application layer:** verify the Clerk session on every server function/action; derive identity on the server; validate inputs; check owner/team membership and action-level permissions before querying; use parameterized Drizzle operations; scope every row read/write. Never use editable Clerk public metadata or email as an admin authorization source.
- **Database layer:** runtime must not own tables or have `BYPASSRLS`; enable RLS and grant only required SQL operations. Policies must bind `user_id` to a database-visible, cryptographically verified Clerk subject and check organization membership for tenant resources. Admin-only reads/writes require an explicit server-controlled admin principal/role and a separate RLS policy, with auditable actor/action/resource metadata.
- **Identity bridge is a prerequisite, not assumed.** Neon documents JWT validation and `auth.user_id()` for its Data API. The inspected app instead uses a direct Neon HTTP Drizzle client and passes no user JWT or transaction-local claims. Before user tables exist, prove the selected Clerk JWT path works with this exact runtime. If a server verifies Clerk and injects claims into a transaction-local Postgres setting, those claims are trusted because of the server; the database cannot independently know that a caller with the same runtime credential did not forge the setting. Treat that as defense against unscoped-query mistakes, not protection from a compromised app credential. Prefer a database/API boundary that validates Clerk-signed JWTs when independent database verification is required.
- Private files should use scoped object-storage authorization and short-lived URLs; storing an asset row does not itself secure its bytes. Generated content and provider credentials require separate privacy, retention, deletion, and audit policies.

## 5. Neon least-privilege and RLS remediation plan

**PROPOSED — no DDL executed.**

### Role separation

1. Keep `neondb_owner` and any provider/admin credential out of request-serving code. The Task 3 live review found it has `BYPASSRLS` and broad role/database privileges; changing a policy or using `FORCE ROW LEVEL SECURITY` does not constrain a role with `BYPASSRLS`.
2. Create a custom SQL-managed `cosai_runtime` login with `NOBYPASSRLS`, `NOSUPERUSER`, `NOCREATEDB`, `NOCREATEROLE`, and `NOREPLICATION`; do not grant it membership in `neon_superuser`, ownership, or migration-role membership. Neon documents that Console/API-created roles (and default CLI role creation) inherit `neon_superuser`; a custom restricted role must be created through SQL or the CLI's explicit restricted-access mode. Rotate the runtime connection only after a tested staged cutover.
3. Separate migrations from runtime. Prefer a `NOLOGIN` schema/object owner role plus a separately stored migration login that can assume only that owner role. If provider governance requires an existing owner identity for DDL, keep that credential confined to the approved migration runner and out of Vercel request runtime. Resolve the current Lovable migration ownership rule before changing ownership or adding a runner.
4. Grant `CONNECT` to the intended database, `USAGE` on only needed schemas, and specific table/function privileges. Current Neon code paths need reads and inserts on contact and legacy waitlist tables; they do not need `UPDATE`, `DELETE`, `TRUNCATE`, `CREATE`, `GRANT`, role administration, or table ownership. After the waitlist boundary is corrected, revoke the Neon waitlist grants. Grant function execution only on approved routines; grant sequence `USAGE` only if a future serial/sequence default requires it. Review default privileges under the actual migration owner so new tables are not accidentally over-granted.

### RLS policies and public flows

- Enable RLS on all future user/team-owned tables and on private contact records. Write command-specific policies with both `USING` and `WITH CHECK` for reads, inserts, updates, and deletes. A row's owner/tenant key must be immutable to users; child writes must validate authorized parent membership.
- Keep public waitlist submission and public contact submission narrow: visitors may submit validated data but may never enumerate addresses or read contact messages. Prefer a narrowly granted insert path or a validated `SECURITY DEFINER` submission function; revoke default `PUBLIC` execution and grant only the intended role. A public aggregate count should return only a number, not rows/emails. Rate-limit public endpoints separately; RLS does not prevent abuse/volume attacks.
- Admin list/import functions must pass the current server-side Clerk owner check and have a database policy/role path that does not turn a public form endpoint into a read-capable credential. The active simulated `/admin` should remain isolated; do not reconnect it to real records as part of this task.
- For any `SECURITY DEFINER` function, pin `search_path` to the empty path and fully qualify relations/functions; the checked-in SQL uses `SET search_path = public`, so it is a review item, not proof of deployed state. Do not rely on `service_role` for ordinary public or user-scoped access: it bypasses RLS.

### FORCE ROW LEVEL SECURITY and verification

- **RECOMMENDED, conditionally:** use `FORCE ROW LEVEL SECURITY` on user-owned/private tables whose owner could otherwise run ordinary queries around policies, once ownership is held by a separate migration role and tests cover migrations, triggers, and maintenance. It is an additional guard, not a substitute for a non-owner runtime role.
- `FORCE` does **not** constrain a superuser or `BYPASSRLS` role, and a table owner can still alter policy settings. It may also affect owner-run maintenance or security-definer routines. Do not claim it fixes the currently observed `neondb_owner` bypass.
- Prove the runtime role has `rolsuper = false`, `rolbypassrls = false`, is not a member of an elevated role, is not an object owner, cannot `SET ROLE` to migration/admin identities, and has only approved object privileges. Execute integration tests with two different valid Clerk subjects: each sees/mutates only its own rows, cross-tenant parent references fail, anonymous readers see no PII, and public inserts succeed only through the narrow path. A `row_security = off` setting must error rather than expose policy-filtered rows; it is not a bypass.

## 6. Waitlist source-of-truth decision and record preservation

**RECOMMENDED — the owner's external Supabase `public.waitlist` is the target system of record, following the explicit repository rule.** Because the external variables are absent, the configured Production path invokes the app-managed Supabase fallback RPC; the checked-in definition targets `public.waitlist_signups`, but the live function/table and successful writes were not verified. Treat that table as a candidate dataset to reconcile before routing changes. The previous Neon snapshot had zero rows, but that is not a current preflight and says nothing about either Supabase table. No live Supabase rows or policies were inspected.

1. Before moving or deleting anything, obtain an authorized read-only schema/data inventory for the intended Supabase project and identify whether both the external `waitlist` and app `waitlist_signups` exist. Also run fresh aggregate-only Neon preflight for `waitlist_signups`. Do not select raw email values into logs/chat.
2. Reconcile the production configuration with the approved target. Do not silently fall back to another Supabase project in Production. The current Production count path requires a missing `SUPABASE_SERVICE_ROLE_KEY`; prefer a reviewed aggregate-only RPC (if the live function is verified) or another least-privilege count path rather than adding a broad key solely to count.
3. Route all future public writes, count responses, and any real admin list/import to the single approved Supabase registration store. No dual-write. Count from a single aggregate query/RPC; do not page every email just to compute a public count.
4. Preserve records: take a provider-supported recovery point; capture counts and normalized duplicate/collision aggregates; define canonical email normalization; stage an idempotent, additive backfill for any Neon/internal-Supabase-only rows into the chosen target; retain original source IDs/timestamps/name/source fields where compatible; report duplicates for manual merge rather than deleting/overwriting. Compare row counts and a privacy-safe keyed digest before/after. Keep source copies read-only through an owner-approved retention window. No production data transfer or deletion is approved by this report.
5. Keep `contact_messages` in Neon. Do not move or drop a possible Supabase `contact_messages` table/function until its live schema and row counts have been read through an authorized path; it is not used by the current contact form.

## 7. Phased implementation roadmap

All phases are **PROPOSED** and approval-gated. Any production DDL, credential rotation, environment update, data copy, or cutover requires separate explicit owner approval. No phase authorizes destructive SQL.

### Phase 1 — Database architecture approval

- **Required changes:** Approve Option C or document a deliberate override; affirm the owner's external Supabase `public.waitlist` as the target (or record an explicit, evidence-based override); identify the concrete project and reconcile its records against the current app-managed fallback; confirm Neon remains the contact/core-data database; assign schema/migration authority; approve the Clerk-to-Neon RLS identity path.
- **Dependencies:** Owner/data steward decision; authorized read-only Supabase access; confirmation of Vercel environment scopes (variable names were reviewed, values were not).
- **Risks:** Choosing the wrong Supabase destination can orphan signups or keep the wrong source of truth.
- **Rollback:** No data or schema change; revise the decision record.
- **Tests:** None beyond read-only inventory and architecture review.
- **Manual approval:** Required for responsibility changes, database ownership, any new integration, and any environment-variable change.

### Phase 2 — Least-privileged database roles

- **Required changes:** Design and stage SQL-created Neon runtime/migration identities; remove `neondb_owner` from request runtime; specify Supabase public submission/admin access without relying on `service_role` for routine count/write operations; stage credential rotation in non-production.
- **Dependencies:** Approved Phase 1; confirmed database provider/migration control plane; supported credential storage for each Vercel environment.
- **Risks:** Wrong role grants or credential cutover can cause 5xx failures; owner roles created through the wrong Neon interface may still inherit `neon_superuser`.
- **Rollback:** Keep a tested rollback connection during a canary, but do not leave the broad owner credential as the normal runtime identity. Roll back application routing/secret version only with security-owner approval.
- **Tests:** Catalog assertions for role attributes/membership/ownership; positive/negative privilege tests; runtime can connect and perform only required operations; migration runner can apply a harmless staging change but cannot be called by app routes.
- **Manual approval:** Required before creating roles, transferring ownership, rotating credentials, or changing Vercel variables.

### Phase 3 — RLS and permission remediation

- **Required changes:** Enable RLS on approved private tables; add user/tenant/admin policies with command-specific checks; separate public insert/count routines from private list/read operations; harden `SECURITY DEFINER` search paths; consider `FORCE` only under the conditions in Section 5.
- **Dependencies:** Phase 2 role separation; tested Clerk JWT/claims bridge; approved schemas and public/admin behavior.
- **Risks:** Missing policies default-deny and can break the app; overly broad permissive policies OR together; a broad definer function or `BYPASSRLS` role can defeat the intended model.
- **Rollback:** Prefer application rollback or additive policy correction; do not disable RLS to restore functionality. Use a reviewed point-in-time recovery only for confirmed data damage.
- **Tests:** Two-user and two-organization isolation; admin-only reads; anonymous insert/no-read; denial of forged owner/tenant IDs; proof runtime cannot bypass RLS; public flows still work.
- **Manual approval:** Required before any production `ALTER TABLE`, policy/function/grant changes, or enabling `FORCE`.

### Phase 4 — Schema reconciliation

- **Required changes:** Establish one authoritative schema definition and supported migration runner; resolve blank `drizzle/schema.ts`, app schema `src/lib/db.schema.ts`, Supabase generated types, migration URL, and Lovable database ownership. Write reviewed, additive migrations only after a live diff. Preserve `full_name`; reconcile unique email normalization and checks without dropping rows.
- **Dependencies:** Phases 1–3; live catalog inspection; an approved recovery point; contact/waitlist constraint preflight.
- **Risks:** Replaying a mismatched baseline can fail, create wrong tables/functions, or silently establish a second data store; normalization collisions can make uniqueness migration fail.
- **Rollback:** Do not rewrite or replay baseline history. Prefer forward fixes; if a migration is unsafe, stop before applying. Restore from the approved recovery point only under a separate incident decision.
- **Tests:** Schema diff; migration on an isolated Neon/Supabase branch or disposable staging project; non-sensitive counts for null/length/duplicate cases; idempotency and rollback/forward-fix rehearsal.
- **Manual approval:** Required for migration authority, applying any DDL, and any data remediation.

### Phase 5 — Waitlist consolidation or formal separation

- **Required changes:** Enforce the Phase 1 boundary: one Supabase registration dataset; Neon owns contact/core product data. Route production writes, aggregate count, and any real admin list/import to the same Supabase target. Reconcile candidate rows additively, then revoke Neon waitlist runtime grants and preserve the old table read-only until retention approval. Remove the production fallback ambiguity only after target confirmation.
- **Dependencies:** Approved target and schema, Phase 4 inventory, backup, tested backfill/cutover and owner notification.
- **Risks:** Missing historical signups, duplicate emails, changed count semantics, or the owner list using a different store during cutover.
- **Rollback:** Keep the source datasets intact and read-only for the agreed window; use a controlled routing switch back to the last known source if validation fails. Do not dual-write or delete to simplify rollback.
- **Tests:** New signup, duplicate signup, count, notification-failure behavior, admin listing/import authorization, old-to-new reconciliation counts/digests, and confirmation that no Neon/Supabase duplicate writes remain.
- **Manual approval:** Required for source-of-truth selection, data export/backfill, production routing changes, and eventual archival/deletion.

### Phase 6 — Security and integration verification

- **Required changes:** Complete least-privilege/RLS audit, verify Clerk mapping and owner/team policies, inspect Supabase grants/functions, prove no public PII reads, document operational backup/retention/incident ownership.
- **Dependencies:** Phases 1–5 completed in staging; live authorized Supabase and Neon inspections; final secret scopes reviewed.
- **Risks:** A passing unit test may miss a production-only JWT, credential, RLS, or provider configuration issue.
- **Rollback:** Keep a documented application and credential rollback; maintain database backups; never roll back by restoring a bypass-RLS runtime as the normal state.
- **Tests:** Automated policy/role integration tests, Clerk token tests (including expired/invalid/wrong issuer), public form and contact end-to-end tests, non-production deployment smoke tests, privilege inventory, and client-bundle secret scan. Production smoke checks must avoid creating real user records unless specifically approved.
- **Manual approval:** Required before any production deployment, data migration, credential rotation, or final source retirement. Production deployment is explicitly out of scope for this decision task.

## 8. Outstanding risks and blockers

- **BLOCKED — live Supabase schema/access review.** Supabase is not listed as a connected integration in this chat; Vercel variables do not reveal deployed table policies, grants, constraints, function bodies, or rows. The external project/table's existence and data are not verified.
- **VERIFIED — deployed waitlist configuration mismatch.** External Supabase variables are absent in all listed Vercel environments; therefore the deployed code takes its app-Supabase fallback. `AGENTS.md` says the external owner project should be canonical. Resolve this before any waitlist migration/cutover.
- **VERIFIED — Production waitlist-count configuration gap.** Production lacks the exact `SUPABASE_SERVICE_ROLE_KEY` required by the fallback count implementation. The app has an error/null UI path; live production behavior was **NOT TESTED**.
- **VERIFIED in prior Task 3 review / NOT refreshed now — Neon RLS/role risk.** `neondb_owner` has `BYPASSRLS`, and RLS was disabled on both reviewed Neon app tables. A new connected-integration schema fetch failed in this review; re-run an authorized read-only role/catalog check before a migration plan.
- **BLOCKED — migration authority.** `LOVABLE_DB_MIGRATION_URL` is absent from Vercel's variable-name inventory; no package migration command exists; the configured schema is intentionally blank; repository instructions assign schema changes to Lovable. Do not improvise a migration runner.
- **BLOCKED — schema/data drift.** The SQL migration and live Neon snapshot disagree; the live Supabase state and contact-message length outliers were not inspected. Do not replay the baseline or add constraints before a fresh preflight.
- **NOT TESTED — security behavior.** No real Clerk-to-Neon RLS request, production waitlist count, external Supabase lookup, live contact submission, or deployed admin flow was exercised.
- **NOT TESTED — capacity/cost/retention.** No provider billing, data-volume, restore-time, rate-limit, or legal retention assessment was conducted. Public external count currently enumerates email pages; a single aggregate RPC is preferable.
- **VERIFIED — no product data model yet.** This decision creates no Creator Workspace tables and does not authorize connecting the simulated admin prototype to real records.

## 9. Verification results and change control

- **PASS — repository review:** Read `DATABASE_SECURITY_REVIEW.md`, current database/auth/waitlist/contact code paths, the active `/admin` route, `AGENTS.md`, migration SQL/journal/config, and environment variable names/scopes.
- **PASS — Vercel environment inventory:** Inspected names/scopes only for the linked `cosai-co` project; no values were recorded or changed. Found the missing external-waitlist variables, missing Production `SUPABASE_SERVICE_ROLE_KEY`, and missing migration URL described above.
- **BLOCKED — live Supabase catalog:** No Supabase integration is connected in this chat; no live policies, grants, functions, or data were queried.
- **BLOCKED — refreshed Neon catalog:** The connected Neon schema retrieval returned an error. This review relies on the prior Task 3 live snapshot for role/RLS facts; refresh is required before implementation.
- **PASS — current review:** `bun run test` — 6 files, 30 tests; `bunx tsc --noEmit` — passed.
- **PASS — prior Task 3, not rerun:** `bun run build` passed. No application code changed in this documentation-only review, so the build was not repeated.
- **KNOWN BASELINE (not rerun):** full lint reported 380 formatting errors and 17 Fast Refresh warnings in Task 3. No broad formatting changes were made.
- **PASS — change control:** No SQL/DDL, migration, integration connection, environment update, credential read, production deployment, or Creator Workspace implementation was performed. PR #21 was verified open and draft before these documentation changes; it was not merged.

## 10. Recommended Task 5 of 6

**Recommended next milestone: owner approval and a read-only production Supabase/source-of-truth audit, followed by a reviewed staging role/RLS plan.** First approve Option C and affirm the owner's external Supabase `public.waitlist` as the target, or explicitly override that target with a documented decision. Then authorize a read-only inspection path for the external and currently effective app-Supabase schemas, policies, grants, functions, and aggregate-only row counts, and repeat the Neon role/catalog snapshot. Use those facts to prepare a reviewed additive plan for Phases 2–4. Keep production DDL, credential changes, data transfer, cutover, and deployment paused until each receives explicit approval.

## References

- [Neon: Row-Level Security](https://neon.com/docs/guides/neon-rls) — Neon Data API JWT validation and `auth.user_id()` model.
- [Neon: Manage roles](https://neon.com/docs/manage/roles) — Neon role defaults and SQL-created restricted roles.
- [PostgreSQL: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) — table-owner behavior, `BYPASSRLS`, `FORCE ROW LEVEL SECURITY`, and default-deny policies.
- [Supabase: Clerk third-party auth](https://supabase.com/docs/guides/auth/third-party/clerk) — supported Clerk JWT integration and RLS claims.
- [Clerk: Customize your session token](https://clerk.com/docs/guides/sessions/customize-session-tokens) — custom claims and token freshness/size considerations.
