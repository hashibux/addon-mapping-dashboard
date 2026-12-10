import Icon from "./Icon"
import { Pill } from "./ui"
import { priceBookRows, tabs } from "../data"

function ProgressBar() {
  return (
    <div className="flex h-[7px] w-full gap-[2px] overflow-hidden rounded-full">
      <div className="h-full rounded-l-full bg-green" style={{ width: "78%" }} />
      <div className="h-full bg-yellow" style={{ width: "13%" }} />
      <div className="h-full rounded-r-full bg-orange" style={{ width: "9%" }} />
    </div>
  )
}

function StatusPill({ status }) {
  const tones = { Matched: "green-outline", Check: "yellow-outline", "No match": "neutral" }
  const dot = { Matched: "green", Check: "yellow", "No match": "orange" }
  const tonesBg = {
    Matched: "bg-green-soft text-green border-[#1e4d2e]",
    Check: "bg-yellow-soft text-yellow border-[#4a3a0c]",
    "No match": "bg-[#26262a] text-ink-2 border-[#33333a]",
  }
  const dotColor = { Matched: "bg-green", Check: "bg-yellow", "No match": "bg-orange" }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-[2px] text-[10.5px] leading-none whitespace-nowrap ${tonesBg[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor[status]}`} />
      {status}
    </span>
  )
}

export default function MainPanel() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      {/* tabs + actions */}
      <div className="flex items-center gap-1">
        <div className="flex items-center gap-1">
          {tabs.map((t) => (
            <button
              key={t}
              className={`rounded-full px-3 py-[6px] text-[11.5px] ${
                t === "Mapping"
                  ? "bg-white font-medium text-black"
                  : "text-ink-2 hover:bg-card"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button className="flex items-center gap-1.5 rounded-full border border-line bg-panel px-3 py-[6px] text-[11.5px] text-ink-2">
            <Icon name="file" size={12} />
            Export mapping
          </button>
          <button className="flex items-center gap-1.5 rounded-full bg-white px-3 py-[6px] text-[11.5px] font-medium text-black">
            <Icon name="check" size={12} />
            Accept 301 matched
          </button>
        </div>
      </div>

      {/* price book card */}
      <div className="rounded-2xl bg-panel p-3.5">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <h2 className="text-[13.5px] font-semibold text-ink">Price book</h2>
          <span className="text-[11px] text-ink-3">386 items</span>
          <div className="ml-auto flex items-center gap-1.5">
            <button className="flex items-center gap-1 rounded-full bg-white px-2.5 py-[3px] text-[10.5px] font-medium text-black">
              Price book
              <span className="rounded-full bg-[#ececec] px-1.5 py-[1px] text-[9.5px]">386</span>
            </button>
            <button className="rounded-full border border-line-2 px-2.5 py-[3px] text-[10.5px] text-ink-2">
              Memberships <span className="text-ink-3">2</span>
            </button>
            <button className="rounded-full border border-line-2 px-2.5 py-[3px] text-[10.5px] text-ink-2">
              Job types <span className="text-ink-3">41</span>
            </button>
          </div>
        </div>

        <div className="mt-2 flex items-end gap-2">
          <span className="text-[34px] font-semibold leading-none tracking-tight text-ink">301</span>
          <span className="mb-0.5 text-[12px] text-ink-3">
            matched of <span className="font-medium text-ink">386</span>
          </span>
          <span className="mb-0.5 rounded-full bg-green px-2 py-[2px] text-[10.5px] font-medium text-[#04160b]">
            78%
          </span>

          <div className="ml-auto flex items-center gap-2 whitespace-nowrap">
            <span className="flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-[4px] text-[10.5px] text-ink-2">
              <Icon name="file" size={11} />
              gorsuch-pricebook-2026-10-07.xlsx
            </span>
            <span className="text-[10.5px] text-ink-3">Read Wed 7 Oct</span>
          </div>
        </div>

        <div className="mt-3">
          <ProgressBar />
        </div>

        <div className="mt-2.5 flex items-center gap-4 text-[10.5px] text-ink-2">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-green" />Matched 301</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-yellow" />Check 52</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-orange" />No match 33</span>
        </div>
      </div>

      {/* theirs vs ours table */}
      <div className="flex min-h-0 flex-1 flex-col rounded-2xl bg-panel">
        <div className="flex items-center gap-2 whitespace-nowrap px-3.5 pb-2 pt-3">
          <h2 className="shrink-0 text-[13.5px] font-semibold text-ink">Theirs vs ours</h2>
          <span className="text-[11px] text-ink-3">386</span>

          <div className="ml-6 flex items-center gap-[1px] rounded-full bg-[#0e0e0f] p-[2px]">
            {["All", "Matched", "Check", "No match"].map((f, i) => (
              <button
                key={f}
                className={`rounded-full px-3 py-[4px] text-[10.5px] ${
                  i === 0 ? "bg-[#2a2a2e] font-medium text-ink" : "text-ink-3"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="ml-auto flex h-7 w-[210px] items-center gap-2 rounded-full border border-line bg-card px-3 text-ink-3">
            <Icon name="search" size={12} />
            <span className="text-[11px]">Search item or code</span>
          </div>
        </div>

        <div className="grid grid-cols-[1.35fr_1.35fr_0.85fr_0.75fr_0.55fr] gap-2 px-3.5 pb-1.5 text-[10px] text-ink-3">
          <span>Theirs</span>
          <span>Ours</span>
          <span>Price</span>
          <span>Status</span>
          <span className="text-right">Affected</span>
        </div>
        <div className="mx-3.5 border-t border-line" />

        <div className="slim min-h-0 flex-1 overflow-y-auto px-3.5">
          {priceBookRows.map((r) => (
            <div
              key={r.theirs}
              className="grid grid-cols-[1.35fr_1.35fr_0.85fr_0.75fr_0.55fr] items-center gap-2 border-b border-[#1d1d20] py-[6px] last:border-0"
            >
              <div className="min-w-0">
                <div className="truncate text-[11.5px] text-ink">{r.theirs}</div>
                <div className="truncate font-mono text-[9.5px] text-ink-3">{r.theirsCode}</div>
              </div>
              <div className="min-w-0">
                <div className="truncate text-[11.5px] text-ink">{r.ours}</div>
                <div className="truncate font-mono text-[9.5px] text-ink-3">{r.oursCode}</div>
              </div>
              <div>
                <div className="text-[11.5px] text-ink">
                  {r.price}
                  {r.was !== "none" && <span className="text-ink-4"> › </span>}
                  {r.was !== "none" && <span className="text-ink-2">{r.was}</span>}
                </div>
                {r.delta && (
                  <div className={`text-[9.5px] ${r.status === "No match" ? "text-ink-3" : "text-ink-3"}`}>
                    {r.delta}
                  </div>
                )}
              </div>
              <div>
                <StatusPill status={r.status} />
              </div>
              <div className="text-right">
                <div className="text-[11.5px] text-ink">{r.customers}</div>
                {r.status !== "No match" && <div className="text-[9.5px] text-ink-3">customers</div>}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-line px-3.5 py-2.5">
          <span className="text-[10.5px] text-ink-3">Showing 9 of 386 items · page 1 of 43</span>
          <div className="flex gap-1.5">
            <button className="flex h-6 w-6 items-center justify-center rounded-full bg-card text-ink-3">
              <Icon name="chevronLeft" size={12} />
            </button>
            <button className="flex h-6 w-6 items-center justify-center rounded-full bg-card text-ink-2">
              <Icon name="chevronRight" size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
