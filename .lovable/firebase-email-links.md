# Firebase email-only account entry

Both Sign Up and Sign In use AccountAuthPage with only an email field. Keep Google and Apple alongside it. Do not add name, password or confirm-password fields. No manual identity linking, record migration or admin-access changes.

The form requests a Firebase email link with handleCodeInApp enabled and a same-origin /sign-in return URL. It reports request acceptance, never claims delivery or authentication. On the returned link, ask for the recipient email again and complete signInWithEmailLink only after the user submits. Never infer the email from the URL or retain the sign-in code in storage. Navigate to /workspace only after Firebase succeeds. Existing server-side verified-identity checks remain mandatory.

Owner setup: in Firebase project cosai-a7183, Authentication → Sign-in method → Email/Password, enable Email/Password and Email link (passwordless sign-in), then save. Both Firebase switches are required, even though COSAi does not collect passwords. Keep production/preview domains authorized. Real delivery and account completion must be checked by the owner with their own inbox; isolated tests are not live sign-in evidence.

Source: https://firebase.google.com/docs/auth/web/email-link-auth

Presentation: use the focused dark account panel with COSAi Volt highlights from the owner reference. Keep only the main title, working provider actions and email field; no redundant account/Firebase description or decorative side panel. Google and Apple retain their official button branding.
