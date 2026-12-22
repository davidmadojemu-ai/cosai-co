/** Plain-language account errors; provider details stay out of the page. */
export function accountErrorMessage(error: unknown): string {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 0;
  switch (code) {
    case "otp_expired":
    case "flow_state_expired":
    case "flow_state_not_found":
    case "bad_code_verifier":
    case "access_denied":
      return "This sign-in link is invalid or expired. Request a new link below.";
    case "email_address_invalid":
    case "validation_failed":
      return "Enter a valid email address.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "signup_disabled":
    case "email_provider_disabled":
    case "otp_disabled":
    case "provider_disabled":
      return "This sign-in method is not available right now. Try another method or contact COSAi support.";
    case "user_banned":
      return "This account cannot sign in. Please contact COSAi support.";
    default:
      if (status === 429) return "Too many attempts. Please wait a few minutes and try again.";
      return "Your account request could not complete. Please try again or contact COSAi support.";
  }
}
