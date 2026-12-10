import Icon from "./Icon"
import { StatusDot } from "./ui"
import { shops } from "../data"

function NavItem({ icon, label, badge, active = false, chevron }) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[12.5px] ${
        active ? "bg-white font-medium text-black" : "text-ink-2"
      }`}
    >
      <Icon name={icon} size={14} className={active ? "text-black" : "text-ink-3"} />
      <span className="flex-1">{label}</span>
      {badge && (
        <span
          className={`rounded-full px-1.5 py-[1px] text-[10px] leading-none ${
            active ? "bg-black text-white" : "bg-[#2b2b30] text-ink-2"
          }`}
        >
          {badge}
        </span>
      )}
      {chevron && <Icon name="chevronDown" size={12} className="text-ink-3" />}
    </div>
  )
}

export default function Sidebar() {
  return (
    <aside className="flex w-[198px] shrink-0 flex-col rounded-2xl bg-panel p-2.5">
      <div className="flex items-center justify-between px-1.5 pb-3 pt-1">
        <div className="flex items-center gap-2">
          <div className="relative flex h-5 w-5 items-center justify-center">
            <span className="absolute left-0 top-0.5 h-3 w-3 rounded-[3px] bg-blue" />
            <span className="absolute bottom-0.5 right-0 h-3 w-3 rounded-[3px] bg-white" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-ink">Addon</span>
        </div>
        <button className="rounded-md p-1 text-ink-3">
          <Icon name="panel" size={15} />
        </button>
      </div>

      <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-card px-2.5 py-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2a2a2f] text-ink-2">
          <Icon name="book" size={13} />
        </div>
        <div className="flex-1 leading-tight">
          <div className="text-[12px] font-medium text-ink">Brookhurst</div>
          <div className="text-[10.5px] text-ink-3">Home Services</div>
        </div>
        <Icon name="chevronUp" size={12} className="text-ink-3" />
      </div>

      <div className="px-2 pb-1.5 pt-1 text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-4">
        Workspace
      </div>
      <div className="space-y-0.5">
        <NavItem icon="grid" label="Portfolio" />
        <NavItem icon="shop" label="Shops" badge="6" active />
        <NavItem icon="book" label="Playbook" chevron />
      </div>

      <div className="px-2 pb-1.5 pt-3 text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-4">
        In flight
      </div>
      <div className="space-y-0.5">
        {shops.map((s) => (
          <div
            key={s.name}
            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-[6px] text-[12px] ${
              s.active ? "text-ink" : "text-ink-2"
            }`}
          >
            <StatusDot tone={s.tone} />
            <span className="flex-1">{s.name}</span>
            <span className="text-[10.5px] text-ink-3">{s.day}</span>
          </div>
        ))}
      </div>

      <div className="flex-1" />

      <div className="mb-3 rounded-xl bg-card px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-[10.5px] text-ink-3">
          <Icon name="pin" size={11} />
          Next gate
        </div>
        <div className="mt-1 text-[12.5px] font-medium text-ink">Haverhill · Day 100</div>
        <div className="text-[10.5px] text-ink-3">Thu 29 Oct · 6 days</div>
      </div>

      <div className="space-y-0.5">
        <NavItem icon="settings" label="Settings" />
        <NavItem icon="logout" label="Log out" />
      </div>
    </aside>
  )
}
