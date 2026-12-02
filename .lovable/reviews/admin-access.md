# COSAi admin access

## Configured in Lovable
- The existing `/admin` password login is retained and restricted server-side to the authorised owner email.
- `COSAI_ADMIN_PASSWORD` was privately entered into encrypted secret storage. It is not stored in source code or the database.
- `COSAI_ADMIN_SESSION_SECRET` was separately generated in secure secret storage.
- Password verification uses salted bcrypt with a SHA-256 prehash to avoid long-password truncation. Password hashes exist only in server memory during verification.
- Admin cookies are HttpOnly, Secure, SameSite=Strict and expire after eight hours. Password or session-secret replacement invalidates old signed cookies.
- Logout clears the browser cookie and cached admin authorization. A previously copied cookie is not individually revoked on logout; it remains valid until expiry or credential rotation.
- Existing live-data handlers retain independent verified Clerk owner checks. The password-protected Command Centre remains a sample-data dashboard, not a new live-data interface.

## Private password reset
Use Project Settings → Secrets to replace `COSAI_ADMIN_PASSWORD` through the secure form. Choose a new password of 12–256 characters. Never paste it into chat or source files. Replacing it revokes old admin cookies once the environment is updated.

## Vercel
- Existing `COSAI_ADMIN_PASSWORD` and `COSAI_ADMIN_SESSION_SECRET` entries are assigned to Development, Preview and Production. Values were neither read nor replaced.
- To use the same newly selected password in Vercel, privately edit its existing password entry for the intended environment; do not create a duplicate. The separate existing session-secret value has not been validated.
- Preview deployment remains protected by Vercel sign-in. No authenticated Vercel browser test has been completed.
- Automatic Production builds are paused using the project's ignored-build command. Preview builds remain enabled. Restore the previous empty ignored-build command only after Production deployment approval.
- No domain or DNS settings were changed and PR #21 was not merged.

## Profiles
Clerk remains the account/profile provider. No competing profile table or second authentication system was created. Existing Clerk server credentials are missing in Lovable; profile editing and verified account access remain untested here.

## Waitlist deployment blocker
The site expects `EXTERNAL_SUPABASE_URL` and `EXTERNAL_SUPABASE_SERVICE_ROLE_KEY` for the original authoritative `public.waitlist`. Both are configured in Lovable but absent in Vercel's inspected environment assignments. Vercel's generic database variables cannot be assumed to point to the same database. Configure the two required server-only entries for Development, Preview and Production through Vercel's secure interface, using the existing original database credentials. Do not expose or duplicate private credentials in frontend variables.

The same-origin public aggregate request succeeded in Lovable preview but returned `Count unavailable` from Vercel. The Lovable preview displayed 116 actual registrations during inspection. The Vercel public page stayed in a loading state, and its protected Preview redirected to Vercel sign-in. No matching Vercel count has been verified.

## Verification
Actual localhost browser login with the privately saved password succeeded. Wrong password rejection, anonymous locking, secure cookie flags, refresh persistence, logout and refresh-after-logout were verified. Focused tests cover wrong-email rejection, cross-origin rejection, eight-hour expiry, tampering, reset revocation and Clerk owner authorization. No live waitlist records were created for these checks.