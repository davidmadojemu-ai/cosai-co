# COSAi final production audit

## Completed and checked

- Brevo linked, but not usable for COSAi-domain sending: the initial domain read reported no cosai.live domain; later requests hit authorized-IP restrictions and expired authorization. Reconnection was declined. No email sent.
- New private Lovable Cloud tables for approved USD packages, wallets, payment records, credit ledger, refunds and audit events. Existing data untouched. All new tables have RLS enabled, no direct anon/authenticated grants and service-only access.
- Atomic verified-payment allocation function and unique payment/ledger references are present. This is a foundation only: no checkout or customer credit delivery is connected.
- Unverified companion endpoint disabled before inference; visible public companion removed. Selected finding marked fixed. No other finding was ignored or changed.
- Support/personal-data email actions added to workspace and public contact page. Public contact address and mobile layout verified; signed-in workspace cannot be exercised.
- Privacy/Terms updated from real service states, marked for legal review; confirmed future-offset refund policy disclosed.
- 87 tests passed; production build passed. Browser verified contact/privacy/terms and 375px contact layout. The browser also confirmed the unresolved workspace account-loading state.
- https://cosai.live returned 200 over valid HTTPS; HTTP and www redirected to https://cosai.live.

## Genuine release blockers

1. Owner explicitly requires Auth0. No Auth0 package, tenant configuration or authentication integration exists in the current code; the application uses Clerk. Its server credentials and original DATABASE_URL are missing. No provider switch, account migration or export was performed. Need the actual Auth0 tenant/application configuration and existing integration source or confirmed location before preserving/wiring it.
2. Existing Script Studio depends on the original script database and account identity. Real registration/login/generate/save/history cannot pass while those are absent. Two-script free allowance logic exists, but live UTC reset, paid deductions and recovery remain unverified.
3. Paystack is connected in live mode with public key configured; owner confirmed USD eligibility. Checkout remains disabled because verified account ownership and end-to-end credit usage/delivery are not connected. No payment or refund was initiated. Gateway-backed Paystack does not reveal its signing key; do not claim local signature verification. Future integration must read each transaction back through the gateway and match reference/status/amount/currency before granting credits.
4. Brevo requires reconnection and authorized-IP review. cosai.live was not present in its domain catalog. Exact SPF/DKIM/DMARC records cannot be supplied until Brevo creates the domain and returns its real values. Do not copy DNS records from Resend. Only the existing Gmail sender was listed as active; no-reply@cosai.live is not verified.
5. Auth0 SMTP, Google connection settings, welcome/security emails and account-management actions cannot be verified without the tenant. Brevo API connection is not a substitute for separate SMTP credentials.

## Held for safety

- No public launch/waitlist removal, onboarding expansion, Voice, payment screen or dashboard redesign while core identity/storage is broken. Existing waitlist/admin access retained.
- No automatic refund recovery, adjustments or credit removal. Owner chose unspent recovery plus a disclosed future offset for spent credits; it is documented but not operational.
- No custom request limiter: owner chose existing provider limits, validation and authorization. Shared durable rate-limiting and complete API usage/audit monitoring remain gaps.
- No new paid service, subscription or dependency added.
- No publish requested: the owner's critical-flow release gate fails, so production remains unchanged. Schema additions apply immediately, but are isolated from existing records.

## Manual acceptance checklist after configuration

1. Existing-user and new-user login, verification, reset, profile/email/password changes, logout and session revocation.
2. Generate/edit/save/reopen scripts; third free generation blocked; UTC monthly reset; failed generation restores allowance.
3. USD checkout: exact amount, matching provider verification, single credit award across duplicate notifications; billing history and new balance.
4. Verified refund: process once, recover only unspent credits, disclose future offset without negative balance.
5. Brevo: welcome and payment emails accepted once; delivery/bounce/failure reflected only from real provider events; failed email does not block primary actions.
6. Existing admin login, authorized reporting, unauthorized private-record denial; support and personal-data request handling.

Legal review remains required. Voice, marketing and new onboarding are not functional and must not be presented as such.