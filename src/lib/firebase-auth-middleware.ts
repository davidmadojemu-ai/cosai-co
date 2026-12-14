import { createMiddleware } from "@tanstack/react-start";

/** Firebase credentials travel only in the request header, never in user data. */
export const attachFirebaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const { getFirebaseAuth } = await import("./firebase-browser");
  const auth = await getFirebaseAuth();
  await auth.authStateReady();
  const token = await auth.currentUser?.getIdToken();
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});
