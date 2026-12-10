import { useState } from "react"
import Icon from "./Icon"
import { Spinner } from "./ui"
import { memberships } from "../data"

const OPTIONS = [
  { id: "ours", label: "Use ours at $189" },
  { id: "keep", label: "Keep $149 for members until Day 60" },
  { id: "map", label: "Map to diagnostic plus 0.5 hr labour" },
]

function DiagnosticCard({ row, onDecide, onAsk, pushToast }) {
  const [choice, setChoice] = useState("map")
  const [deciding, setDeciding] = useState(false)
  const [asking, setAsking] = useState(false)
  const isCheck = row.status === "Check"

  const handleDecide = () => {
    if (deciding || !isCheck) return
    setDeciding(true)
    onDecide(choice, () => setDeciding(false))
  }

  const handleAsk = () => {
    if (asking) return
    setAsking(true)
    setTimeout(() => {
      setAsking(false)
      onAsk()
    }, 450)
  }

  return (
    <div id="decision-card" className="scroll-mt-3 rounded-2xl bg-panel p-3 animate-fade-up" style={{ animationDelay: "140ms" }}>
      <div className="flex items-center gap-1.5">
        <h2 className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">{row.theirs}</h2>
        <span className={`shrink-0 rounded-full px-1.5 py-[2px] text-[9.5px] font-medium ${
          row.status === "Matched" ? "bg-green text-[#04160b]" : row.status === "Check" ? "bg-yellow text-[#1c1503]" : "bg-orange text-[#1e0d02]"
        }`}>
          {row.status}
        </span>
        <button
          onClick={() => pushToast("Card pinned", "Kept open while you review", { tone: "blue", icon: "pin" })}
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-card text-ink-3 transition hover:text-ink active:scale-90"
          aria-label="Dismiss"
        >
          <Icon name="close" size={11} />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <div className="rounded-xl bg-card p-2 transition hover:bg-card-2">
          <div className="text-[17px] font-semibold leading-none text-ink tabular-nums">
            {row.price} <span className="text-[9.5px] font-medium uppercase tracking-wide text-ink-4">theirs</span>
          </div>
          <div className="mt-1 text-[9.5px] leading-tight text-ink-3">Includes the first 30 minutes of labour</div>
        </div>
        <div className="rounded-xl bg-card p-2 transition hover:bg-card-2">
          <div className="text-[17px] font-semibold leading-none text-ink tabular-nums">
            {row.was === "none" ? "—" : row.was} <span className="text-[9.5px] font-medium uppercase tracking-wide text-ink-4">ours</span>
          </div>
          <div className="mt-1 text-[9.5px] leading-tight text-ink-3">Labour billed from the flat rate book</div>
        </div>
      </div>

      <div className="mt-2 flex items-start gap-1.5 text-[10.5px] leading-snug text-ink-2">
        <Icon name="sparkle" size={11} className="mt-[2px] shrink-0 text-blue" />
        <span>{row.note || "Matched on name and code family. Review the source row before confirming the mapping."}</span>
      </div>

      <div className="mt-2.5 text-[9.5px] font-medium uppercase tracking-[0.1em] text-ink-4">Source row 88</div>
      <div className="mt-1 rounded-lg bg-card p-2">
        <div className="font-mono text-[9.5px] leading-relaxed text-ink-2">{row.theirsCode} · {row.theirs} · {row.price} · incl 0.5 hr</div>
        <div className="mt-1 flex items-center gap-1.5 text-[10px] text-ink-3">
          <Icon name="clock" size={10} />
          Affects {row.customers.toLocaleString()} customers in the last 12 months
        </div>
      </div>

      <div className="mt-2 space-y-1.5" role="radiogroup" aria-label="Decision options">
        {OPTIONS.map((o) => {
          const selected = choice === o.id
          return (
            <button
              key={o.id}
              role="radio"
              aria-checked={selected}
              onClick={() => setChoice(o.id)}
              className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition-all duration-150 active:scale-[0.99] ${
                selected ? "border border-blue bg-blue-soft text-ink" : "border border-transparent text-ink-2 hover:bg-white/[0.04]"
              }`}
            >
              <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border transition ${selected ? "border-blue" : "border-line-2"}`}>
                {selected && <span className="h-1.5 w-1.5 rounded-full bg-blue" />}
              </span>
              {o.label}
            </button>
          )
        })}
      </div>

      {!isCheck && (
        <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-green-soft px-2 py-1.5 text-[10.5px] text-green animate-fade-in">
          <Icon name="check" size={11} />
          {row.decision ? "Decision recorded — mapped to standard item." : "Already matched — no decision needed."}
        </p>
      )}

      <p className="mt-2 text-[10px] text-ink-4">Dwayne Gorsuch approves price changes that touch customers.</p>

      <div className="mt-2 flex items-center gap-1.5">
        <button
          onClick={handleAsk}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-card py-[6px] text-[10.5px] text-ink-2 transition hover:border-line-2 hover:text-ink active:scale-[0.98]"
        >
          {asking ? <Spinner size={11} /> : <Icon name="sparkle" size={11} />}
          {asking ? "Opening…" : "Ask Dwayne"}
        </button>
        <button
          onClick={handleDecide}
          disabled={deciding || !isCheck}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-blue py-[6px] text-[10.5px] font-medium text-white shadow transition hover:bg-blue-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {deciding ? <Spinner size={11} /> : <Icon name="check" size={11} />}
          {deciding ? "Saving…" : isCheck ? "Decide" : "Decided"}
        </button>
      </div>
    </div>
  )
}

