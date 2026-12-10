## Launch preparation — current Phase 1 (December 10, 2026)
- [x] Read the latest phased launch brief; audit existing auth, data paths and configuration without changing records
- [x] Verify original waitlist: 116 rows / 116 unique valid emails; anonymous read denied
- [x] Inventory existing Cloud tables and users; prepare the smallest file plan and safe migration checkpoint in `docs/launch-phase-1-audit.md`
- [x] Run 55 isolated current-flow tests for waitlist privacy, account handling and admin authorization; no live signup records created
- [x] Record owner's data-location choice: Cloud account sign-in only; keep existing core/contact and waitlist data in their original stores
- [x] Revise Phase 1 approach to private Cloud-to-legacy identity mapping without business-data relocation
- [ ] Obtain authorized read-only Clerk/Neon inventories (server credentials absent here; do not assume zero users or records)
- [ ] Implement and verify Cloud-only account auth, profiles, protected roles and additive identity mapping after existing-account/ownership inventories are reviewed; preserve current sign-in meanwhile
- [ ] Confirm owner login before retiring any auth path; keep Clerk installed until confirmed
- [ ] Stop after Phase 1; do not start Phase 2 without a new Continue

## Earlier master platform work — deferred to the latest launch phases
- [ ] Audit Clerk, external Supabase, Neon, Vercel, admin, contact and deployment dependencies without exposing credentials
- [ ] Preserve all existing records; prepare a verified external-Supabase schema and contact migration plan before retiring any Neon dependency
- [ ] Finish the authenticated responsive Creator Workspace with real empty, loading and error states
- [ ] Complete private Script Studio generation, editing, projects, humanization, translation and history through the configured Gemini model
- [ ] Enforce two free complete generations per UTC month atomically; failed generations consume nothing
- [ ] Add configurable credit costs and USD-only packages; keep checkout unavailable until merchant eligibility and credentials are verified
- [ ] Add server-verified, idempotent Paystack checkout/webhook foundations without simulating payments
- [ ] Extend real admin reporting only where authoritative records exist
- [ ] Test authorization, data isolation, generation, allowance, billing safeguards, routes and mobile layouts; no Production deployment or PR #21 merge
- [ ] Reconcile the new USD-only package requirement: Starter 20/$4.99, Creator 50/$9.99, Pro 120/$19.99, Studio 280/$39.99; verify merchant USD eligibility before enabling checkout

## Selected security fixes (December 5, 2026)
- [x] Persist revocable owner sessions and reject retained cookies after logout; verify login, session checks and private reporting
- [ ] Protect paid companion replies from anonymous requests (held: confirmation needed before restricting existing public access)
- [ ] Update only the two selected scan findings (admin-session finding fixed; companion remains active pending approval); preserve customer records and production pause

## Phase 1 — Creator Workspace and AI Script Writer (December 4, 2026)
- [ ] Audit Clerk, Neon and Supabase configuration without exposing credentials; identify manual setup
- [ ] Build authenticated Creator Workspace navigation: Overview, AI Script Writer, My Scripts, Usage & Credits, Settings
- [ ] Add secure Gemini script generation, humanization and translation with all requested formats and inputs
- [ ] Enforce two complete free generations per calendar month server-side; failed generations do not deduct usage
- [ ] Add private per-user script save, edit, rename, delete, copy, export and history
- [ ] Prepare legitimate public-video reference research with real source links and no fabricated results
- [ ] Add focused tests and verify desktop/mobile workspace flows; preserve admin, public design, PR #21 and production pause

# CreatorOS AI roadmap

## Final verification and watermark removal (December 4, 2026)
- [x] Check public website, account pages and admin entry at mobile and desktop sizes; no horizontal overflow or public owner links
- [x] Verify no visible Lovable branding component exists in public/admin source; preserve operational integrations
- [x] Re-run 31 focused admin reporting, authorization and account routing tests successfully
- [ ] Hide platform-injected badge across public and admin pages (blocked: workspace is Free; tool requires Pro or higher and editor access)
- [x] Preserve production deployment pause and PR #21; no deployment or merge

## Real admin data and public authentication (December 3, 2026)
- [x] Audit all active admin metrics, charts, activity and statuses against their sources
- [x] Replace active prototype reporting with protected real waitlist/Clerk/Neon readers and independent unavailable states
- [x] Remove the public padlock and owner links; attempted platform badge removal (blocked: Pro plan and editor role required)
- [x] Public Sign Up and Sign In share Clerk forms, collect full name and confirmation, and redirect completed authentication to Creator Workspace
- [x] Preserve server-side owner-cookie authorization; verify login/logout, real waitlist directory and unauthorized endpoint tests
- [x] Run 52 focused tests; browser-check desktop flow and mobile overflow without database writes
- [ ] Verify actual public signup, existing-user login and password-reset delivery (blocked: absent Clerk server configuration and no authorised Clerk test account)
- [ ] Verify real contact and registered-user counts (blocked: DATABASE_URL and CLERK_SECRET_KEY absent in this environment)
- [ ] Remove hosting badge (blocked: Pro plan and editor role required)
- [x] Finish mobile visual verification (December 4: settled sign-up and admin entry checked; no overflow)
- [x] Report exact changes and remaining configuration; no PR #21 merge or production deployment

