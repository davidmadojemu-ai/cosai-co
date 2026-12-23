# Landing page and dashboard redesign — December 23

- [x] Landing page rebuilt: new opening with animated workspace preview, tool board led by Script Studio, three steps, pricing, questions and a closing invitation; older sections and the waitlist form left the homepage (their own pages are unchanged)
- [x] Workspace reshaped into a dashboard: side navigation on wide screens, top bar plus bottom tab row on phones, allowance/credits/saved-scripts tiles and shortcuts above Script Studio
- [x] Checked at 1280 and 375 wide with a temporary test account (row removed); not published
- [x] Dark-mode review: fixed headline highlight and faint secondary labels; checked all landing sections, FAQ, dashboard, mobile menu and remembered appearance at desktop/phone widths without overflow; 150 tests passed

# Build from the uploaded brief — December 22

Owner chose to build every part of the brief COSAi lacks. Lovable Cloud stays for sign-in (no Firebase/Firestore); legal name is "COSAi"; packs plus monthly and annual plans are approved.

- [x] Credit packs plus monthly and annual plans on Lovable Payments: checkout, verified payment notices, once-only credit delivery, plan status and cancellation. Test-mode pack and plan purchases verified end to end with a temporary test user (rows removed)
- [x] After the two free scripts, a script uses 1 credit, returned automatically on failure (database rules verified with a self-cleaning check)
- [x] Workspace sections: Billing, Analytics (real figures only), Support requests, Settings (name, email change, sign out everywhere, delete account); top navigation now links them
- [x] Refund Policy page; Terms and Privacy rewritten for payments with the legal name "COSAi"
- [ ] Publish, then confirm the payment notices reach the published site (the test-mode notice could not reach the unpublished handler, so it was replayed locally with its real signature)
- [ ] Real (live) payments: need the owner to complete payment-provider verification; not tested with real money
- [ ] Refunds: automatic credit removal on provider refunds is not built (the provider does not send refund notices to the app yet); handle by support for now
- [ ] Support and receipt emails: need a verified sender domain; none is set up
- [ ] Onboarding for new users, based on the owner's six reference screenshots and COSAi features
- [x] Show the services used in the app and the payment provider, with their logos, at the bottom of the site; then publish so creators can use the app and pay
- [x] Redesign the landing page using clipster.com/discover as reference, with more animation, and replace the showcase videos with real COSAi features
- [ ] Voice page: one-credit voiceovers built; transcription and live translation wait on an owner-approved credit price
- [ ] Projects with smart search: waits on the owner saying what a project should contain
- [ ] Owner email announcements panel: marketing email needs a dedicated service the owner connects (Brevo connection was declined earlier)
- [ ] Profile picture upload and notification switches in Settings (no app emails exist yet to switch)

# Lovable Cloud sign-in — December 22

