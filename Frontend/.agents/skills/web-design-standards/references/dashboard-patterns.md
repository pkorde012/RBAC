# Dashboard and data-UI patterns

Use when the page shows KPIs, tables, charts, filters or forms. Dashboards are working tools: favour scanability, density and predictability.

Contents: App shell, Page header, Summary metrics, Tables, Charts, Filters and search, Forms, Feedback and states, Responsive behaviour.

## App shell

- Structure: `header` (top bar) and `nav` (sidebar) as landmarks, with content in a single `main`.
- Sidebar: 6 to 8 destinations maximum at top level, grouped by task; text label next to every icon; current page marked with `aria-current="page"` and a visible active style (background plus text weight or colour, not colour alone).
- Collapse the sidebar into a menu button below about 1024 px. The menu button needs an accessible name and `aria-expanded`.
- Top bar holds global things only: search, notifications, account menu. Page-specific actions belong in the page header.
- Content area: fluid with 24 px padding on desktop (16 px on mobile). Cap reading-heavy regions at about 75ch; data regions may use full width up to about 1440 px.

## Page header

- Left: `h1` (24 px, semibold) and an optional one-line description in secondary text.
- Right: the page's primary action (one) and at most one or two secondary actions.
- No hero banners, no greeting with emoji. A date range or scope selector sits here only if it controls the whole page.

## Summary metrics (KPIs)

- Order by what the user needs to decide, not by habit. Three to five at most.
- Each shows: label, value, unit, period. A comparison appears only if it is meaningful and states its basis ("vs previous 7 days").
- Delta: use an arrow or sign plus text ("+4.2%"), with colour as reinforcement only. Do not colour every delta green; a rising error count is not good news.
- Value uses `tabular-nums`, 24 to 30 px semibold; label 14 px secondary. No icon tile needed.
- If a metric is clickable it is a link or button with a visible hover and focus state; otherwise it is plain text.

## Tables

- Use a real `<table>` with `<thead>`, `<th scope="col">`, and a `<caption>` or accessible name.
- Left-align text, right-align numbers (with `tabular-nums`), keep units in the column header.
- Row height 44 to 52 px (36 to 40 px dense); subtle row separators, not heavy gridlines; hover highlight on rows only if rows are interactive.
- Sortable columns: header is a `button` with `aria-sort` on the `th`; show direction with an icon plus accessible text.
- Sticky header for long tables; pagination or virtual scroll beyond about 50 rows; show total count and current range.
- Dates in one consistent format (and timezone where it matters); long text truncates with a title or expandable detail, not by breaking layout.
- Status uses a badge with text ("Paid", "Overdue"), not a coloured dot alone.
- On narrow screens: scroll horizontally inside a wrapper (`overflow-x: auto`) with the first column sticky, or restructure to stacked rows. Never let the page itself scroll sideways.
- Row actions: one visible primary action or an overflow menu with an accessible name ("Actions for invoice 1042").

## Charts

- Pick by question: trend over time is a line; comparison across categories is bars (horizontal when labels are long); part-to-whole is a stacked bar or, with 5 or fewer segments, a donut. Avoid 3D, dual axes and decorative gradients.
- Always: title stating what is measured, units on axes, labelled axes or direct labels, a legend only when more than one series, zero baseline for bars.
- Colour: one hue for a single series; for multiple series use a colour-blind-safe set and vary line style or markers too. Gridlines light and few.
- Provide a text alternative: a short summary sentence adjacent to the chart, and a way to see the data as a table when it matters.
- Tooltips show exact values and are reachable by keyboard where the library allows it.
- Give charts a fixed aspect ratio or height so loading does not shift layout (CLS).

## Filters and search

- Place filters directly above the data they control. Show active filters as removable chips and provide "Clear all".
- Search input has a visible label or `aria-label`, a clear button, and debounced input.
- Date ranges offer presets (Last 7 days, Last 30 days, Custom) and display the selected range in text.
- URL reflects filter state where practical so views are shareable and back-button friendly.

## Forms

- Visible label above each field (placeholders are not labels); help text below; required fields marked with text, not only an asterisk.
- Validate on blur and on submit; show the error next to the field in text, associate it with `aria-describedby`, and move focus to the first error on submit.
- Group related fields; single-column layout by default; button row aligned consistently with the primary action first in reading order.
- Destructive actions use a confirmation dialog that names the object and the consequence; the destructive button is labelled with the action ("Delete project"), not "OK".

## Feedback and states

Every data region needs all of these:

| State | Pattern |
|---|---|
| Loading | Skeleton matching final layout, or inline spinner for small regions; set `aria-busy` |
| Empty | One sentence saying what belongs here and one action to add it |
| Error | What failed, what the user can do, and a retry action; no generic "Something went wrong" |
| Partial / stale | Timestamp "Updated 3 min ago" where freshness matters |
| Success | Toast or inline confirmation using the same verb as the action ("Changes saved"); toast is announced with `role="status"` |

## Responsive behaviour

| Width | Behaviour |
|---|---|
| 1440 and up | Full shell; multi-column grid for panels |
| 1024 to 1439 | Sidebar may collapse to icons; panels reflow to two columns |
| 768 to 1023 | Sidebar becomes a menu; panels stack to one or two columns |
| Under 768 | Single column; tables scroll or stack; primary action stays reachable; no hover-only controls |
