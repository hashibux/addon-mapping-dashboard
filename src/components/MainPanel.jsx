import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { flushSync } from "react-dom"
import Icon from "./Icon"
import { StatusPill, Spinner, SkeletonCard, EmptyState, Dropdown, DropdownItem } from "./ui"
import { Reveal, CountUp } from "./Reveal"
import { COUNT_DURATION, T } from "../anim"
import { tabs } from "../data"
import {
  announce, alignDecimals, density as tbDensity, expand as tbExpand, glide, grid as tbGrid,
  resizable as tbResizable, roll, rowClick as tbRowClick, sortRows, stuck as tbStuck, truncation as tbTruncation,
} from "../lib/table-behaviors.js"

/*
 * "Theirs vs ours" behaviour sheet (table-behaviors skill §2):
 * - Widths from headers, never data: select 40 fixed · Theirs 230 data-grow · Ours 215 ·
 *   Price $ 150 · Status 110 · Affected 110 · Actions 72 fixed. Min 64–140px, max 640, persisted.
 * - Pin left: select + Theirs. Sticky opaque thead; shadow/hairline only over first 12px of scroll.
 * - Sort (client, state in React, persisted): every column except select/actions cycles
 *   asc -> desc -> none on its header button; aria-sort on the <th>; arrow rotates; rows glide
 *   280ms. Default: Affected descending. sortRows re-applies it to every filter/refetch result.
 * - Resize: 8px divider hit area, full-height guide, dbl-click autofit, Shift+arrows, persisted.
 * - Select: real checkboxes (this page), shift-click ranges, indeterminate select-all, Escape
 *   clears, aria-selected; bulk bar (Export / Clear) slides in, count rolls, announced once.
 *   The single row shown in the decision rail (`selectedId`) is separate from checkbox selection.
 * - Row click opens the row in the rail; rowClick guards buttons, links, checkboxes, text
 *   selections and drags over 4px. Chevron expands a detail row to its measured height.
 *   Review action: hover-revealed only on fine pointers, always visible on touch.
 * - Keyboard: one-tab-stop grid (arrows, Home/End, Ctrl+Home/End, PageUp/PageDown), one gliding
 *   ring, Enter steps into cell controls / opens the row, Space toggles selection, Ctrl/Cmd+C
 *   copies the cell. No cell edits: the book is read-only, decisions happen in the rail.
 * - Numbers right-aligned tabular with raw data-value; empty previous price / delta is an em
 *   dash; long names truncate, tooltip only when actually cut.
 * - Density compact 32 / default 36 / comfortable 48, persisted, eased without a jump.
 * - States in-frame: first load = skeleton rows in the real columns; filtering keeps rows with
 *   aria-busy + a progress line (after 300ms, held 500ms); empty = one row under the header with
 *   a Clear action. No failing fetch in this demo, so the error-row path stays unreachable.
 * - Paginated 8/page (a lookup/compare list, not a stream); below md it becomes cards.
 */

const FILTERS = ["All", "Matched", "Check", "No match"]
const SORTS = [
  { id: "affected", label: "Most affected", key: "customers", dir: "descending" },
  { id: "price", label: "Highest price", key: "price", dir: "descending" },
  { id: "name", label: "Name A–Z", key: "theirs", dir: "ascending" },
]
const COLUMNS = [
  { key: "theirs", label: "Theirs" },
  { key: "ours", label: "Ours" },
  { key: "price", label: "Price, $", numeric: true },
  { key: "status", label: "Status" },
  { key: "customers", label: "Affected", numeric: true },
]
const PAGE_SIZE = 8
const TB_KEY = "tb:theirs-vs-ours"
const DENSITIES = ["compact", "default", "comfortable"]
const NEXT_DIR = { none: "ascending", ascending: "descending", descending: "none" }

function parsePrice(p) {
  const n = parseFloat(String(p).replace(/[^0-9.]/g, ""))
  return isNaN(n) ? 0 : n
}

