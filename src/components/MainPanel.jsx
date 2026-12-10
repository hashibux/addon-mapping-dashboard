import { useEffect, useMemo, useRef, useState } from "react"
import Icon from "./Icon"
import { StatusPill, Spinner, SkeletonRow, SkeletonCard, EmptyState, Dropdown, DropdownItem } from "./ui"
import { Reveal, CountUp } from "./Reveal"
import { COUNT_DURATION, T } from "../anim"
import { tabs } from "../data"

const FILTERS = ["All", "Matched", "Check", "No match"]
const SORTS = [
  { id: "affected", label: "Most affected" },
  { id: "price", label: "Highest price" },
  { id: "name", label: "Name A–Z" },
]
const PAGE_SIZE = 8

function parsePrice(p) {
  const n = parseFloat(String(p).replace(/[^0-9.]/g, ""))
  return isNaN(n) ? 0 : n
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
  const [sort, setSort] = useState(SORTS[0])
  const [sortOpen, setSortOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [accepting, setAccepting] = useState(false)
  const searchRef = useRef(null)
  const sortBtn = useRef(null)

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
    let out = rows.filter((r) => {
      const okF = filter === "All" || r.status === filter
      const okQ = !q || r.theirs.toLowerCase().includes(q) || r.ours.toLowerCase().includes(q) || r.theirsCode.toLowerCase().includes(q) || r.oursCode.toLowerCase().includes(q)
      return okF && okQ
    })
    out = [...out].sort((a, b) => {
      if (sort.id === "affected") return b.customers - a.customers
      if (sort.id === "price") return parsePrice(b.price) - parsePrice(a.price)
      return a.theirs.localeCompare(b.theirs)
    })
    return out
  }, [rows, filter, debounced, sort])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const loading = bootLoading || filterLoading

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
            <div className="relative hidden sm:block">
              <button
                ref={sortBtn}
                onClick={() => setSortOpen((v) => !v)}
                className="flex h-7 items-center gap-1.5 rounded-full border border-line bg-card px-2.5 text-[11px] text-ink-2 transition hover:border-line-2 hover:text-ink active:scale-[0.98]"
              >
                <Icon name="sort" size={11} />
                {sort.label}
                <Icon name="chevronDown" size={10} className={`transition-transform duration-200 ${sortOpen ? "rotate-180" : ""}`} />
              </button>
              <Dropdown open={sortOpen} onClose={() => setSortOpen(false)} anchorRef={sortBtn}>
                {SORTS.map((s) => (
                  <DropdownItem
                    key={s.id}
                    icon={sort.id === s.id ? "check" : "sort"}
                    label={s.label}
                    onClick={() => { setSort(s); setSortOpen(false) }}
                  />
                ))}
              </Dropdown>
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

        {/* desktop header */}
        <div className="hidden grid-cols-[1.35fr_1.35fr_0.85fr_0.75fr_0.55fr] gap-2 px-3.5 pb-1.5 text-[10px] text-ink-3 md:grid">
          <span>Theirs</span><span>Ours</span><span>Price</span><span>Status</span><span className="text-right">Affected</span>
        </div>
        <div className="mx-3.5 hidden border-t border-line md:block" />

        <div className="slim min-h-0 flex-1 px-3.5 md:overflow-y-auto">
          {loading ? (
            <>
              <div className="hidden md:block">{[0, 1, 2, 3, 4, 5].map((i) => <SkeletonRow key={i} />)}</div>
              <div className="py-2 md:hidden"><SkeletonCard /></div>
            </>
          ) : pageRows.length === 0 ? (
            <EmptyState query={query} onClear={() => { setQuery(""); setFilter("All") }} />
          ) : (
            <>
              {/* desktop rows */}
              <div className="hidden md:block">
                {pageRows.map((r, idx) => {
                  const active = r.id === selectedId
                  return (
                    <button
                      key={r.id}
                      onClick={() => onSelect(r.id)}
                      style={{ animationDelay: `${Math.min(idx, 7) * 55}ms` }}
                      className={`grid w-full grid-cols-[1.35fr_1.35fr_0.85fr_0.75fr_0.55fr] items-center gap-2 border-b border-[#1d1d20] py-[7px] text-left transition-colors duration-150 last:border-0 animate-fade-up ${
                        active ? "rounded-lg bg-blue/[0.08] px-2" : "rounded-lg px-2 hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className={`block truncate text-[11.5px] ${active ? "font-medium text-ink" : "text-ink"}`}>{r.theirs}</span>
                        <span className="block truncate font-mono text-[9.5px] text-ink-3">{r.theirsCode}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[11.5px] text-ink">{r.ours}</span>
                        <span className="block truncate font-mono text-[9.5px] text-ink-3">{r.oursCode}</span>
                      </span>
                      <span>
                        <span className="block text-[11.5px] text-ink tabular-nums">
                          {r.price}
                          {r.was !== "none" && <span className="text-ink-4"> › </span>}
                          {r.was !== "none" && <span className="text-ink-2">{r.was}</span>}
                        </span>
                        {r.delta && <span className="block text-[9.5px] text-ink-3">{r.delta}</span>}
                      </span>
                      <span className="group"><StatusPill status={r.status} /></span>
                      <span className="text-right">
                        <span className="block text-[11.5px] text-ink tabular-nums">{r.customers.toLocaleString()}</span>
                        {r.status !== "No match" && <span className="block text-[9.5px] text-ink-3">customers</span>}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* mobile cards */}
              <div className="space-y-2 py-2 md:hidden">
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
                        <span className="text-ink tabular-nums">{r.price} <span className="text-ink-3">› {r.was}</span></span>
                        <span className="text-ink-3 tabular-nums">{r.customers.toLocaleString()} customers</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </>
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
