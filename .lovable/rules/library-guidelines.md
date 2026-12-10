# COSAi — Guidelines

## Components

The design system exports these components — import them from `@ws-ef23cc37e51c30c2ecec/cef467cc-63ca-4c95-8e7e-b793f95c9a39` and compose them before building anything from scratch:

`ActivityGlobe`

Per-component details (import stanzas, props, variants, examples) live in `.lovable/rules/libraries/{slug}/components.md` — on disk, not auto-loaded. Read that file or the component source when the name alone isn't enough.

## Theme Files

The design system's theme is delivered through the following files. The author's original source files carry the full wiring the design system needs — variable declarations, framework-specific directives, provider objects, etc. — and are the canonical import target.

- `@ws-ef23cc37e51c30c2ecec/cef467cc-63ca-4c95-8e7e-b793f95c9a39/lib/theme` (source — preferred import)
- `@ws-ef23cc37e51c30c2ecec/cef467cc-63ca-4c95-8e7e-b793f95c9a39/styles.css` (source — preferred import)
- `@ws-ef23cc37e51c30c2ecec/cef467cc-63ca-4c95-8e7e-b793f95c9a39/dist/tokens.css` (auto-generated flat list of CSS custom properties — a raw-values fallback only; does NOT carry framework-specific wiring that the source files above provide)

