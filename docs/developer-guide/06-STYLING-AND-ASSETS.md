# Styling & Assets

## Global Stylesheet

All styling is centralized in `src/styles.css`, imported once in `src/main.tsx`. There are no CSS Modules, Tailwind CSS, Sass, or CSS-in-JS libraries.

## Theme & Design Tokens

Defined on `:root` in `src/styles.css` (lines 2–6):

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `color-scheme` | `dark` | Signals native dark UI controls to the browser |
| `--bg` | `#050814` | Deep space page background and button text color |
| `--panel` | `rgba(17, 24, 48, 0.82)` | Translucent dark-navy surface for `<header>` and `.panel` |
| `--border` | `#26335c` | Subtle border for panels, header, `<canvas>`, `<svg>`, and active nav links |
| `--text` | `#e5e7eb` | Primary light-gray text |
| `--muted` | `#94a3b8` | Secondary text for inactive nav links and `<footer>` |
| `--accent` | `#38bdf8` | Sky-blue accent for buttons and range slider `accent-color` |
| `--star` | `#fbbf24` | Amber-gold used for `.brand` text |

> **Note on Canvas/SVG Colors**: `src/components/OrbitView.tsx` and `src/components/LightCurve.tsx` hardcode hex values (`#050814`, `#38bdf8`, `#fbbf24`, `#111827`, `#64748b`) directly in Canvas 2D and SVG attributes rather than reading CSS custom properties via `getComputedStyle`. Keep these in sync if changing the palette in `src/styles.css`.

## Typography & Spacing

- **Font Stack**: `system-ui, sans-serif` on `body`.
- **Footer Size**: `0.85rem` (`<footer>`).
- **Spacing & Layout**:
  - `<header>`: `display: flex; flex-wrap: wrap; gap: 12px 32px; align-items: center; padding: 14px 24px;`
  - `<main>`: `max-width: 1100px; margin: auto; padding: 16px;`
  - `.layout`: `display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 24px; align-items: start;`
  - `.panel`: `border-radius: 10px; padding: 16px;`
  - `label`: `display: block; margin-bottom: 16px;`
  - `canvas, svg`: `display: block; width: 100%; height: auto; margin-bottom: 12px; border-radius: 8px;`
  - `button`: `padding: 8px 16px; border-radius: 6px; font-weight: 600;` (`disabled` sets `opacity: 0.6; cursor: wait;`).

## Responsive Breakpoints

Single media query in `src/styles.css` (line 32):
- `@media (max-width: 700px)`: Collapses `.layout` from two columns (`280px minmax(0, 1fr)`) to a single column (`1fr`).

## Static Assets

- **No image, font, or icon files exist** in the repository (no `public/` or `src/assets/` directory).
- The starfield background is rendered purely in CSS via `body::before` (`src/styles.css` lines 9–17) using layered `radial-gradient` patterns with prime-number tile sizes (`197px 211px`, `263px 241px`, `331px 307px`) and a subtle indigo nebula glow.
- Visualizations are generated programmatically via HTML5 `<canvas>` (`src/components/OrbitView.tsx`) and inline `<svg>` (`src/components/LightCurve.tsx`).

## Adding New Assets & Maintaining Consistency

- Place static assets under `public/` (referenced at `/<filename>`) or `src/assets/` (imported as ES modules so Vite bundles them).
- Reuse `.panel`, `.layout`, and the CSS custom properties in `src/styles.css` rather than introducing hardcoded colors in new components.
