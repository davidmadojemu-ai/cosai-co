# COSAi launch — Phase 1 audit

Verified December 10, 2026. This is the audit checkpoint requested in the latest launch brief, not a completed authentication migration.

## Current services and data

| Service | Current responsibility | Verified state |
| --- | --- | --- |
| Original external database | Authoritative `public.waitlist` | 116 rows, 116 normalized unique valid emails; columns `id`, `full_name`, `email`, `created_at`. Anonymous read probe returned HTTP 401. No registrations changed. |
| Lovable Cloud | Private admin-session register and legacy tables | `contact_messages`: 1 row; `waitlist_signups`: 3 rows; `admin_sessions`: 3 rows; Cloud Auth: 0 users. All three public tables have RLS enabled. No public policies were returned. Contact/legacy-waitlist tables have anon/authenticated grants but no matching policies; grants alone do not permit row access. The admin-session register has no anon/authenticated grants. No profiles or user-role table currently exists. |
| Clerk | Public account forms, workspace identity, legacy owner authorization and registered-user reporting | Package and code remain. `CLERK_SECRET_KEY` is missing in this runtime, so existing accounts and password export capability cannot be inventoried here. |
| Neon | Contact submissions/imports/reporting; script and monthly-usage storage adapters | `DATABASE_URL` is missing in this runtime. Existing remote rows, ownership and schema are not verified; they must not be assumed empty. |
| Lovable AI Gateway | Companion and Script Writer model calls | Existing server-side integration; unchanged in Phase 1. |
| FormSubmit | Successful new waitlist-signup notification | Existing server-side sender; unchanged. Delivery was not tested in this audit. |
| Paystack | Previously connected payment service | Not used or tested in Phase 1. No checkout or payment performed. |

Cloud and the original external database are different data stores. Enabling Cloud Auth alone does not migrate external or Neon rows and does not make their RLS recognize Cloud users automatically.

## Existing paths

- `src/routes/__root.tsx` wraps public/account/workspace routes in Clerk; `/admin` bypasses that provider.
- `src/components/site/account-auth-page.tsx` uses Clerk for registration, sign-in and recovery. Successful account authentication targets `/workspace`.
- `src/routes/workspace.tsx` renders the existing prelaunch gate, not an operational Script Studio.
- `src/lib/scripts.functions.ts` verifies Clerk identities; `script-store.server.ts` uses Neon and owns records by text `user_id`.
- `src/lib/waitlist.server.ts` stores and counts registrations only in the original external `waitlist`. It fails closed when configuration is missing and sends new-signup notifications after successful inserts.
- Active admin reporting uses `admin-data.functions.ts` and the existing signed, revocable owner cookie. It reads the external waitlist, Neon contacts and Clerk accounts independently.
- Legacy owner/contact/import paths still depend on Clerk and Neon. Their contact paths must switch together during an approved cutover.

## Smallest Phase 1 file plan, after approval

1. Use the existing generated Cloud clients and auth middleware; do not modify generated files or add dependencies.
2. Add a managed additive migration for `profiles`, protected `user_roles`, `has_role()` and a private identity-mapping table. Preserve legacy owner columns. Create profile rows with a name and `prelaunch` tag; never derive admin access from editable metadata.
3. Update the shared account form and root session handling; add a public recovery-completion route. Keep the current layout, full-name/email/password/confirmation fields and themes. Show only providers whose configuration is verified.
4. Update workspace authorization and every relevant server function to verify Cloud sessions. Keep tools prelaunch/unavailable; do not implement later-phase launch locks, AI or payments now.
5. Reconcile approved migrated contact/core records before switching their submission, import and reporting paths. Switch registered-user reporting to the Cloud directory only with verified admin authorization.
6. Preserve the current password-admin route and session register during validation. Replacing it with role-only Cloud access requires an owner-confirmed Cloud login first; stop before anything that could lock the owner out.
7. Keep Clerk code/package installed until the owner confirms new login works. Clerk removal belongs to Phase 2.
8. Add isolated tests for verification-required signup, recovery, logout/cache cleanup, ownership and role authorization. Exercise real login/recovery only using an owner-authorized account.

## Proposed migration checkpoint — approval required

Recommended destination: use the existing Lovable Cloud for new authentication, profiles, roles and migrated core/contact data. Keep the original external waitlist authoritative and unchanged during Phase 1; any later waitlist relocation needs separate approval and full reconciliation.

1. Obtain authorized read-only Clerk and Neon inventories, including verified account emails, old IDs, contacts, scripts and monthly usage. Never treat waitlist membership as an existing account or permission to create one.
2. Have the owner take backups through each service's supported export controls. Do not remove or replace any source.
3. Review a dry-run identity mapping: old Clerk ID, verified normalized email and new Cloud UUID. Hold missing, duplicate or conflicting matches for manual review. Email alone is not proof of identity.
4. Check password portability with the actual Clerk export and supported Cloud import methods. Password migration is not verified; do not promise retained passwords. If unavailable, require an owner-approved self-service password reset strategy, without sending emails during migration.
5. Copy approved rows into additive destination tables, keeping original IDs/timestamps and legacy ownership fields. Re-key through the reviewed mapping, without deleting source rows. Preserve unknown/unmapped ownership as inaccessible pending review.
6. Reconcile per-source counts, IDs and row-content hashes; test two-account isolation and admin access before changing adapters.
7. Activate the account UI only after email verification/recovery redirects and the owner's access are tested. Preserve a safe rollback to the old flow until the owner confirms login.

## Status

- DONE: source/configuration audit, original waitlist aggregate/privacy read checks and migration/file proposal. All 55 isolated tests across nine existing waitlist, account and admin test files passed; tests used mocks and did not submit customer records.
- NOT TESTED: Cloud signup, email delivery, password reset, existing-user migration, two-account isolation after migration, external RLS internals and Neon data. No new auth flow has been installed.
- NEEDS FROM OWNER: approval of the destination/cutover plan and authorized Clerk/Neon inventory access. First admin remains the previously specified `davidmadojemu@gmail.com`; do not invent an account or password.
- No customer records, auth settings, public layout, domain, production deployment or PR #21 were changed.