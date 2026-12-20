# Addon · Mapping dashboard

Pixel recreation of the "Gorsuch Heating & Air" price-book mapping screen from Addon, built with React + Vite + Tailwind CSS — now fully responsive and interactive.

## Run

```sh
npm install
npm run dev
```

## Layout

Responsive app shell (no fixed-size canvas):

- `≥1280px` — sidebar + table + decision rail, 3 columns like the source design
- `1024–1280px` — sidebar + stacked content
- `<1024px` — sidebar becomes a slide-in drawer (hamburger), tables become cards

## Interactions

- **Sidebar** (`Sidebar.jsx`) — workspace switcher dropdown, shop switching with active state, collapsible-feel hover states, slide-in drawer + overlay on mobile
- **Top bar** (`TopBar.jsx`) — user menu dropdown, notifications dropdown with unread dot, search shortcut (`/` focuses table search)
- **Price book card** (`MainPanel.jsx`) — animated progress bar, book-type switcher, accept-matched flow with spinner + toast
- **Theirs-vs-ours table** (`MainPanel.jsx`, behaviours from the `table-behaviors` skill; runtime vendored in `src/lib/`) — real `<table>` with fixed header-sized columns (drag to resize, double-click to autofit, persisted), sticky header + pinned select/name columns whose shadow appears only once content scrolls under, sortable headers (asc → desc → none, `aria-sort`, rotating arrow, rows glide 280ms, sort persisted and re-applied to every filter result), checkbox selection with shift-click ranges, indeterminate select-all and a bulk bar with a rolling count, row click that ignores its own buttons/checkbox/text selection, expandable detail rows, one-tab-stop keyboard grid with a gliding focus ring, compact/default/comfortable density, skeleton rows on first load, rows kept (with a progress line) while filtering, empty row in-frame, pagination, mobile card layout
- **Decision card** (`RightRail.jsx`) — reflects the selected row, decision radio options, Ask/Decide with loading spinners, success state + header counts update on decide
- **Ask Dwayne** (`AskDrawer.jsx`) — slide-in chat drawer with row context chip, send on Enter, typing indicator, simulated reply
- **Export** (`ExportModal.jsx`) — format radio, scope toggles, animated progress, toast on completion
- **Toasts** (`ui.jsx`) — stacked bottom-right notifications for every action

State lives in `App.jsx` (rows, selection, counts, toasts); sample data in `src/data.js`.
