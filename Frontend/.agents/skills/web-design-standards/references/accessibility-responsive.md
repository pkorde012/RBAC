# Accessibility and responsive checklist

Target: WCAG 2.2 Level AA. Use this to audit in Phase 2 and verify in Phase 5.

Contents: Structure, Keyboard and focus, Colour and contrast, Forms, Images and icons, Motion, Responsive, Performance, Quick verification.

## Structure

- [ ] One `h1`; headings descend without skipping levels; headings are not chosen for size
- [ ] Landmarks: `header`, `nav`, `main` (one), `footer` where applicable; multiple `nav` elements have distinct `aria-label`s
- [ ] A "Skip to main content" link is the first focusable element on multi-section pages
- [ ] Lists use `ul`/`ol`; data uses `table`; buttons are `button`; navigation uses `a`
- [ ] `lang` is set on `html`; page `title` describes the page
- [ ] ARIA is used only where native HTML cannot do the job

## Keyboard and focus

- [ ] Every interactive element is reachable and operable by keyboard; tab order follows visual order
- [ ] `:focus-visible` is clear, at least 2 px, with 3:1 contrast against adjacent colours; focus is never fully hidden under sticky bars (WCAG 2.4.11)
- [ ] Dialogs trap focus, close on Escape, and return focus to the trigger
- [ ] Menus and tabs follow expected arrow-key behaviour (prefer a tested component library)
- [ ] No keyboard traps

## Colour and contrast

- [ ] Body and secondary text at least 4.5:1; large text (24 px, or 18.66 px bold) at least 3:1
- [ ] Icons, input borders, chart lines and focus rings at least 3:1 against their background
- [ ] Meaning is never carried by colour alone (add text, icon, or pattern)
- [ ] Disabled controls look disabled but their labels remain readable
- [ ] Text over images or gradients has a solid or scrimmed backing

## Forms

- [ ] Every input has a programmatically associated `label`
- [ ] Errors are text, linked via `aria-describedby`, and announced
- [ ] Correct `type`, `autocomplete` and `inputmode` set
- [ ] Do not require re-entering data already provided in the same flow (WCAG 3.3.7)

## Images and icons

- [ ] Informative images have meaningful `alt`; decorative images use `alt=""`
- [ ] Icon-only buttons have an accessible name; decorative icons are `aria-hidden="true"`
- [ ] Charts have a text summary or data table alternative

## Motion

- [ ] Nothing flashes more than three times per second
- [ ] Auto-playing or looping motion can be paused, or is removed
- [ ] `prefers-reduced-motion: reduce` disables non-essential transitions and animations

## Responsive

- [ ] `<meta name="viewport" content="width=device-width, initial-scale=1">` present; zoom not disabled
- [ ] Mobile-first CSS; the same breakpoint set across components
- [ ] No horizontal page scroll at 320 CSS px (WCAG 1.4.10); only contained regions such as tables may scroll
- [ ] Text can be resized to 200% without loss of content
- [ ] Touch targets at least 24x24 CSS px (WCAG 2.5.8), 44 px for primary mobile controls, with spacing between them
- [ ] No functionality that depends on hover alone
- [ ] Use relative units (`rem`, `%`, `ch`) for type and layout; `min-height` rather than fixed `height` for text containers
- [ ] Images and media have intrinsic or explicit dimensions and `max-width: 100%`

## Performance (affects perceived quality)

- [ ] Reserve space for images, charts and async content to keep layout shift low (CLS under 0.1)
- [ ] Largest content element renders promptly (LCP under 2.5 s on a typical connection)
- [ ] Interactions respond quickly (INP under 200 ms); avoid heavy work on the main thread during input
- [ ] Fonts: at most one family, 2 to 3 weights, `font-display: swap`; prefer the system stack
- [ ] Lazy-load below-the-fold images and heavy chart code

## Quick verification

1. Tab through the whole page without a mouse.
2. Zoom the browser to 200% and resize to 320 px wide.
3. Run Lighthouse (Accessibility and Best Practices) or axe DevTools; fix all serious and critical issues.
4. Check contrast of the muted text, placeholder, disabled and badge colours specifically; these fail most often.
5. Emulate `prefers-reduced-motion: reduce` and confirm motion stops.
