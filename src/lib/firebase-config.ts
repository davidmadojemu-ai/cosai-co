/** Public web-app configuration supplied by the COSAi owner; never put private keys here. */
export const firebaseConfig = {
  apiKey: "AIzaSyCtkiueFa-VlAyQI_7P2gkiE-BVw41_BuU",
  authDomain: "cosai-a7183.firebaseapp.com",
  projectId: "cosai-a7183",
  storageBucket: "cosai-a7183.firebasestorage.app",
  messagingSenderId: "637081818925",
  appId: "1:637081818925:web:afbb09e6a39d7b35e325a4",
};

export function firebaseErrorMessage(error: unknown): string {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  switch (code) {
    case "auth/configuration-not-found":
    case "auth/operation-not-allowed":
      return "Firebase sign-in is not enabled yet. The site owner needs to enable this sign-in method in Firebase Authentication.";
    case "auth/unauthorized-domain":
      return "This website is not authorized for Firebase sign-in. The site owner needs to add its domain in Firebase Authentication.";
    case "auth/invalid-api-key":
    case "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
      return "Firebase could not validate this app’s configuration. Please contact COSAi support.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "The sign-in window was closed before it finished.";
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.";
    case "auth/account-exists-with-different-credential":
      return "This email already uses a different sign-in method. Use the method you originally signed up with. Accounts have not been linked.";
    case "auth/expired-action-code":
    case "auth/invalid-action-code":
      return "This sign-in link is invalid or expired. Open Sign In again to request a new link.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Unable to sign in. Check your email and sign-in method, or request a new email link.";
    case "auth/email-already-in-use": return "Unable to create an account with these details. Try signing in or resetting your password.";
    case "auth/weak-password": return "Choose a stronger password with at least six characters.";
    case "auth/too-many-requests": return "Too many attempts. Please try again later.";
    case "auth/network-request-failed": return "Unable to reach Firebase. Check your connection and try again.";
    default: return "Your account request could not complete. Please try again or contact COSAi support.";
  }
}
