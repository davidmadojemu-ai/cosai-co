<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Keep admin password verification server-only with salted bcrypt over a SHA-256 prehash; why: encrypted environment credentials never enter browser code and long passwords are not truncated.
- Bind admin cookie signatures to the current password and separate session secret; why: changing either revokes existing sessions without replacing the current login system.
- Persist active admin-session fingerprints in the private Cloud session register and check it on every owner-cookie authorization; why: logout must revoke retained cookies across server instances without storing bearer tokens or touching customer records.
- Keep admin account profile details in Clerk, not a competing profile store; why: Clerk already owns account identities and live-data authorization.
- Treat browser-supplied assistant history only as user-role model context; why: callers cannot impersonate trusted assistant output.
- Return the same public waitlist acknowledgement for new and duplicate emails; why: signup must not disclose individual membership.
- Override cross-spawn to a patched release while upstream dependencies lag; why: preserve existing 3D features without the vulnerable transitive package.
- Waitlist reads/writes use only the owner's existing `public.waitlist` through `src/lib/waitlist.server.ts` and server-only `EXTERNAL_SUPABASE_URL` / `EXTERNAL_SUPABASE_SERVICE_ROLE_KEY`; missing configuration must fail closed, never fall back to another database. Why: registrations have exactly one source of truth.
- Keep Clerk account authentication and Neon contact/core-product storage independent from waitlist imports; load Neon only for contact operations. Why: a missing contact database must not prevent waitlist registration or counting.
- Showcase YouTube videos are configured only in `src/lib/showcase-videos.ts`; empty slots fall back to the interface preview. Why: only owner-approved third-party videos may be shown, never labelled as COSAi output.

- Active admin reporting uses `admin-data.functions.ts` with the existing signed owner cookie on every request; only its server module reads authoritative waitlist, Neon contacts and Clerk accounts. Why: public user sessions cannot retrieve private operational records.
- Admin reporting returns independent ready/unconfigured/error source results and derives charts and activity from returned records, never prototype state. Why: missing services cannot masquerade as real business data.
- Public account forms finish only after a real provider session exists, then redirect to `/workspace`; `/sign-in` and `/sign-up` share the existing account forms. Why: there is one ordinary-user authentication system and no public owner entry.
- Creator Workspace presentation lives in `creator-workspace.tsx` and calls the existing account-authorized script functions; scope query caches to the current account and never fabricate storage or allowance results. Why: launch repairs must preserve authentication and original data stores.
- Keep reusable tokens, base styles, Tailwind mappings and shared utilities in `src/theme.css`, imported by `src/index.ts`; keep preview-only selectors in `src/styles.css`. Why: attached libraries must carry their theme without depending on the author's root route.
- Keep new financial records private and isolated from legacy stores; checkout stays disabled until verified identity and fulfillment pass. Why: schema foundations must not accept money prematurely.
- Disable companion inference until verified account authorization and usage accounting exist. Why: hiding its control alone does not block paid endpoint abuse.

- Declare brand font faces in the shared theme using reachable font URLs; why: attached consumers do not inherit the preview document head.
- Workspace accounts sign in through Lovable Cloud behind `account-session.tsx` (browser) and `account-identity.server.ts` (server); components never call the provider directly except the account page and sign-out control. Why: the provider can be swapped again without touching the workspace or script storage.
- Only the signature-verified route `/api/public/payments/webhook` credits accounts, once per payment; test-mode purchases use a non-spendable `test:` owner key. Why: payments are verified before delivery and preview shares the live database.
- Offers live in `billing-catalog.ts`, the database package list and the provider's prices; change all three together. Why: checkout charges the provider's price.
- Workspace sections are `/workspace` child routes in `WorkspaceFrame`; their server functions call `requireAccountUserId`. Why: private access is verified on the server.
