export const ACCOUNT_DESTINATION = "/workspace";

export function accountRegistration(fullName: string, email: string, password: string, confirmPassword: string) {
  const [firstName, ...rest] = fullName.trim().split(/\s+/u);
  if (!firstName) throw new Error("Full name is required.");
  if (password !== confirmPassword) throw new Error("Passwords must match.");
  return { firstName, lastName: rest.join(" "), emailAddress: email.trim().toLowerCase(), password };
}

export async function completeAccountAuthentication(result: { error?: unknown }, navigate: () => void) {
  if (result.error) throw result.error;
  navigate();
}