- [x] Firebase sign-in could not be enabled from here; owner approved Lovable Cloud instead. Email link, Google and Apple now run on Lovable Cloud; Firebase code and packages removed
- [x] Signed-in browser test with a temporary test user: top navigation only in the workspace, real generation, edit, save, history after reload, sign out (test rows removed; 113 tests pass)
- [x] Removed the duplicate logo/appearance/sign-out row inside the workspace and signed-out buttons from the workspace navigation
- [ ] Owner tests real email-link delivery, Google and Apple sign-in with their own account (cannot be done without the owner's inbox or provider accounts)
- [ ] Account management still missing: profile edits, email change, account deletion (support request path exists)

# Workspace-only top navigation — December 22

- [x] Hide the selected global navigation on every public page; show it only in the verified Creator Workspace
- [x] Check public pages and workspace-only visibility without changing accounts (desktop/609px browser checks; 108 tests pass; verified-session display tested in isolation, not with a real account)

# Email-only account entry — December 22

- [x] Remove selected account write-up and match the uploaded reference with a focused dark panel, Volt accents and compact provider/email controls (desktop/mobile checks and 95 tests pass)

- [x] Replace name/password fields with Firebase email-link requests and secure completion on Sign In; retain Google and Apple
- [x] Check email-link success/failure logic and desktop/mobile forms without changing accounts (95 tests pass; browser requests intercepted; build OK)

# Uploaded COSAi update — December 22

- [x] Adapt the uploaded visual direction into the existing homepage and workspace presentation
- [x] Check desktop/mobile homepage and menu; 87 tests pass, build OK; signed-in workspace styling not browser-verified
- [x] Owner decision Dec 22: scripts/history stay in Lovable Cloud (no Firestore for scripts); Lovable Payments (Paddle) replaces Paystack
- [x] Script Studio generation, saving, editing, history and 2-per-month allowance connected to private Cloud storage; verified with a real generation using a throwaway test owner (rows removed)
- [x] Lovable Payments enabled (test + live accounts); checkout still disabled
- [x] Continue with Google button added to sign-in and sign-up (Firebase)
- [x] Apple sign-in added on sign-in/sign-up with original Apple artwork; desktop/mobile checks and 90 tests pass; provider setup remains owner-managed
- [ ] Credit-pack products, checkout, verified fulfillment and refund handling on Lovable Payments (waits on working sign-in; needs owner's legal business name for required policy pages)
- [x] Preserve accounts, existing records, admin access and current deployment

# COSAi current release and Firebase sign-in

- [x] Re-run 87 application tests, production build and basic security scan
- [x] Re-check Creator Workspace in the browser: account loading still blocks core acceptance
- [ ] Publish current changes only after critical account/Script Studio checks pass; preserve the existing deployment meanwhile
- [x] Confirm Firebase is for account sign-in and supersedes the Auth0 requirement
- [ ] Verify existing-account ownership mapping before switching sign-in; preserve existing data, waitlist and admin access

## Previous production requirements — December 11, 2026

The December 14 owner decision replaces the Auth0 requirement with Firebase sign-in. All account/data/admin preservation and critical-flow release gates remain in effect. Use Brevo and https://cosai.live; new financial/audit records may use Lovable Cloud.

- [x] Read launch brief and five layout references; audit account, script, email, payment and storage paths
- [x] Confirm https://cosai.live HTTPS, HTTP redirect and www redirect to the primary domain
- [x] Connect Brevo; identify missing cosai.live sender domain and Brevo authorized-IP restriction
- [x] Add private new financial/audit foundation without touching existing stores; browser grants revoked and RLS verified (not operational checkout)
- [x] Disable unverified paid companion access and update only the selected security finding
- [x] Add accessible dashboard support/personal-data contact; public contact address browser-checked, signed-in dashboard blocked
- [ ] Verify Auth0 tenant/integration, callback settings and account management (blocked: no Auth0 integration/configuration here; current code is Clerk)
- [ ] Verify real Script Studio save/history/allowance (blocked: existing DATABASE_URL and account server configuration missing)
- [ ] Enable verified USD checkout, credit delivery and refund reconciliation (held until verified account identity is available)
- [x] Confirm credit-recovery policy: recover unspent credits, disclose spent portion as future credit offset, never negative balances
- [ ] Wire refund reconciliation and future offsets (blocked: verified account/payment flow unavailable)
- [ ] Complete Brevo sender authentication, account SMTP and delivery webhooks (blocked: domain missing/IP restriction; credentials/settings needed)
- [x] Retain existing protections; owner declined custom request limits, remaining gap reported
- [x] Update legal disclosures from actual current services and flag legal review
- [x] Run production build and all 87 tests; verify contact/legal pages and 375px support layout in browser
- [x] Check release eligibility: preserve stable deployment because account/Script Studio/payment end-to-end checks are blocked

## Historical launch checkpoints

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
- [x] Build the Projects page so creators can group and reopen saved scripts
- [ ] Live payments: waits on the owner completing the verification form in the Payments tab and its approval (clear on-page message added meanwhile; untested on the live site)
