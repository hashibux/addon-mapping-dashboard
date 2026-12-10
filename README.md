# Addon · Mapping dashboard

Pixel recreation of the "Gorsuch Heating & Air" price-book mapping screen from Addon, built with React + Vite + Tailwind CSS.

## Structure

- `src/App.jsx` — fixed 1430×725 design canvas, scaled to fit the viewport
- `src/components/Sidebar.jsx` — workspace nav, in-flight shops, next gate
- `src/components/TopBar.jsx` — breadcrumb, title, search, user chip
- `src/components/MainPanel.jsx` — tabs, price-book summary, theirs-vs-ours table
- `src/components/RightRail.jsx` — diagnostic decision card, memberships card
- `src/components/Icon.jsx` / `ui.jsx` — inline SVG icon set and small UI primitives
- `src/data.js` — sample data shown on screen

## Run

```sh
npm install
npm run dev
```