function MembershipsCard({ bootLoading, pushToast }) {
  if (bootLoading) {
    return (
      <div className="rounded-2xl bg-panel p-3">
        <div className="skeleton-shimmer h-4 w-1/2 rounded" />
        <div className="skeleton-shimmer mt-3 h-16 rounded-xl" />
        <div className="skeleton-shimmer mt-2 h-16 rounded-xl" />
        <div className="skeleton-shimmer mt-2 h-12 rounded-lg" />
      </div>
    )
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-2xl bg-panel p-3 animate-fade-up" style={{ animationDelay: "200ms" }}>
      <div className="flex items-center gap-1.5">
        <h2 className="text-[12.5px] font-medium text-ink">Memberships</h2>
        <button
          onClick={() => pushToast("Far below list", "Comfort Club trails list by ~$8/mo", { tone: "blue", icon: "info" })}
          className="ml-auto rounded-full bg-orange px-2 py-[2px] text-[9.5px] font-medium text-[#1e0d02] transition hover:brightness-110 active:scale-95"
        >
          Far below list
        </button>
      </div>

      <div className="mt-2 space-y-2">
        {memberships.map((m) => (
          <div key={m.plan} className="group">
            <div className="flex items-center gap-1.5 whitespace-nowrap text-[11px]">
              <span className="text-ink">{m.plan}</span>
              <span className="text-ink-3">{m.members}</span>
              <span className="ml-auto rounded-full bg-yellow-soft px-1.5 py-[1px] text-[9px] text-yellow tabular-nums">{m.delta}</span>
            </div>
            <button
              onClick={() => pushToast(m.plan, `${m.members} · ${m.delta}`, { tone: "blue", icon: "shop" })}
              className="mt-1 block w-full rounded-lg bg-card px-2 py-1.5 text-left transition hover:bg-card-2 active:scale-[0.99]"
            >
              <div className="flex items-center gap-2 whitespace-nowrap text-[10px]">
                <span className="w-8 text-ink-4">{m.theirsLabel}</span>
                <span className="rounded-full bg-[#26262a] px-2 py-[2px] text-ink-2 tabular-nums">{m.theirsValue}</span>
              </div>
              <div className="mt-1 flex items-center gap-2 whitespace-nowrap text-[10px]">
                <span className="w-8 text-ink-4">{m.oursLabel}</span>
                <span className="rounded-full bg-blue px-2 py-[2px] font-medium text-white">{m.oursName}</span>
                <span className="rounded-full bg-blue/20 px-2 py-[2px] font-medium text-blue-200 tabular-nums">{m.oursValue}</span>
              </div>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-[#2a2410] p-2 text-[10px] leading-snug text-[#cdb96a]">
        <Icon name="warn" size={11} className="mt-[1px] shrink-0" />
        <span>This rise touches 1,274 members. A member message is planned before it can go live.</span>
      </div>

      <button
        onClick={() => pushToast("Draft plan", "Member message draft opens in the full app", { tone: "blue", icon: "pen" })}
        className="group mt-auto flex items-center justify-between pt-2 text-[10.5px] text-ink-3 transition hover:text-ink-2"
      >
        <span>Draft plan</span>
        <Icon name="pen" size={11} className="transition-transform duration-150 group-hover:-translate-y-[1px] group-hover:translate-x-[1px]" />
      </button>
    </div>
  )
}

export default function RightRail({ row, onDecide, onAsk, bootLoading, pushToast }) {
  if (bootLoading) {
    return (
      <div className="flex w-full shrink-0 flex-col gap-2.5 xl:w-[318px]">
        <div className="rounded-2xl bg-panel p-3">
          <div className="skeleton-shimmer h-4 w-2/3 rounded" />
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <div className="skeleton-shimmer h-16 rounded-xl" />
            <div className="skeleton-shimmer h-16 rounded-xl" />
          </div>
          <div className="skeleton-shimmer mt-2 h-10 rounded-lg" />
          <div className="skeleton-shimmer mt-2 h-20 rounded-lg" />
        </div>
        <MembershipsCard bootLoading pushToast={pushToast} />
      </div>
    )
  }
  return (
    <div className="flex w-full shrink-0 flex-col gap-2.5 xl:w-[318px]">
      <DiagnosticCard key={row.id} row={row} onDecide={onDecide} onAsk={onAsk} pushToast={pushToast} />
      <MembershipsCard pushToast={pushToast} />
    </div>
  )
}
