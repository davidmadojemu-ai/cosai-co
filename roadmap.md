# COSAi launch essentials — December 10, 2026

Latest target (05:53 UTC): Lovable hosting/authentication/custom domain, Supabase primary data/storage/RLS, existing Gemini, Paystack and Resend. Preserve all accounts/data/admin access; retire Clerk only after preservation is verified. No rebuild or unrelated dependencies.

- [x] Review current routes, account forms, Gemini integration, script storage and available configuration
- [x] Connect the workspace interface to existing private script services; test generation/edit/save controls in isolation
- [x] Check public desktop/mobile pages, navigation and account validation; fix mobile form ordering and reduced-motion hydration warning
- [ ] Verify the signed-in workspace visually (blocked: current Clerk configuration missing)
- [x] Test script controls, generation/save failure refunds and monthly limits in isolation
- [x] Check public account navigation and validation in the browser; observe unresolved account-loading state on /workspace
- [x] Run one real existing Gemini generation successfully without changing records
- [x] Run all 79 application tests and production build successfully after the launch UI fixes
- [ ] Verify authenticated registration/login/dashboard/generate/edit/save/history end to end (blocked: Clerk server credentials and original DATABASE_URL missing; no authorized test account)
- [ ] Inspect original scripts/script_usage tables and UTC reset behavior (blocked: original DATABASE_URL missing; review primary database choice before schema/data changes)
- [x] Record deployment decision: do not deploy because authenticated end-to-end core checks remain blocked; details in docs/launch-verification.md

## Current presentation repairs
- [x] Carry reusable theme styles through the library entry and verify the existing pages still render; dark-mode base colors now follow runtime tokens
- [x] Display approved USD credit-pack prices on the home section and /pricing without enabling checkout; desktop/mobile and Light/Dark checks passed, all 79 application tests passed

## Revised architecture and domain tasks
- [x] Confirm owner choices: original Supabase remains primary; profiles and protected roles are required; no custom domain is owned
- [ ] Prepare profiles and protected roles around Cloud identities without moving existing business records (held until account preservation is verified)
- [ ] Obtain authorized read-only access to existing Clerk accounts and original core/contact records; preserve identities and ownership before removing Clerk (credentials missing; request no exports)
- [x] Inventory current original database API and storage without writes: only waitlist exposed, zero buckets; Cloud has zero auth accounts (not evidence of zero Clerk accounts)
- [ ] Implement flexible Lovable Cloud account auth and retire Clerk only after preservation and owner-access checks pass
- [ ] Verify primary database storage, grants and RLS without overwriting original records
- [x] Retain the current Lovable address; custom-domain connection deferred because the owner has no domain
- [ ] Verify custom-domain routes/callbacks/API/share metadata if a domain is later supplied (blocked: no domain owned)
- [x] Link existing Paystack connection (live mode); no transaction created
- [x] Record owner confirmation that Paystack merchant USD payments are approved
- [ ] Enable secure USD checkout and credit fulfillment (blocked: current account credentials and original DATABASE_URL missing; payment persistence needs reviewed original-database setup)
- [x] Connect Resend; confirm credentials and read sender-domain verification status
- [ ] Verify Resend sender domain cosai.live (Resend reports pending DKIM and SPF records)
- [ ] Wire and test Resend payment receipts, welcome emails, contact confirmations and script-ready notifications (owner selected all four; held for sender verification and working authenticated/payment/storage actions; original waitlist notifications must not be duplicated)
- [ ] Repeat full registration/login/dashboard/generate/edit/save/history/payment/email checks before deployment

Deferred: new unrelated features, marketing redesign, PR #21 and unreviewed destructive data changes.
