import Icon from "./Icon"
import { Pill, Toggle } from "./ui"
import { memberships } from "../data"

function DiagnosticCard() {
  return (
    <div className="rounded-2xl bg-panel p-3">
      <div className="flex items-center gap-1.5">
        <h2 className="text-[12.5px] font-medium text-ink">Diagnostic, after hours</h2>
        <span className="rounded-full bg-yellow px-1.5 py-[1px] text-[9.5px] font-medium text-[#1c1503]">
          Check
        </span>
        <button className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-card text-ink-3">
          <Icon name="close" size={11} />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <div className="rounded-xl bg-card p-2">
          <div className="text-[17px] font-semibold leading-none text-ink">
            $149 <span className="text-[9.5px] font-medium uppercase tracking-wide text-ink-4">theirs</span>
          </div>
          <div className="mt-1 text-[9.5px] leading-tight text-ink-3">Include the first 30 minutes of labour</div>
        </div>
        <div className="rounded-xl bg-card p-2">
          <div className="text-[17px] font-semibold leading-none text-ink">
            $189 <span className="text-[9.5px] font-medium uppercase tracking-wide text-ink-4">ours</span>
          </div>
          <div className="mt-1 text-[9.5px] leading-tight text-ink-3">Labour billed from the flat rate book</div>
        </div>
      </div>

      <div className="mt-2 flex items-start gap-1.5 text-[10.5px] leading-snug text-ink-2">
        <Icon name="sparkle" size={11} className="mt-[2px] shrink-0 text-blue" />
        <span>
          Matched on name and code family. Their price includes 30 minutes of labour; ours does not, so
          customers would pay more for the same visit.
        </span>
      </div>

      <div className="mt-2.5 text-[9.5px] font-medium uppercase tracking-[0.1em] text-ink-4">Source row 88</div>
      <div className="mt-1 rounded-lg bg-card p-2">
        <div className="font-mono text-[9.5px] leading-relaxed text-ink-2">
          GH-D020 · Diagnostic after hours · 149.00 · incl 0.5 hr
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-[10px] text-ink-3">
          <Icon name="clock" size={10} />
          Affects 611 customers in the last 12 months
        </div>
      </div>

      <div className="mt-2 space-y-1.5">
        <div className="flex items-center gap-2 text-[11px] text-ink-2">
          <span className="flex h-3.5 w-3.5 rounded-full border border-line-2" />
          Use ours at $189
        </div>
        <div className="flex items-center gap-2 text-[11px] text-ink-2">
          <span className="flex h-3.5 w-3.5 rounded-full border border-line-2" />
          Keep $149 for members until Day 60
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-blue bg-blue-soft px-2 py-1.5 text-[11px] text-ink">
          <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-blue">
            <span className="h-1.5 w-1.5 rounded-full bg-blue" />
          </span>
          Map to diagnostic plus 0.5 hr labour
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        <button className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line bg-card py-[5px] text-[10.5px] text-ink-2">
          <Icon name="sparkle" size={11} />
          Ask Dwayne
        </button>
        <button className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-blue py-[5px] text-[10.5px] font-medium text-white">
          <Icon name="check" size={11} />
          Decide
        </button>
      </div>
    </div>
  )
}

function MembershipsCard() {
  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-2xl bg-panel p-3">
      <div className="flex items-center gap-1.5">
        <h2 className="text-[12.5px] font-medium text-ink">Memberships</h2>
        <span className="ml-auto rounded-full bg-orange px-2 py-[1px] text-[9.5px] font-medium text-[#1e0d02]">
          Far below list
        </span>
      </div>

      <div className="mt-2 space-y-2">
        {memberships.map((m) => (
          <div key={m.plan}>
            <div className="flex items-center gap-1.5 whitespace-nowrap text-[11px]">
              <span className="text-ink">{m.plan}</span>
              <span className="text-ink-3">{m.members}</span>
              <span className="ml-auto rounded-full bg-yellow-soft px-1.5 py-[1px] text-[9px] text-yellow">
                {m.delta}
              </span>
            </div>
            <div className="mt-1 rounded-lg bg-card px-2 py-1.5">
              <div className="flex items-center gap-2 whitespace-nowrap text-[10px]">
                <span className="w-8 text-ink-4">{m.theirsLabel}</span>
                <span className="rounded-full bg-[#26262a] px-2 py-[2px] text-ink-2">{m.theirsValue}</span>
              </div>
              <div className="mt-1 flex items-center gap-2 whitespace-nowrap text-[10px]">
                <span className="w-8 text-ink-4">{m.oursLabel}</span>
                <span className="rounded-full bg-blue px-2 py-[2px] font-medium text-white">{m.oursName}</span>
                <span className="rounded-full bg-blue px-2 py-[2px] font-medium text-white">{m.oursValue}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-[#2a2410] p-2 text-[10px] leading-snug text-[#cdb96a]">
        <Icon name="warn" size={11} className="mt-[1px] shrink-0" />
        <span>
          This rise touches 1,274 members. A member message is planned before it can go live.
        </span>
      </div>

      <div className="flex items-center justify-between pt-2 text-[10.5px] text-ink-3">
        <span>Draft plan</span>
        <Icon name="pen" size={11} />
      </div>
    </div>
  )
}

export default function RightRail() {
  return (
    <div className="flex w-[318px] shrink-0 flex-col gap-2">
      <DiagnosticCard />
      <MembershipsCard />
    </div>
  )
}
