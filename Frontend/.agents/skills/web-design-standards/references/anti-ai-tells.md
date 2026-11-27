# Anti-AI tells

"Looks AI-made" is not about the tool. It is about unmotivated, uniform, generic choices: the same radius, shadow and gradient on everything, template copy, and a layout copied from a thousand starter kits. Each tell below is a signal that a decision was defaulted rather than made. Fix the underlying decision, do not just delete the effect.

Contents: Visual, Layout, Typography, Motion, Content and data, Code-level, Do not overcorrect.

## Visual

| Tell | Why it reads as generated | Standard replacement |
|---|---|---|
| Purple, indigo or violet-to-blue gradients on buttons, headers, backgrounds | The default palette of generated UIs | Flat fill in the project's brand colour; gradient only if it is in the brand guide |
| Gradient text, glowing borders, neon shadows | Decoration with no information | Solid text colour; use weight and size for emphasis |
| Glassmorphism (`backdrop-blur` plus translucent white) on ordinary panels | Applied everywhere regardless of what is behind it | Opaque surfaces with a 1px border |
| Decorative blurred blobs or orbs in the background | Pure filler | Plain background colour |
| Every element `rounded-2xl` with the same soft shadow | One style applied to everything, so no hierarchy | Radius by component size (for example 4 / 6 / 10 px); shadow only on floating layers (menus, dialogs) |
| Icon inside a tinted rounded square above every card | Template card pattern | Inline icon beside the label, or no icon if it adds nothing |
| Emoji used as icons or in headings | Stand-in for a real icon set | One consistent icon library |
| Default Tailwind indigo-500 / slate-900 left untouched | No brand decision was made | Tokens derived from the brand or a deliberate single accent |
| Pure `#000` text on pure `#fff`, or very pale grey text on white | Neither considered nor accessible | Near-black text token; secondary text at least 4.5:1 |
| Different icon libraries or stroke weights mixed | Pieced together from snippets | One set, one stroke weight |

## Layout

| Tell | Why | Standard replacement |
|---|---|---|
| Dashboard = four identical KPI cards, then a line chart beside a donut chart, then "Recent activity" | The most common generated dashboard | Order by the user's actual task; size regions by importance, not uniformly |
| Cards nested inside cards, every block in a bordered card | Container overuse | Group with spacing and headings; use a card only to delimit a distinct object |
| Everything centred, large hero-style headings on an app page | Landing-page habits in a tool | Left-aligned, compact page header (`h1` plus one-line description plus primary action) |
| Sidebar with a gradient "Upgrade to Pro" card | Template filler | Remove unless the product has plans |
| Equal-width three-column grids regardless of content | Grid chosen before content | Column widths follow content (tables wide, filters narrow) |
| Excess whitespace and oversized padding | Marketing-page spacing | Dense, scannable spacing on the 4px scale |

## Typography

| Tell | Why | Standard replacement |
|---|---|---|
| All-caps, letter-spaced eyebrow above every heading | Template chrome | Remove, or use sentence-case section titles only where they help scanning |
| One word in a heading in a different colour, italic or gradient | Common generated flourish | Uniform heading style |
| Labels like `WORD — fragment`, meta strings joined with ` · `, `→` appended to every link | Template punctuation | Plain labels; separate metadata with layout, not punctuation |
| Numbered markers (01 / 02 / 03) on content that is not a sequence | Decoration | Only number real steps |
| Monospace font used for ordinary small labels | Developer-aesthetic filler | Monospace only for code, IDs, and tabular data where alignment matters |
| Many font sizes and weights with no scale | Ad hoc | Fixed scale, 2 to 3 weights |

## Motion

| Tell | Why | Standard replacement |
|---|---|---|
| Fade-and-slide-up on every section at load | Generic entrance effect | No entrance animation, or one deliberate load sequence |
| `hover:scale-105` or lift on every card | Hover effects with no meaning | Hover affects only interactive elements and changes colour or border |
| Pulsing, bouncing, shimmering badges and buttons | Attention-seeking | Static; use skeletons only for loading |
| Animations ignoring `prefers-reduced-motion` | Accessibility miss | Wrap in a media query or disable under reduce |

## Content and data

| Tell | Why | Standard replacement |
|---|---|---|
| "Welcome back, John! 👋", "Unlock the power of...", "Seamlessly", "Supercharge", "Elevate" | Marketing filler | State what the screen is for: "Dashboard", "Orders this week" |
| Placeholder names (John Doe, Acme Inc), round numbers, lorem ipsum | Obviously fake | Realistic, varied, unrounded sample data, labelled as mock in code; or real data |
| Every KPI has a green up-arrow and "+12.5% from last month" | Template pattern | Show a delta only when meaningful; state the comparison period and direction in text, not colour alone |
| Generic empty states ("No data") and vague errors ("Something went wrong") | Unhelpful | Say what is missing and what to do next; errors state cause and fix |
| Buttons labelled "Submit", "Click here", "Get started" | Vague | Verb plus object: "Save changes", "Export CSV" |
| Mixed casing (Title Case in some places, sentence case in others) | Inconsistent | Sentence case everywhere |

## Code-level

| Tell | Standard replacement |
|---|---|
| Arbitrary values (`w-[347px]`, `mt-[13px]`, hard-coded hex) | Token or scale value |
| `div` with `onClick` instead of `button` | Semantic element |
| Repeated near-identical card, button or badge markup | One component with variants |
| Inline `style={{...}}` for visual styling | Class or token |
| Different breakpoints per component | One breakpoint set |

## Search command

Run from the project root to find likely leftovers (adjust the path and extensions):

```bash
rg -n "bg-gradient|from-(purple|indigo|violet|fuchsia)|to-(purple|indigo|violet|pink)|bg-clip-text|backdrop-blur|blur-(2xl|3xl)|animate-(pulse|bounce|ping)|hover:(scale|-translate)|rounded-(2xl|3xl)|shadow-(xl|2xl)|tracking-(widest|wider)|uppercase" src
rg -n "#[0-9a-fA-F]{3,8}\b|\[[0-9]+px\]" src --glob "*.{tsx,jsx,vue,svelte,css}"
rg -n "onClick" src --glob "*.{tsx,jsx}" | rg "<(div|span)"
```

## Do not overcorrect

- If the project's brand guide requires a gradient, uppercase labels or rounded cards, keep them, and apply them consistently.
- Do not replace everything with bare, unstyled HTML. The target is a coherent, quiet system, not an absence of design.
- A real sequence may be numbered; a real status may be uppercase. The test is whether the element carries information.
