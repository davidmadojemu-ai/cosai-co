# COSAi launch verification — December 10, 2026

## Latest owner choices

- Target: Lovable development/hosting/Cloud authentication, original external Supabase primary database/storage/RLS, existing Gemini, Paystack and Resend.
- User profiles and protected roles are required. Existing accounts, waitlist, business data and admin access must be preserved.
- No custom domain is owned. Retain the current Lovable address; do not purchase or invent a domain.
- Clerk retirement is requested but must wait for verified account/ownership preservation. No account export was requested.
- Resend connection is now approved and linked. The owner requested payment receipts, welcome emails, contact confirmations and script-ready notifications; no email was sent.

## Verified in this turn

- All 79 application tests passed (17 test files), including isolated workspace controls, monthly-limit blocking and generation/save failure refunds.
- The production build passed after the final interface changes. Latest platform build checks also reported build OK.
- Ten public pages returned 200 and rendered in the desktop browser: home, features, ecosystem, creator tools, pricing, about, how it works, contact, privacy and terms.
- Six mobile pages had no horizontal overflow: home, sign in, sign up, features, pricing and contact. Mobile menu navigation passed.
- Sign-in/sign-up navigation and mismatched-password validation passed without creating an account.
- Mobile account forms now appear before the decorative scene; the full-name field is in the initial viewport. Desktop split layout is unchanged.
- The reduced-motion companion hydration warning was corrected and did not recur in the subsequent public-page browser run.
- One real call to the existing Gemini 3.8 Flash model generated a complete valid script: four titles, four hooks and 1,137 script-body characters. This checked inference only; it did not save records or consume a customer allowance.
- The workspace interface uses existing Clerk-authorized script functions, private account-scoped cache keys and real loading/error states. Generation, editing, saving and history controls were tested with isolated services, not a live signed-in account.
- Paystack was linked successfully in live mode. No payment, webhook, credit allocation or charge was created; checkout remains off.
- Original external database inventory returned 200: its API exposes only `waitlist` with `id`, `full_name`, `email`, `created_at`; storage inventory returned zero buckets. No records were changed.
- Lovable Cloud currently has zero auth accounts and three public tables (`admin_sessions`, `contact_messages`, `waitlist_signups`), all RLS-enabled. This does not establish anything about existing Clerk accounts or Neon contacts.

## Unresolved launch blockers

1. Current Clerk configuration is absent here: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`. The workspace remained at “Checking your COSAi account…” in the browser. Genuine registration/login and signed-in workspace flows are not verified.
2. Authorized access to existing Clerk account identities and original core/contact ownership is needed before switching authentication and removing Clerk. Neither a zero-account assumption nor browser-supplied legacy account IDs is safe. Current Clerk/admin code and dependencies were retained to avoid losing access.
3. `DATABASE_URL` for the existing core/contact/script store is absent. Live save/history/allowance and UTC-reset behavior cannot be checked. The selected original primary database exposes no script/profile/role tables through its current API; its schema, policies and storage need a separately reviewed additive setup after legacy-data inventory. No migration was applied.
4. Cloud authentication/profile/role replacement remains held at the preservation checkpoint. Enabling a new login alone would not transfer Clerk identities or old script ownership.
5. The owner confirmed Paystack USD approval at 06:51 UTC. The connected live account's successful-USD transaction list returned zero records; this does not independently establish eligibility. Payment persistence, account authorization and verified exactly-once credit fulfillment remain unfinished. Checkout remains disabled rather than accepting money without delivering credits.
6. Resend is linked and RESEND_API_KEY is configured. Its cosai.live sender domain reports pending verification. DKIM TXT resend._domainkey and SPF CNAMEs rsend and send remain pending. The four requested email actions are not wired or delivery-tested; current account/storage/payment blockers also prevent their full end-to-end checks. Keep the original external waitlist notification sender unchanged.
7. Custom-domain setup and custom-domain callback/share checks are deferred because the owner has no domain.

## Payment and email connection checks — 06:51 UTC

- David paystack: live mode, public key present, successful USD transaction read returned HTTP 200 with no records. Balance reads are outside the connector's supported endpoints; no attempt was made to bypass it or obtain a private key.
- Louis's Resend: linked successfully; domain list and cosai.live domain details returned HTTP 200. Sender verification is pending. No payment initialized and no email sent.
- Latest environment presence check: PAYSTACK_CONNECTION_KEY, RESEND_API_KEY and LOVABLE_API_KEY configured; DATABASE_URL and CLERK_SECRET_KEY missing.
- Finish the sending-only DKIM/SPF records shown in Resend's cosai.live domain settings. Receiving MX is not required to send these emails and should not replace existing inbound mail routing.
- No application code, authentication, database schema, users, admin access or waitlist records were changed during these connection checks. Earlier test/build results above are historical; they were not rerun for this configuration-only request.

## Deployment status

Not deployed. Passing tests/build and a standalone Gemini response do not establish passing authenticated end-to-end core flows. No users, waitlist registrations, admin credentials or existing business records were moved, deleted or overwritten.
