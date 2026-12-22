# Firebase Apple sign-in

COSAi account entry uses Firebase, not Cloud Auth. Keep existing accounts, admin access and stored scripts unchanged. Apple sign-in is additive alongside Google and email/password. Do not manually link identities, migrate legacy accounts or infer ownership from matching email addresses.

`AccountAuthPage` uses Firebase `OAuthProvider("apple.com")`, requests `email` and `name`, and calls `signInWithPopup`. Navigate to `/workspace` only after Firebase completes authentication. Provider failures remain visible on the form. Firebase handles the OAuth handshake; do not add Apple's separate JavaScript sign-in widget or store Apple private keys in browser code.

`AppleSignInButton` is exported from the library barrel. It accepts Apple-approved named wording variants, forwards its ref and merges standard button props. It uses original SVG artwork downloaded from Apple Design Resources. Keep the artwork unchanged. The monochrome colours and system typography in `src/theme.css` are deliberate Apple branding exceptions, not general COSAi palette additions. Keep Apple at least as large as adjacent providers, keyboard reachable, and visible without scrolling on the login screen.

## Owner setup

1. Use an Apple Developer Program membership. Enable Sign in with Apple on a primary App ID and associate a web Services ID with it.
2. Configure that Services ID with the domain `cosai-a7183.firebaseapp.com` and the Return URL `https://cosai-a7183.firebaseapp.com/__/auth/handler`. Keep the Firebase auth domain unchanged unless a separately verified custom authentication domain is intentionally configured.
3. Create a Sign in with Apple private key. In Firebase project `cosai-a7183`, Authentication → Sign-in method → Apple, enable the provider and enter the Services ID, Apple Team ID, Key ID and private key in its OAuth code flow configuration. Keep the private key only in that provider configuration; never paste it into chat or source files.
4. Under Firebase Authentication → Settings → Authorized domains, allow the production and preview hosts: `cosai.live`, `www.cosai.live`, `cosai-co.lovable.app`, and `id-preview--cef467cc-63ca-4c95-8e7e-b793f95c9a39.lovable.app`. Local testing additionally requires `localhost`.
5. Configure Apple's private email relay for `noreply@cosai-a7183.firebaseapp.com`, or the actual custom Firebase email sender. Separately register any app email sender used to reach Apple relay addresses.
6. Test with an Apple ID meeting Apple's two-factor authentication and iCloud sign-in requirements. Do not create accounts or link existing ones just to verify button rendering.

Apple membership may incur its published annual fee; this code adds no new dependency or subscription. Successful rendering and isolated provider tests do not prove a real Apple login works. Account deletion and Apple token revocation remain separate release requirements, not features of this button.

Sources: [Firebase Apple authentication](https://firebase.google.com/docs/auth/web/apple), [Apple Design Resources](https://developer.apple.com/design/resources/), [Apple Developer enrollment](https://developer.apple.com/programs/enroll/).