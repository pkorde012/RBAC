# Design tokens

Read this before writing any CSS. If the project already has tokens, extend them and map to these roles. If it has none, create them using this structure. The values are starting points: replace the brand colour with the project's own and verify contrast with a checker before shipping.

Contents: Rules, Token template, Tailwind mapping, Dark mode, Type scale usage, Component sizing.

## Rules

1. Components reference semantic roles (`--color-text-muted`), never raw palette values (`--gray-500`) and never hex.
2. Spacing, type and radius come from fixed scales. If you want a value that is not on the scale, reconsider the layout first.
3. Colours are defined as roles: surface, text, border, brand, semantic.
4. Keep the token file as the single source of truth. Add one token at a time, with a reason.

## Token template (plain CSS)

```css
:root {
  /* Spacing: 4px base */
  --space-1: 0.25rem;  /* 4  */
  --space-2: 0.5rem;   /* 8  */
  --space-3: 0.75rem;  /* 12 */
  --space-4: 1rem;     /* 16 */
  --space-5: 1.5rem;   /* 24 */
  --space-6: 2rem;     /* 32 */
  --space-7: 3rem;     /* 48 */
  --space-8: 4rem;     /* 64 */

  /* Type */
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --text-xs: 0.75rem;    /* 12: captions, badges only */
  --text-sm: 0.875rem;   /* 14: table cells, secondary text */
  --text-base: 1rem;     /* 16: body */
  --text-lg: 1.125rem;   /* 18 */
  --text-xl: 1.25rem;    /* 20: section titles */
  --text-2xl: 1.5rem;    /* 24: page title */
  --text-3xl: 1.875rem;  /* 30: rare */
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;

  /* Radius: by component size */
  --radius-sm: 4px;    /* badges, inputs inside tables */
  --radius-md: 6px;    /* buttons, inputs */
  --radius-lg: 10px;   /* cards, dialogs */
  --radius-full: 9999px; /* avatars, pills */

  /* Elevation: floating layers only */
  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.06);
  --shadow-md: 0 4px 12px rgb(0 0 0 / 0.10);

  /* Colour roles (light). Brand is a placeholder: replace with the project's colour. */
  --color-bg: #f9fafb;
  --color-surface: #ffffff;
  --color-surface-muted: #f3f4f6;
  --color-border: #e5e7eb;
  --color-border-strong: #d1d5db;
  --color-text: #111827;
  --color-text-secondary: #4b5563;
  --color-text-muted: #6b7280;   /* about 4.8:1 on white; do not go lighter for text */
  --color-brand: #2563eb;        /* placeholder */
  --color-brand-hover: #1d4ed8;
  --color-on-brand: #ffffff;
  --color-focus: #2563eb;
  --color-success: #15803d;
  --color-warning: #b45309;
  --color-danger: #b91c1c;
  --color-info: #1d4ed8;
  --color-success-bg: #f0fdf4;
  --color-warning-bg: #fffbeb;
  --color-danger-bg: #fef2f2;
  --color-info-bg: #eff6ff;

  /* Motion */
  --duration-fast: 120ms;
  --duration-base: 200ms;
  --ease-out: cubic-bezier(0.2, 0, 0, 1);

  /* Layers */
  --z-sticky: 10;
  --z-dropdown: 20;
  --z-dialog: 30;
  --z-toast: 40;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}
```

## Tailwind mapping

- Tailwind v3: put these values in `theme.extend` in `tailwind.config`, with semantic names (`colors.surface`, `colors.text.muted`), pointing at the CSS variables.
- Tailwind v4: declare them in `@theme` in the main CSS file.
- Avoid arbitrary values (`w-[347px]`). If the scale does not fit, change the layout or add a token.
- Keep the default palette available only if the project already uses it; otherwise reference the semantic roles.

## Dark mode

Only if the project supports it or the user asks. Do not invert colours; define a second set of the same roles:

- Page background about `#0f1115`, raised surface about `#171a21`, border about `#2a2f3a`, text about `#e6e8ec`, muted text about `#a0a7b4`.
- Express depth with lighter surfaces, not shadows.
- Slightly desaturate and lighten brand and semantic colours; re-check contrast on the dark surfaces.
- Switch via `prefers-color-scheme` and an optional `data-theme` attribute, using the same token names.

## Type scale usage

| Use | Size | Weight |
|---|---|---|
| Page title (`h1`) | 24 px | 600 |
| Section title (`h2`) | 18 to 20 px | 600 |
| Card or panel title (`h3`) | 16 px | 600 |
| Body | 16 px | 400 |
| Table cells, form help, secondary | 14 px | 400 |
| Badges, captions | 12 px | 500 |

Dashboards stay compact: avoid headings above 30 px inside the app shell.

## Component sizing

| Component | Height or size |
|---|---|
| Button / input (default) | 36 px |
| Button / input (compact, tables and toolbars) | 32 px |
| Button / input (large, primary touch) | 44 px |
| Icon | 16 / 20 / 24 px |
| Avatar | 24 / 32 / 40 px |
| Table row | 44 to 52 px comfortable, 36 to 40 px dense |
| Top bar | 56 to 64 px |
| Sidebar | 240 to 264 px expanded; 64 to 72 px collapsed |
