# Theming and Contrast Guide

## Model

A theme is three choices stored in `ecom.prefs`: **mode** (`light`, `dark`, `system`), **accent** preset and **background** preset. `buildTokens(mode, accent, bg)` (`libs/design-tokens/src/tokens.ts`) turns them into CSS custom properties on `<html>`: surfaces, borders, text, muted text, links, focus ring, button fill and label, status colours (success, warning, error, info).

Every foreground/background pair is **made** to pass inside the token builder (`ensureContrast`), not tuned by eye: body text targets 11:1, muted text 4.6:1 on the lightest surface it can appear on, links and accent text 4.5:1, UI accents and focus rings 3:1, button labels 4.5:1 on both normal and hover fills, status text 4.5:1.

## Presets

Ten accent x background presets: Ocean Breeze (default), Emerald Garden, Sunset Orange, Royal Purple, Rose Quartz, Teal Lagoon, Golden Sand, Crimson Slate, Indigo Night, Mono Graphite. Pick them in the header Theme menu (also on Account -> Settings).

## No flash on load

The final tokens are persisted as `ecom.tokens` (`{k: "mode|accent|bg", v: vars}`). A tiny inline script (`THEME_BOOT_SCRIPT`, inlined in `apps/shell/src/index.html`, also used by the Next apps) re-applies them before first paint and listens to the system colour scheme for `system` mode. Remotes inherit the variables because they render inside the shell document; Next frames receive `theme` messages and apply the same tokens.

## Verifying contrast

```bash
node tools/contrast-report.mjs
```

It evaluates 20 palettes (10 presets x light/dark) with 17 checks each: body, card and raised text, muted text on all three surfaces, primary button label (normal and hover), links, focus ring, UI accent, status colours, input border. Current result: **340 checks, 0 failures** (minimum ratios are printed beside each result; AA is 4.5 for text and 3 for UI parts, the design targets higher for body text). The script exits non-zero on any failure, so it can gate a build.

## Adding a preset

Add an entry in `libs/design-tokens/src/presets.ts` (id, name, accent, bgLight, bgDark), run the contrast report, add the name to the i18n dictionary (`libs/i18n/src/dict/common.ts`). Nothing else changes.

## Rules for components

Use variables only (`var(--text)`, `var(--accent)`, ...), never literal colours; use the shared status classes (`.badge.ok|warn|err|info`, `.alert`) so contrast stays guaranteed in every theme.
