---
description: "Brand assets shipped by the COSAi design system (logos, icons, illustrations, photography, fonts, videos) with exact import paths. Read before adding any logo, icon, illustration, image, video, or font to the app: use these real assets instead of placeholders, stock photos, or generated images."
---

# COSAi — Assets

These files are copied into `src/design-system/{slug}/assets/` in this project — never generate, placeholder, or substitute an asset that exists here.

Raw files import directly, e.g. `import logo from "@/design-system/{slug}/assets/logos/logo.svg"`.
R2 pointer files (`.asset.json`) are imported as JSON — use the `url` property, e.g. `import hero from "@/design-system/{slug}/assets/hero.png.asset.json"` then `<img src={hero.url} />`.
The full machine-readable catalog lives in this library's `design-system.json` (`assets` array).

## Logos

- `@/design-system/{slug}/assets/logos/apple-sign-in-black.svg` (svg)
- `@/design-system/{slug}/assets/logos/apple-sign-in-white.svg` (svg)
- `@/design-system/{slug}/assets/logos/elevenlabs-mark.svg` (svg)
- `@/design-system/{slug}/assets/logos/gemini-mark.svg` (svg)
- `@/design-system/{slug}/assets/logos/google-flow-mark.png` (png)
- `@/design-system/{slug}/assets/logos/google-flow-mark.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/logos/hailuo-mark.png` (png)
- `@/design-system/{slug}/assets/logos/hailuo-mark.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/logos/higgsfield-mark.png` (png)
- `@/design-system/{slug}/assets/logos/higgsfield-mark.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/logos/humanizer-mark.png` (png)
- `@/design-system/{slug}/assets/logos/humanizer-mark.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/logos/kling-mark.png` (png)
- `@/design-system/{slug}/assets/logos/kling-mark.png.asset.json` (png, R2 pointer)
- `@/design-system/{slug}/assets/logos/paddle-mark.svg` (svg)
- `@/design-system/{slug}/assets/logos/runway-mark.png` (png)
- `@/design-system/{slug}/assets/logos/runway-mark.png.asset.json` (png, R2 pointer)

## Videos

- `@/design-system/{slug}/assets/studios/ai-video-input.mp4.asset.json` (mp4, R2 pointer)
- `@/design-system/{slug}/assets/studios/ai-video-output.mp4.asset.json` (mp4, R2 pointer)

## Images

- `@/design-system/{slug}/assets/studios/roblox-gameplay.jpg.asset.json` (jpg, R2 pointer)
- `@/design-system/{slug}/assets/studios/roblox-run.jpg.asset.json` (jpg, R2 pointer)
- `@/design-system/{slug}/assets/studios/sora-thumbnail.jpg.asset.json` (jpg, R2 pointer)