## Admin access and deployment verification (December 2, 2026)
- [ ] Verify stored admin profile details through Clerk (blocked: Clerk server credentials absent in Lovable; no verified Clerk session)
- [x] Pause automatic Vercel Production builds before saving changes (owner approved; Preview builds remain enabled)
- [x] Inspect existing admin password login, Clerk owner checks and protected APIs
- [x] Provide private password setup with secure hashing and separate random session secret
- [x] Verify actual owner password login, logout, refresh, expiry rules and unauthorized requests without changing dashboard design (21 focused tests)
- [x] Diagnose Vercel waitlist configuration without modifying registrations: aggregate request returns Count unavailable; required external database variables absent
- [ ] Verify matching counts in Vercel Preview (blocked: missing external waitlist variables and Vercel Preview sign-in protection)
- [x] Document verified settings and manual actions; do not manually deploy Production or merge PR #21

## Selected security fixes (December 2, 2026)
- [x] Prevent browser history from supplying trusted assistant roles
- [x] Remove public waitlist membership disclosure while retaining duplicate prevention and alerts
- [x] Patch the selected critical transitive dependency and verify the three fixes (17 focused tests; actual assistant response; desktop/mobile checks)

## Infrastructure restoration (December 1, 2026)
- [ ] Audit original waitlist connection, schema, aggregate count and anonymous access without modifying records
- [ ] Make the original waitlist fail closed instead of falling back to another database; isolate Neon contact dependencies
- [ ] Verify normalization, duplicate handling, database-confirmed success and count/error behavior with focused tests
- [ ] Verify existing GitHub repository, branches and draft PR #21 without merging or reconnecting
- [ ] Inspect Vercel project, environment assignments and Preview deployment (blocked until Vercel access is available)
- [ ] Verify desktop/mobile public flow without unauthorized production test records
- [ ] Document statuses, environment names, limitations and remaining manual actions

## Final improvements (Nov 16)
- [x] Countdown restored in waitlist section (fixed deadline kept)
- [x] Social publishing diagram left-aligned
- [x] Animated 3D sign-in / sign-up pages
- [x] Mobile sideways-scroll fix; appearance label fix
- [x] Existing Supabase as waitlist source of truth (table `waitlist`, 17 rows kept; 3 site signups were already there)
- [x] Admin email on new signup — handled by the owner's Supabase-side setup (fires on every insert into `waitlist`)
- [x] Real YouTube videos in Video Generator / Video Editor (owner-supplied links)

## Current refinements
- [ ] Automatic and persistent Light / Dark / System themes
- [ ] Real assistant with animated water-drop entry point
- [ ] Relevant YouTube and Roblox studio examples; choreographed editor/export previews
- [ ] Minimal logo lockup and vertical social publishing sequence
- [ ] Separate Video Analytics capability with honest data limitations
- [ ] Preserve waitlist data and fixed launch date; update countdown end state
- [ ] Compact footer with official email; social URLs pending owner
- [ ] Desktop/mobile and functional verification

## Done (dark v1)
- [x] Design system, header/footer, hero, showcase, features, workflow, benefits, pricing placeholders, waitlist, testimonials placeholders, pages

## Master brief v2 (12:10 UTC Nov 15)
- [ ] Social distribution: COSAi → YouTube / TikTok / Instagram / Facebook, radial, official colours
- [ ] Switch to light-first theme (white/light neutral surfaces allowed + 7 brand colours)
- [ ] Nav: Home, Features, Ecosystem, Pricing, About, Sign In, Get Started (sticky)
- [ ] Hero copy update ("Plan, create and grow…"), CTAs Get Started + Explore COSAi, 3D floating UI
- [ ] Circular ecosystem: COSAi centre + 11 tools (CapCut, Google Flow, OpenAI, Claude, Humanizer, ElevenLabs, Higgsfield, Kling, Runway, Luma, Hailuo), orbit rings, pulses, hover
- [ ] Showcase as 7 connected stages (plan, script, voice, visuals/video, edit, publish, grow)
- [ ] Features: 9 capabilities (incl. workflow automation, publishing, productivity)
- [ ] Workflow: IDEA → SCRIPT → VOICEOVER → VISUALS → VIDEO → PUBLISH → GROW
- [ ] Benefits copy update
- [ ] Waitlist copy: "Be Among the First to Experience COSAi.", placeholder "@youremail.com", counter refresh
- [ ] Countdown: fixed launch timestamp = start + 102d 2h 20m 20s; "WE'RE LIVE!" at zero
- [ ] "Accounts open at launch" 3D section
- [ ] Real auth: split-screen 3D sign-in / sign-up / forgot / reset, Google, dashboard redirect
- [ ] Footer refresh (brand description, product links, contact, copyright)
- [ ] Verify desktop + mobile, waitlist + auth end-to-end