function readTbStore() {
  try { return JSON.parse(localStorage.getItem(TB_KEY)) || {} } catch { return {} }
}
function writeTbStore(patch) {
  try { localStorage.setItem(TB_KEY, JSON.stringify({ ...readTbStore(), ...patch })) } catch {}
}
const tbPersist = { get: readTbStore, set: writeTbStore }

function sortValue(row, key) {
  if (key === "price") return parsePrice(row.price)
  if (key === "customers") return row.customers
  return row[key] ?? ""
}

function TbArrow() {
  return (
    <svg className="tb-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19V5m0 0-5 5m5-5 5 5" />
    </svg>
  )
}

function StatusTbPill({ status }) {
  const tone = status === "Matched" ? "green" : status === "Check" ? "amber" : "quiet"
  return <span className={`tb-pill ${tone}`}>{status}</span>
}

function AnimatedBar({ stats }) {
  const [grown, setGrown] = useState(false)
  const total = stats.matched + stats.check + stats.noMatch
  const m = (stats.matched / total) * 100
  const c = (stats.check / total) * 100

  useEffect(() => {
    const t = setTimeout(() => setGrown(true), T.progress)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="flex h-[7px] w-full gap-[2px] overflow-hidden rounded-full bg-[#222226]">
      <div className="h-full shrink-0 rounded-l-full bg-green transition-[width] duration-[1400ms] ease-out" style={{ width: grown ? `${m}%` : "0%" }} />
      <div className="h-full shrink-0 bg-yellow transition-[width] duration-[1400ms] ease-out" style={{ width: grown ? `${c}%` : "0%" }} />
      <div className="h-full shrink-0 rounded-r-full bg-orange transition-[width] duration-[1400ms] ease-out" style={{ width: grown ? `${Math.max(0, 100 - m - c)}%` : "0%" }} />
    </div>
  )
}

export default function MainPanel({ rows, stats, selectedId, onSelect, onExport, bootLoading, pushToast, onAccept }) {
  const [activeTab, setActiveTab] = useState("Mapping")
  const [bookType, setBookType] = useState("Price book")
  const [filter, setFilter] = useState("All")
  const [query, setQuery] = useState("")
  const [debounced, setDebounced] = useState("")
  const [filterLoading, setFilterLoading] = useState(false)
  const [sortState, setSortState] = useState(() => {
    const saved = readTbStore().sort
    return saved && COLUMNS.some((c) => c.key === saved.key) && ["ascending", "descending"].includes(saved.dir)
      ? saved
      : { key: "customers", dir: "descending" }
  })
  const [sortOpen, setSortOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [accepting, setAccepting] = useState(false)
  const [checkedIds, setCheckedIds] = useState(() => new Set())
  const [expandedIds, setExpandedIds] = useState(() => new Set())
  const [densityName, setDensityName] = useState(() => (DENSITIES.includes(readTbStore().density) ? readTbStore().density : "default"))
  const [progressVisible, setProgressVisible] = useState(false)
  const searchRef = useRef(null)
  const sortBtn = useRef(null)
  const tableRef = useRef(null)
  const scrollRef = useRef(null)
  const bulkCountRef = useRef(null)
  const anchorRef = useRef(null)
  const pageRowsRef = useRef([])
  const progressShownAt = useRef(0)

  // "/" focuses search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // debounce search + skeleton shimmer on filter change
  useEffect(() => {
    setFilterLoading(true)
    const t = setTimeout(() => {
      setDebounced(query.trim().toLowerCase())
      setFilterLoading(false)
      setPage(1)
    }, query ? 250 : 150)
    return () => clearTimeout(t)
  }, [query, filter])

  const counts = useMemo(() => {
    const q = debounced
    const matchQ = (r) => !q || r.theirs.toLowerCase().includes(q) || r.ours.toLowerCase().includes(q) || r.theirsCode.toLowerCase().includes(q) || r.oursCode.toLowerCase().includes(q)
    return {
      All: rows.filter(matchQ).length,
      Matched: rows.filter((r) => r.status === "Matched" && matchQ(r)).length,
      Check: rows.filter((r) => r.status === "Check" && matchQ(r)).length,
      "No match": rows.filter((r) => r.status === "No match" && matchQ(r)).length,
    }
  }, [rows, debounced])

  const filtered = useMemo(() => {
    const q = debounced
    const out = rows.filter((r) => {
      const okF = filter === "All" || r.status === filter
      const okQ = !q || r.theirs.toLowerCase().includes(q) || r.ours.toLowerCase().includes(q) || r.theirsCode.toLowerCase().includes(q) || r.oursCode.toLowerCase().includes(q)
      return okF && okQ
    })
    // the sort is state, re-applied to every new result set — a refetch never restores server order
    return sortRows(out, sortState, sortValue)
  }, [rows, filter, debounced, sortState])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const busy = !bootLoading && filterLoading
  const ariaSort = (key) => (sortState.key === key && sortState.dir !== "none" ? sortState.dir : undefined)
  const sortPreset = SORTS.find((s) => s.key === sortState.key && s.dir === sortState.dir)

  useEffect(() => { pageRowsRef.current = pageRows }, [pageRows])

  /* runtime behaviours React doesn't own: sticky shadow, resize guide, grid ring, row-click
     guards, truncation tooltips. Mounted once against the stable table element. */
  useLayoutEffect(() => {
    const t = tableRef.current
    if (!t) return undefined
    if (DENSITIES.includes(readTbStore().density)) t.dataset.density = readTbStore().density
    const stuckApi = tbStuck(scrollRef.current)
    const resizeApi = tbResizable(t, { persist: tbPersist })
    const gridApi = tbGrid(t, {
      resize: resizeApi,
      pageSize: PAGE_SIZE,
      select: { toggle: (row, shift) => toggleChecked(row.dataset.key, shift) },
    })
    const clickApi = tbRowClick(t, (row) => onSelect(row.dataset.key))
    const truncApi = tbTruncation(t)
    alignDecimals(t)
    return () => { truncApi.destroy(); clickApi.destroy(); gridApi.destroy(); resizeApi.destroy(); stuckApi.destroy() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* progress line for a refetch: only after 300ms, held at least 500ms once shown */
  useEffect(() => {
    if (!busy) {
      if (!progressShownAt.current) return undefined
      const wait = Math.max(0, 500 - (performance.now() - progressShownAt.current))
      const t = setTimeout(() => { progressShownAt.current = 0; setProgressVisible(false) }, wait)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => { progressShownAt.current = performance.now(); setProgressVisible(true) }, 300)
    return () => clearTimeout(t)
  }, [busy])

  /* selection count rolls in its slot; the bar itself eases via CSS */
  useEffect(() => {
    if (checkedIds.size > 0 && bulkCountRef.current) roll(bulkCountRef.current, checkedIds.size)
  }, [checkedIds])

  /* one announcement, 400ms after a selection settles (not on mount) */
  const announcedSelection = useRef(false)
  useEffect(() => {
    if (!announcedSelection.current) { announcedSelection.current = true; return undefined }
    const t = setTimeout(
      () => announce(checkedIds.size ? `${checkedIds.size} selected` : "Selection cleared"),
      400,
    )
    return () => clearTimeout(t)
  }, [checkedIds])

  function applySort(next) {
    const label = COLUMNS.find((c) => c.key === next.key)?.label ?? next.key
    glide(tableRef.current, () => flushSync(() => setSortState(next)))
    writeTbStore({ sort: next })
    announce(next.dir === "none" ? "Sort cleared" : `Sorted by ${label}, ${next.dir}`)
  }

  const cycleSort = (key) =>
    applySort({ key, dir: sortState.key === key ? NEXT_DIR[sortState.dir] : "ascending" })

  function toggleChecked(id, shift = false, forced) {
    if (!id) return
    setCheckedIds((prev) => {
      const next = new Set(prev)
      const on = forced ?? !next.has(id)
      const ids = pageRowsRef.current.map((r) => r.id)
      const anchor = anchorRef.current
      if (shift && anchor && ids.includes(anchor) && ids.includes(id)) {
        const [lo, hi] = [ids.indexOf(anchor), ids.indexOf(id)].sort((a, b) => a - b)
        for (let i = lo; i <= hi; i++) { if (on) next.add(ids[i]); else next.delete(ids[i]) }
      } else {
        if (on) next.add(id); else next.delete(id)
        anchorRef.current = id
      }
      return next
    })
  }

  const pageChecked = pageRows.filter((r) => checkedIds.has(r.id)).length
  const allChecked = pageRows.length > 0 && pageChecked === pageRows.length
  const someChecked = pageChecked > 0 && !allChecked

  const toggleSelectAll = (e) => {
    const on = e.target.checked
    setCheckedIds((prev) => {
      const next = new Set(prev)
      pageRows.forEach((r) => (on ? next.add(r.id) : next.delete(r.id)))
      return next
    })
    anchorRef.current = null
  }

  const clearSelection = () => { setCheckedIds(new Set()); anchorRef.current = null }

  const onTableKeyDown = (e) => {
    // Escape clears selection from a cell; stepping out of a control inside a cell is grid()'s job
    if (e.key === "Escape" && checkedIds.size && e.target.closest?.("td, th") === e.target) clearSelection()
  }

  const changeDensity = (name) => {
    if (tableRef.current) tbDensity(tableRef.current, name)
    writeTbStore({ density: name })
    setDensityName(name)
  }

  const toggleExpand = (e, rowEl, id) => {
    e.stopPropagation()
    tbExpand(rowEl)
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  const exportSelected = () => {
    pushToast(`${checkedIds.size} selected exported`, "Queued with the mapping export", { tone: "blue", icon: "download" })
    announce(`${checkedIds.size} selected. Export queued.`)
    onExport()
  }

  const handleAccept = () => {
    if (accepting) return
    setAccepting(true)
    onAccept(() => setAccepting(false))
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-2">
      {/* tabs + actions */}
      <Reveal delay={T.bookHeader} className="flex flex-col gap-2 xl:flex-row xl:items-center">
        <div className="no-scrollbar -mx-1 flex items-center gap-1 overflow-x-auto px-1">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => {
                setActiveTab(t)
                if (t !== "Mapping") pushToast(t, "Demo — Mapping is the live screen", { tone: "blue", icon: "grid" })
              }}
              className={`shrink-0 rounded-full px-3 py-[6px] text-[11.5px] transition-all duration-150 active:scale-95 ${
                t === activeTab ? "bg-white font-medium text-black shadow" : "text-ink-2 hover:bg-card hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 xl:ml-auto">
          <button
            onClick={onExport}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-panel px-3 py-[7px] text-[11.5px] text-ink-2 transition hover:border-line-2 hover:text-ink active:scale-[0.98] sm:flex-none"
          >
            <Icon name="download" size={12} />
            Export mapping
          </button>
          <button
            onClick={handleAccept}
            disabled={accepting}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 py-[7px] text-[11.5px] font-medium text-black shadow transition hover:bg-neutral-200 active:scale-[0.98] disabled:opacity-70 sm:flex-none"
          >
            {accepting ? <Spinner size={12} /> : <Icon name="check" size={12} />}
            {accepting ? "Accepting…" : `Accept ${stats.matched} matched`}
          </button>
        </div>
      </Reveal>

      {/* price book card */}
      <Reveal delay={T.bookHeader + 120} className="rounded-2xl bg-panel p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[13.5px] font-semibold text-ink">Price book</h2>
          <span className="text-[11px] text-ink-3">386 items</span>
          <div className="ml-auto flex items-center gap-1.5">
            {["Price book", "Memberships", "Job types"].map((b) => (
              <button
                key={b}
                onClick={() => {
                  setBookType(b)
                  if (b !== "Price book") pushToast(b, "Demo — Price book is the live view", { tone: "blue", icon: "book" })
                }}
                className={`rounded-full px-2.5 py-[4px] text-[10.5px] transition-all duration-150 active:scale-95 ${
                  bookType === b ? "bg-white font-medium text-black" : "border border-line-2 text-ink-2 hover:border-ink-4 hover:text-ink"
                }`}
              >
                {b}
                <span className={`ml-1 ${bookType === b ? "text-ink-3" : "text-ink-4"}`}>
                  {b === "Price book" ? "386" : b === "Memberships" ? "2" : "41"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-end gap-x-2 gap-y-1">
          <CountUp
            value={stats.matched}
            delay={T.bookNumber}
            duration={COUNT_DURATION}
            className="text-[34px] font-semibold leading-none tracking-tight text-ink tabular-nums"
          />
          <span className="mb-0.5 text-[12px] text-ink-3">
            matched of <span className="font-medium text-ink">386</span>
          </span>
          <span className="mb-0.5 rounded-full bg-green px-2 py-[2px] text-[10.5px] font-medium text-[#04160b]">
            {stats.pct}%
          </span>
          <div className="ml-auto hidden items-center gap-2 md:flex">
            <span className="flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-[4px] text-[10.5px] text-ink-2 transition hover:border-line-2">
              <Icon name="file" size={11} />
              gorsuch-pricebook-2026-10-07.xlsx
            </span>
            <span className="text-[10.5px] text-ink-3">Read Wed 7 Oct</span>
          </div>
        </div>

        <div className="mt-3">
          <AnimatedBar stats={stats} />
        </div>

        <Reveal delay={T.legend} className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-ink-2">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-green" />Matched {stats.matched}</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-yellow" />Check {stats.check}</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-orange" />No match {stats.noMatch}</span>
        </Reveal>
      </Reveal>

      {/* theirs vs ours table */}
      <Reveal delay={T.tableBar} className="flex min-h-0 flex-1 flex-col rounded-2xl bg-panel">
        <Reveal delay={T.tableHead} className="flex flex-wrap items-center gap-2 px-3.5 pb-2 pt-3">
          <h2 className="shrink-0 text-[13.5px] font-semibold text-ink">Theirs vs ours</h2>
          <span className="text-[11px] text-ink-3 tabular-nums">386</span>

          <div className="order-3 flex w-full items-center gap-[1px] overflow-x-auto rounded-full bg-[#0e0e0f] p-[2px] sm:order-none sm:ml-4 sm:w-auto">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-[5px] text-[10.5px] transition-all duration-150 active:scale-95 ${
                  filter === f ? "bg-[#2a2a2e] font-medium text-ink shadow" : "text-ink-3 hover:text-ink-2"
                }`}
              >
                {f}
                <span className={`rounded-full px-1 text-[9px] tabular-nums ${filter === f ? "bg-white/10 text-ink-2" : "bg-white/5 text-ink-4"}`}>
                  {counts[f]}
                </span>
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* sort lives on the column headers on desktop; this preset menu remains for the card layout */}
            <div className="relative md:hidden">
              <button
                ref={sortBtn}
                onClick={() => setSortOpen((v) => !v)}
                className="flex h-7 items-center gap-1.5 rounded-full border border-line bg-card px-2.5 text-[11px] text-ink-2 transition hover:border-line-2 hover:text-ink active:scale-[0.98]"
              >
                <Icon name="sort" size={11} />
                {sortPreset?.label ?? "Sorted"}
                <Icon name="chevronDown" size={10} className={`transition-transform duration-200 ${sortOpen ? "rotate-180" : ""}`} />
              </button>
              <Dropdown open={sortOpen} onClose={() => setSortOpen(false)} anchorRef={sortBtn}>
                {SORTS.map((s) => (
                  <DropdownItem
                    key={s.id}
                    icon={sortPreset?.id === s.id ? "check" : "sort"}
                    label={s.label}
                    onClick={() => { applySort({ key: s.key, dir: s.dir }); setSortOpen(false) }}
                  />
                ))}
              </Dropdown>
            </div>
            <div className="hidden items-center gap-[1px] rounded-full bg-[#0e0e0f] p-[2px] md:flex" role="group" aria-label="Table density">
              {DENSITIES.map((d) => (
                <button
                  key={d}
                  aria-pressed={densityName === d}
                  onClick={() => changeDensity(d)}
                  className={`rounded-full px-2 py-[3px] text-[10px] capitalize transition-all duration-150 active:scale-95 ${
                    densityName === d ? "bg-[#2a2a2e] font-medium text-ink shadow" : "text-ink-3 hover:text-ink-2"
                  }`}
                >
                  {d === "default" ? "Default" : d}
                </button>
              ))}
            </div>
            <div className="flex h-7 w-full items-center gap-2 rounded-full border border-line bg-card px-3 text-ink-3 transition focus-within:border-line-2 sm:w-[180px] xl:w-[210px]">
              <Icon name="search" size={12} className="shrink-0" />
              <input
                id="table-search"
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search item or code"
                className="w-full bg-transparent text-[11px] text-ink outline-none placeholder:text-ink-4"
              />
              {query && (
                <button onClick={() => setQuery("")} className="text-ink-4 transition hover:text-ink-2" aria-label="Clear search">
                  <Icon name="close" size={11} />
                </button>
              )}
            </div>
          </div>
        </Reveal>

        {/* desktop table: real <table>, fixed column widths from the headers, sticky header
            inside the frame's own scroller. Mobile keeps the card list below md. */}
        <div className="tb-frame mx-3.5 mb-2.5 hidden min-h-0 flex-1 flex-col md:flex">
          <div className="tb-scroll slim min-h-0 flex-1" ref={scrollRef}>
            <table
              ref={tableRef}
              className="tb"
              aria-label="Theirs vs ours price book mapping"
              aria-busy={bootLoading || busy || undefined}
              data-density={densityName}
              onKeyDown={onTableKeyDown}
            >
              <thead>
                <tr>
                  <th className="tb-check tb-pin" data-key="select" data-width="40" data-fixed="true">
                    <input
                      type="checkbox"
                      aria-label="Select all on this page"
                      checked={allChecked}
                      ref={(el) => { if (el) el.indeterminate = someChecked }}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="tb-pin" data-key="theirs" data-width="230" data-min="140" data-grow="true" aria-sort={ariaSort("theirs")}>
                    <button type="button" className="tb-sorter" onClick={() => cycleSort("theirs")}><span className="tb-label">Theirs</span><TbArrow /></button>
                  </th>
                  <th data-key="ours" data-width="215" data-min="130" aria-sort={ariaSort("ours")}>
                    <button type="button" className="tb-sorter" onClick={() => cycleSort("ours")}><span className="tb-label">Ours</span><TbArrow /></button>
                  </th>
                  <th className="tb-num" data-key="price" data-width="150" data-min="96" aria-sort={ariaSort("price")}>
                    <button type="button" className="tb-sorter" onClick={() => cycleSort("price")}><span className="tb-label">Price, $</span><TbArrow /></button>
                  </th>
                  <th data-key="status" data-width="110" data-min="88" aria-sort={ariaSort("status")}>
                    <button type="button" className="tb-sorter" onClick={() => cycleSort("status")}><span className="tb-label">Status</span><TbArrow /></button>
                  </th>
                  <th className="tb-num" data-key="customers" data-width="110" data-min="88" aria-sort={ariaSort("customers")}>
                    <button type="button" className="tb-sorter" onClick={() => cycleSort("customers")}><span className="tb-label">Affected</span><TbArrow /></button>
                  </th>
                  <th data-key="actions" data-width="72" data-fixed="true"><span className="tb-sr">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {bootLoading ? (
                  Array.from({ length: PAGE_SIZE }, (_, i) => (
                    <tr key={i} aria-hidden="true">
                      <td className="tb-check tb-pin"><span className="tb-skel" style={{ width: 16, height: 16 }} /></td>
                      <td className="tb-pin"><span className="tb-skel" style={{ width: `${55 + ((i * 17) % 35)}%` }} /></td>
                      <td><span className="tb-skel" style={{ width: `${45 + ((i * 23) % 40)}%` }} /></td>
                      <td className="tb-num"><span className="tb-skel" style={{ width: `${30 + ((i * 7) % 20)}%` }} /></td>
                      <td><span className="tb-skel" style={{ width: "55%" }} /></td>
                      <td className="tb-num"><span className="tb-skel" style={{ width: `${25 + ((i * 11) % 25)}%` }} /></td>
                      <td><span className="tb-skel" style={{ width: "60%" }} /></td>
                    </tr>
                  ))
                ) : pageRows.length === 0 ? (
                  <tr data-tb-state="empty">
                    <td colSpan={7}>
                      <div className="tb-state">
                        <b>No items match{query ? ` “${query}”` : ""}</b>
                        <span>Try a different code, name, or clear the status filter to see more of the price book.</span>
                        <button type="button" className="tb-btn" onClick={() => { setQuery(""); setFilter("All") }}>Clear search &amp; filters</button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageRows.map((r, idx) => {
                    const active = r.id === selectedId
                    const checked = checkedIds.has(r.id)
                    const expanded = expandedIds.has(r.id)
                    return (
                      <Fragment key={r.id}>
                        <tr
                          data-key={r.id}
                          data-active={active || undefined}
                          aria-selected={checked}
                          aria-expanded={expanded}
                          aria-rowindex={(safePage - 1) * PAGE_SIZE + idx + 2}
                        >
                          <td className="tb-check tb-pin">
                            <input
                              type="checkbox"
                              aria-label={`Select ${r.theirs}`}
                              checked={checked}
                              onMouseDown={(e) => { if (e.shiftKey) e.preventDefault() }}
                              onChange={(e) => toggleChecked(r.id, e.shiftKey, e.target.checked)}
                            />
                          </td>
                          <td className="tb-pin" data-value={r.theirs}>
                            <span className="flex items-center gap-1">
                              <button
                                type="button"
                                className="tb-toggle shrink-0 rounded p-0.5 text-ink-3 transition hover:text-ink"
                                aria-expanded={expanded}
                                aria-label={`${expanded ? "Hide" : "Show"} details for ${r.theirs}`}
                                onClick={(e) => toggleExpand(e, e.currentTarget.closest("tr"), r.id)}
                              >
                                <Icon name="chevronRight" size={11} />
                              </button>
                              <a
                                className="tb-row-link tb-trunc font-medium text-ink"
                                href={`#${r.id}`}
                                onClick={(e) => { e.preventDefault(); onSelect(r.id) }}
                              >
                                {r.theirs}
                              </a>
                            </span>
                            <span className="tb-trunc pl-[22px] font-mono text-[10px] text-ink-3">{r.theirsCode}</span>
                          </td>
                          <td data-value={r.ours}>
                            <span className="tb-trunc text-ink">{r.ours}</span>
                            <span className="tb-trunc font-mono text-[10px] text-ink-3">{r.oursCode}</span>
                          </td>
                          <td className="tb-num" data-value={parsePrice(r.price)}>
                            <span className="tb-value block">
                              {r.price}
                              <span className="text-ink-4"> › </span>
                              {r.was === "none" ? (
                                <><span className="tb-none" aria-hidden="true">—</span><span className="tb-sr">No previous price</span></>
                              ) : (
                                <span className="text-ink-2">{r.was}</span>
                              )}
                            </span>
                            {r.delta ? (
                              <span className="block text-[10px] text-ink-3">{r.delta}</span>
                            ) : (
                              <span className="block text-[10px]"><span className="tb-none" aria-hidden="true">—</span><span className="tb-sr">No price change</span></span>
                            )}
                          </td>
                          <td data-value={r.status}><StatusTbPill status={r.status} /></td>
                          <td className="tb-num" data-value={r.customers}>
                            <span className="tb-value block">{r.customers.toLocaleString()}</span>
                            <span className="block text-[10px] text-ink-3">customers</span>
                          </td>
                          <td>
                            <div className="tb-actions">
                              <button
                                type="button"
                                aria-label={`Review ${r.theirs}`}
                                onClick={() => onSelect(r.id)}
                                className="rounded-full border border-line-2 bg-card px-2 py-[3px] text-[10px] text-ink-2 transition hover:border-ink-4 hover:text-ink active:scale-95"
                              >
                                Review
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr className="tb-detail" hidden>
                          <td colSpan={7}>
                            <div className="tb-reveal">
                              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-3 py-2.5 text-[11px] text-ink-2">
                                <span>{r.note || (r.status === "Matched" ? "Matched on name and code family." : r.status === "Check" ? "Price or wording differs — needs a decision in the panel." : "No standard item yet — add one or retire this line. ")}</span>
                                <span className="font-mono text-[10px] text-ink-3">{r.theirsCode} → {r.oursCode}</span>
                                <span className="tabular-nums">{r.price} › {r.was === "none" ? "—" : r.was}{r.delta ? ` · ${r.delta}` : ""}</span>
                                <span className="tabular-nums">{r.customers.toLocaleString()} customers affected</span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      </Fragment>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {progressVisible && <div className="tb-progress" aria-hidden="true" style={{ top: 34 }} />}

          <div
            className="tb-bulk"
            aria-hidden={checkedIds.size === 0}
            inert={checkedIds.size === 0}
            style={{
              opacity: checkedIds.size ? 1 : 0,
              transform: checkedIds.size ? "translateY(0)" : "translateY(24px)",
              transition: "transform 240ms cubic-bezier(.2,0,0,1), opacity 240ms cubic-bezier(.2,0,0,1)",
              pointerEvents: checkedIds.size ? "auto" : "none",
            }}
          >
            <span className="tb-count" ref={bulkCountRef} />
            <span>selected</span>
            <button type="button" onClick={exportSelected} className="ml-2 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium transition hover:bg-white/20 active:scale-95">Export</button>
            <button type="button" onClick={clearSelection} aria-label="Clear selection" className="rounded-full px-2 py-1 text-[11px] text-white/70 transition hover:bg-white/10 hover:text-white active:scale-95">Clear</button>
          </div>
        </div>

        {/* mobile cards (below md the table becomes a list of cards) */}
        <div className="slim min-h-0 flex-1 overflow-y-auto px-3.5 pb-2 md:hidden">
          {bootLoading ? (
            <div className="py-2"><SkeletonCard /></div>
          ) : pageRows.length === 0 ? (
            <EmptyState query={query} onClear={() => { setQuery(""); setFilter("All") }} />
          ) : (
            <div className="space-y-2 py-2">
              {pageRows.map((r, idx) => {
                const active = r.id === selectedId
                return (
                  <button
                    key={r.id}
                    onClick={() => onSelect(r.id)}
                    style={{ animationDelay: `${Math.min(idx, 7) * 55}ms` }}
                    className={`w-full rounded-xl border p-3 text-left transition-colors duration-150 animate-fade-up active:scale-[0.99] ${
                      active ? "border-blue/60 bg-blue/[0.07]" : "border-line bg-card hover:border-line-2"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-medium text-ink">{r.theirs}</p>
                        <p className="truncate font-mono text-[10px] text-ink-3">{r.theirsCode}</p>
                      </div>
                      <StatusPill status={r.status} />
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-[11px]">
                      <span className="truncate text-ink-2">→ {r.ours}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px]">
                      <span className="text-ink tabular-nums">{r.price} <span className="text-ink-3">› {r.was === "none" ? "—" : r.was}</span></span>
                      <span className="text-ink-3 tabular-nums">{r.customers.toLocaleString()} customers</span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <Reveal delay={T.tableRows + 380} className="flex items-center justify-between border-t border-line px-3.5 py-2.5">
          <span className="text-[10.5px] text-ink-3 tabular-nums">
            {filtered.length === 0 ? "No items" : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filtered.length)} of ${filtered.length} · page ${safePage} of ${pages}`}
          </span>
          <div className="flex gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-card text-ink-2 transition hover:bg-card-2 hover:text-ink active:scale-90 disabled:opacity-30 disabled:hover:bg-card"
              aria-label="Previous page"
            >
              <Icon name="chevronLeft" size={12} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={safePage >= pages}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-card text-ink-2 transition hover:bg-card-2 hover:text-ink active:scale-90 disabled:opacity-30 disabled:hover:bg-card"
              aria-label="Next page"
            >
              <Icon name="chevronRight" size={12} />
            </button>
          </div>
        </Reveal>
      </Reveal>
    </div>
  )
}
