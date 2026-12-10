---
description: Guardrails for CSS/Motion reveals, flex range inputs, Next.js 16 hooks, and ESLint in this portfolio workspace.
---

# Portfolio Engineering Guardrails

## 1. Masked Text / Element Reveals (`overflow-hidden` + `whileInView`)
- **NEVER** attach `whileInView` or `IntersectionObserver` directly to an inner child element that starts translated outside an `overflow-hidden` mask (e.g., `y: '105%'` inside `<span className="overflow-hidden">`).
- Real browsers clip `IntersectionObserver` rects against `overflow: hidden` ancestors, locking `intersectionRatio` at `0` forever (even though jsdom tests pass).
- **ALWAYS** attach `initial="hidden" whileInView="visible" viewport={{ once: false, amount: 0.15 }}` (or `useInView`) to the **unclipped outer wrapper** (e.g. `<motion.h2>`), and drive clipped inner word/character spans strictly via inherited Framer Motion `variants` (`staggerChildren`).

## 2. Overlay Range Inputs Inside Flex Tracks
- **NEVER** render `<input type="range">` as a `relative` sibling inside a `flex` row next to a visual progress track (flexbox splits them 50/50, misaligning fill bar vs. thumb).
- **ALWAYS** position transparent range overlays with `absolute inset-0 z-10 h-full w-full` over a full-width track.

## 3. Next.js 16 Hooks & Linting
- **NEVER** call `setState` synchronously inside `useEffect` (`react-hooks/set-state-in-effect`). Use `useSyncExternalStore` for browser media queries/storage and rAF/timer callbacks for async state updates.
- **ALWAYS** run `npx eslint src` instead of bare `npm run lint` (bare `npm run lint` scans `.agents/skills/**/*.cjs` and fails on third-party CommonJS scripts).
