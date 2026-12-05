# COSAi platform audit and safe migration sequence

## Verified December 5, 2026
- The original external database exposes only `waitlist`: `id`, `full_name`, `email`, `created_at`.
- Read-only comparison found 116 rows and 116 normalized unique valid email addresses. No records were changed.
- Lovable Cloud contains one contact message, three legacy waitlist rows and the private admin-session register. These are distinct from the authoritative external waitlist.
- Neon contact/script/usage storage remains in source. `DATABASE_URL` is absent here, so its records cannot be inventoried or reconciled.
- Clerk's server key is absent. Public account forms exist; signed-in tests require configuration.
- The existing Gemini model `google/gemini-3.8-flash` is available through Lovable AI Gateway with workspace access.
- Paystack is connected in **live mode**. The owner reports NGN and USD eligibility. No real checkout/payment test is authorized or performed.

## Safe sequence
1. Back up the external database and obtain an authorized read-only Neon inventory/export, including contacts, scripts and usage. Preserve IDs, account owners and timestamps.
2. Review and apply `db/cosai-platform-foundation.sql` **only to the existing external database**. It is additive, does not create a waitlist or alter registrations, and denies browser access to all new private tables. It has not been applied automatically.
3. Verify new schema, service-only grants, RPC access and two-account isolation in a non-production environment. Server operations verify Clerk sessions before service-role access.
4. Migrate contact records from every source, reconcile counts and row hashes, then switch contact submission, reporting and legacy import endpoints together. No contact cutover is enabled before reconciliation.
5. Reconcile any Neon scripts and usage before enabling the external Script Studio. Do not delete Neon records or its adapter.
6. Migrate the Cloud admin-session register only with a planned session revocation/cutover and owner login test; preserve current secure admin access meanwhile.
7. Configure NGN package prices independently. Provisional USD packages remain disabled until approved. Use a separate Paystack **test-mode** connection for sandbox testing.
8. Only after migration and end-to-end verification, retire obsolete adapters and analytics/hosting dependencies. Do not merge PR #21 or deploy Production.

## Deliberate security boundaries
- Identity/profile information remains authoritative in Clerk. Application rows store only verified Clerk IDs; role assignments must use a separate protected table if added.
- External workspace tables are server-only with RLS enabled and no anon/authenticated grants. RLS is not claimed to recognize Clerk identities automatically.
- Wallet row locks serialize reservations; a durable UUID deduplicates requests; successful script persistence and charging occur in one database transaction.
- Failed requests release reservations. Interrupted pending requests are visible for reconciliation; they are not silently retried or refunded while provider outcome is uncertain.
- Gateway-backed Paystack does not expose the merchant signing key. Webhooks are untrusted hints; only a server fetch of the transaction plus matching reference, amount and currency can allocate credits. Signature-only authenticity is not claimed.
