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
- [ ] Deploy only if all core checks pass; otherwise report blockers and do not deploy

## Revised architecture and domain tasks
- [ ] Confirm the primary Supabase location and whether user profiles are needed (questions open)
- [ ] Obtain authorized read-only access to existing Clerk accounts and original core/contact records; preserve identities and ownership before removing Clerk (credentials missing; request no exports)
- [ ] Implement flexible Lovable Cloud account auth and retire Clerk only after preservation and owner-access checks pass
- [ ] Verify primary database storage, grants and RLS without overwriting original records
- [ ] Connect the owner's exact domain through Lovable, verify DNS/HTTPS and set primary (domain question open)
- [ ] Verify custom-domain routes, callbacks, API requests and social metadata after domain setup
- [ ] Link Paystack and verify USD merchant eligibility before enabling real checkout (connection exists but is not currently linked)
- [ ] Connect Resend and verify the owner's sender domain before transaction emails (no connection found)
- [ ] Repeat full registration/login/dashboard/generate/edit/save/history/payment/email checks before deployment

Deferred: new unrelated features, marketing redesign, PR #21 and unreviewed destructive data changes.
