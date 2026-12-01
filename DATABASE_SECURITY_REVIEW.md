# COSAi database security review

- **Review date:** 2026-11-30
- **Scope:** Read-only review for Task 3 of 6; connected Neon `neondb` main branch and checked-in application code.
- **Change control:** No database writes, role changes, migrations, environment changes, or integrations were made. Do not treat this report as approval to apply DDL.

## 1. Architecture and connection paths

**VERIFIED — Neon runtime connection.** `src/lib/db.server.ts` reads `DATABASE_URL` and creates a Neon HTTP client with `@neondatabase/serverless`, then passes it to Drizzle. The connected Neon session reports `current_user = neondb_owner`.

**VERIFIED — application data paths.** Contact submissions insert into Neon `public.contact_messages`. The owner data functions count and page through both Neon `public.waitlist_signups` and `public.contact_messages`; their CSV import path reads and inserts into both tables. Those server functions call `requireVerifiedOwner`, which checks the Clerk session and a verified owner email.

**VERIFIED — separate waitlist backend.** Public waitlist writes and counts use Supabase: the code selects an external Supabase waitlist when its server-only configuration is present, otherwise calls Supabase RPCs and the server-only Supabase admin client. The owner dashboard reads its waitlist rows from Neon. There is no transfer path in the inspected code between these stores. This creates a **database-of-record ambiguity**: public signups may not appear in the Neon-backed owner list.

**VERIFIED — migration configuration.** `drizzle.config.ts` reads `LOVABLE_DB_MIGRATION_URL`, points Drizzle Kit at `./drizzle/schema.ts`, and writes to `./drizzle/migrations`. `drizzle/schema.ts` is generated and intentionally blank; the application schema actually used by `db.server.ts` is `src/lib/db.schema.ts`. `package.json` declares no migration command. The checked-in journal has one entry (`0000_waitlist_and_contact`); common Drizzle/public migration tracking tables were not present in the inspected Neon database. A separate migration role or a successful migration execution history could not be verified. The repository instructions prohibit editing `drizzle/` and `supabase/migrations/` directly.

## 2. Current and minimum privileges

**VERIFIED — current Neon role.** The role can log in and inherit privileges; it is not a PostgreSQL superuser, but it has `BYPASSRLS`, `CREATEROLE`, `CREATEDB`, and `REPLICATION`. It owns both public application tables. The live privilege probe returned `SELECT`, `INSERT`, `UPDATE`, `DELETE`, and `TRUNCATE` as allowed on each table. This is far beyond the application’s observed needs.

**PROPOSED — role separation.** Keep the provider/admin owner credential outside application runtime. Use a migration identity with schema-change authority, unavailable to request handlers, and a dedicated runtime login with no superuser, `BYPASSRLS`, role-management, database-creation, replication, or schema-creation rights.

For the current Neon code paths, the runtime needs `USAGE` on `public`, plus only `SELECT` and `INSERT` on `waitlist_signups` and `contact_messages` (owner reads and CSV imports account for the waitlist access; public contact submission and imports account for inserts). It does not need `UPDATE`, `DELETE`, `TRUNCATE`, table ownership, or app-specific function execution. IDs use UUID defaults, so no application sequence grants were found to be necessary. No public or `neon_auth` functions were returned by the live Neon function inspection.

The Supabase server-only service-role clients are a separate privilege boundary and bypass Supabase RLS. Their live grants and policies were not inspected in this Neon-only review.

## 3. Live RLS and functions

**VERIFIED — Neon `public`.** The only application tables are `waitlist_signups` and `contact_messages`. Both have `relrowsecurity = false` and `relforcerowsecurity = false`; the live policy query returned no policies. Therefore there are no Neon policy expressions, roles, or commands to evaluate, and RLS is not enforcing isolation on these tables. The current owner role can bypass RLS regardless.

**VERIFIED — Neon `neon_auth`.** The branch also contains the provider-managed `neon_auth` tables (`account`, `invitation`, `jwks`, `member`, `organization`, `project_config`, `session`, `user`, and `verification`). No application references to these tables were found in the inspected call graph, so they are outside the application-table RLS conclusions above. Do not change provider-managed auth objects as part of this review.

**BLOCKED — Supabase live RLS.** The checked-in SQL defines Supabase-oriented `SECURITY DEFINER` RPCs and enables RLS on tables, but the live Supabase policies, grants, and function definitions were not inspected. Those statements cannot be used as proof of the deployed Supabase state, and they do not match the Neon catalog (which has no corresponding public functions and has RLS off).

## 4. Schema drift

**VERIFIED — live Neon vs. application schema and migration.**

- `waitlist_signups.full_name` exists live and is modeled in `src/lib/db.schema.ts`, but is absent from `0000_waitlist_and_contact.sql`.
- The migration defines a unique index on `lower(email)`; live Neon has only each table’s primary-key index, so the normalized-email uniqueness guarantee is absent.
- The migration defines email/name/message length checks; live Neon has only primary-key and NOT NULL constraints, with none of those CHECK constraints.
- The migration enables RLS and defines `join_waitlist`, `waitlist_count`, and `submit_contact_message`; the inspected Neon database has RLS off and none of those public functions. This reinforces that the SQL’s intended target must be confirmed before any migration is considered.

**VERIFIED — waitlist data preflight.** The live Neon waitlist contained zero rows at inspection time; aggregate checks found no blank emails and no duplicate `lower(trim(email))` values. No email values were returned. Contact-row length/outlier counts were not queried, so contact constraints still require a data preflight before any future validation.

## 5. Safe reconciliation proposal

**PROPOSED — no DDL executed.**

1. Decide the authoritative store for waitlist signups first. Trace whether production uses the external Supabase table or Supabase RPC path, and how those records are meant to appear in the Neon-backed owner list. Do not reconcile two stores by copying or deleting rows until that ownership decision is explicit.
2. Confirm which database the existing SQL migration targets and establish the supported migration runner/role. Do not run Drizzle Kit with the current blank generated schema path or an unverified migration URL.
3. Take a provider-supported recovery point and record the existing schema before changes. Repeat aggregate-only preflight queries immediately before migration; do not print or export personal data.
4. For the waitlist uniqueness rule, choose one canonical normalization rule and use it consistently at validation, insert, and index layers. The current app trims/lowercases addresses, while the migration index only lowercases. Prefer a unique expression matching canonical trim-plus-lowercase semantics after checking for collisions. If collisions exist, stop and obtain a record-preserving resolution; do not auto-delete or overwrite signups.
5. Preserve the live `full_name` column. Reconcile the migration definition additively rather than replaying the baseline migration or dropping/recreating tables.
6. Before length constraints, count rows that would violate each limit, including contact `name` 1–100, `email` 3–255, and `message` 1–2000, plus waitlist email 3–255. If violations exist, stop for a record-preserving remediation decision. Where supported, add checks as `NOT VALID` and validate separately after preflight; a failed validation must not trigger data deletion.
7. Add the missing unique index and constraints only in a reviewed, additive, repeatable migration after approval. Preserve all existing rows and all public waitlist/contact workflows. Verify the final schema and runtime behavior read-only before considering the task complete.

## 6. Future creator data architecture

**PROPOSED — architecture only; no tables created.** Use an internal immutable user ID as the ownership key and map it to the verified identity provider subject (currently Clerk in the inspected owner path). Do not use mutable email addresses as foreign keys. Add explicit organization membership and role records when team support is needed; use composite tenant-aware foreign keys so a project, asset, generation, or workflow cannot reference a different organization’s records.

Every user-owned row should carry an owner or organization key. Enforce tenant scope in every server query and mutation, and design RLS policies as a second boundary. Before enabling user RLS, choose and test a trusted identity handoff from the authenticated server session to Postgres that works with Neon’s pooled HTTP connection model; never trust a client-supplied `user_id`. Enable and force RLS on future user-owned tables, grant only required operations, and keep the migration owner separate from runtime. Record auditable actor, tenant, action, resource, and timestamp metadata without storing credentials or session tokens in audit logs. Keep social credentials server-side, encrypted, and out of ordinary project rows/logs; keep uploaded media in scoped object storage with short-lived access URLs and explicit retention/deletion rules.

## 7. Admin session security

**VERIFIED — implementation and unit coverage.** The custom admin session uses an HMAC-SHA-256 signed token, a random nonce, an eight-hour expiry, and an HttpOnly, Secure, SameSite=Strict cookie. Same-origin checks protect login/logout mutations. Configuration fails closed; password and signing secret have minimum length checks. Password comparison uses Web Crypto verification. The login throttle blocks after five failures in a 15-minute window.

**LIMITATION — revocation and rate limiting.** The token is stateless: logout clears the browser cookie but cannot revoke a copied token before expiry. Rotating `COSAI_ADMIN_SESSION_SECRET` invalidates all outstanding tokens; changing only the password does not. The failure map is per process/instance, so cold starts and multiple serverless instances can bypass the aggregate limit; expired entries for unique IPs can also remain in memory until revisited.

**PROPOSED.** Keep this design for the current single-owner prototype, but document the eight-hour replay window. For stronger revocation, use a durable session identifier/version store and revoke on logout/password rotation; that requires an approved persistence choice. For distributed brute-force protection, use a shared limiter only if the owner later approves an integration. Consider a shorter admin session lifetime and add privacy-safe audit events. Do not log credentials, session cookies, or tokens.

**NOT TESTED.** No real deployed admin sign-in was performed. Unit tests do not prove deployment secrets or provider callbacks are correctly configured.

## 8. Validation

- **PASS:** `bun run test` — 6 test files, 30 tests passed. Existing tests cover admin session expiry/tampering, login rejection/throttling/cookie behavior, owner checks, and waitlist access behavior. No new tests were added because live role/RLS assertions require a controlled integration test target, and migration definitions are provider-managed/out of scope.
- **PASS:** `bunx tsc --noEmit`.
- **PASS:** `bun run build` (Vite emitted a non-fatal `vite-tsconfig-paths` configuration advisory).
- **FAIL — repository-wide lint:** `bun run lint` reports 380 errors and 17 warnings, predominantly existing Prettier formatting diagnostics across unrelated files. No application source was changed in this review, so changed-file lint was not applicable; broad formatting fixes were not made.
- **PASS:** read-only Neon catalog/data checks. No writes or schema changes occurred.

## 9. Change control and remaining blockers

**VERIFIED:** PR #21 remains open and in draft. No merge or production deployment was performed.

**BLOCKED / approval required:**

- Live Supabase RLS/policies/grants still need an authorized read-only inspection.
- The database-of-record boundary for waitlist data needs an owner decision.
- A dedicated Neon runtime role, migration identity, and migration runner have not been provisioned or verified.
- Reconciliation requires approval and a reviewed migration; this review intentionally did not create roles, change environment variables, edit provider-managed migrations, or execute scripts.
- Contact-message data preflight is still required before adding any length constraints.
- The dormant legacy owner-data server functions use a Clerk verification guard, while the active `/admin` prototype uses the separate COSAi password session. The old `CommandCentreShell` is not referenced by the active route, but it should not be reconnected without consolidating those authentication boundaries.

## 10. Task 3 handoff (updated by the Task 4 decision)

The original Task 3 recommendation was to resolve database ownership and migration authority before remediation. The Task 4 decision is now documented in [`DATABASE_ARCHITECTURE_DECISION.md`](./DATABASE_ARCHITECTURE_DECISION.md): it recommends a deliberately separated boundary, with Supabase owning one waitlist dataset and Neon owning contact/core application data. The exact Supabase project/table, live Supabase policies/grants, and migration authority remain blocked on owner approval and authorized read-only inspection. This handoff is not authorization to execute DDL or change credentials; see the decision report for the recommended Task 5 of 6.
