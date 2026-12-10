import { useRef, useState } from "react"
import Icon from "./Icon"
import { StatusDot, Dropdown, DropdownItem } from "./ui"
import { Reveal } from "./Reveal"
import { T } from "../anim"

function NavItem({ icon, label, badge, active = false, chevron, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left text-[12.5px] transition-all duration-150 active:scale-[0.98] ${
        active
          ? "bg-white font-medium text-black shadow-sm"
          : "text-ink-2 hover:translate-x-[1px] hover:bg-white/[0.06] hover:text-ink"
      }`}
    >
      <Icon name={icon} size={14} className={`transition ${active ? "text-black" : "text-ink-3 group-hover:text-ink-2"}`} />
      <span className="flex-1">{label}</span>
      {badge && (
        <span className={`rounded-full px-1.5 py-[1px] text-[10px] leading-none ${active ? "bg-black text-white" : "bg-[#2b2b30] text-ink-2"}`}>
          {badge}
        </span>
      )}
      {chevron && <Icon name="chevronDown" size={12} className="text-ink-3 transition-transform duration-200 group-hover:translate-y-[1px]" />}
    </button>
  )
}

function SidebarBody({ shops, activeShop, onSelectShop, pushToast, onNavigate }) {
  const [wsOpen, setWsOpen] = useState(false)
  const [workspace, setWorkspace] = useState("Brookhurst")
  const wsBtn = useRef(null)

  return (
    <div className="flex h-full min-h-[320px] flex-col p-2.5">
      <Reveal delay={T.logo} className="flex items-center justify-between px-1.5 pb-3 pt-1">
        <div className="flex items-center gap-2">
          <div className="relative flex h-5 w-5 items-center justify-center">
            <span className="absolute left-0 top-0.5 h-3 w-3 rounded-[3px] bg-blue" />
            <span className="absolute bottom-0.5 right-0 h-3 w-3 rounded-[3px] bg-white" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-ink">Addon</span>
        </div>
        <button
          onClick={() => pushToast("Sidebar display", "Collapse is decorative in this demo", { tone: "blue", icon: "panel" })}
          className="hidden rounded-md p-1 text-ink-3 transition hover:bg-white/5 hover:text-ink-2 lg:block"
        >
          <Icon name="panel" size={15} />
        </button>
        <button onClick={onNavigate} className="rounded-md p-1 text-ink-3 transition hover:bg-white/5 lg:hidden">
          <Icon name="close" size={15} />
        </button>
      </Reveal>

      <Reveal delay={T.workspace} className="relative">
        <button
          ref={wsBtn}
          onClick={() => setWsOpen((v) => !v)}
          className="mb-3 flex w-full items-center gap-2.5 rounded-xl bg-card px-2.5 py-2 text-left transition hover:bg-card-2 active:scale-[0.99]"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2a2a2f] text-ink-2">
            <Icon name="book" size={13} />
          </div>
          <div className="flex-1 leading-tight">
            <div className="text-[12px] font-medium text-ink">{workspace}</div>
            <div className="text-[10.5px] text-ink-3">Home Services</div>
          </div>
          <Icon name={wsOpen ? "chevronDown" : "chevronUp"} size={12} className="text-ink-3" />
        </button>
        <Dropdown open={wsOpen} onClose={() => setWsOpen(false)} align="left" anchorRef={wsBtn} matchWidth>
          {["Brookhurst", "Hatchell Group", "Newark Central"].map((w) => (
            <DropdownItem
              key={w}
              icon="book"
              label={w}
              hint={w === workspace ? "current" : undefined}
              onClick={() => {
                setWorkspace(w)
                setWsOpen(false)
                pushToast(`Workspace: ${w}`, "Switched workspace context", { tone: "blue", icon: "book" })
              }}
            />
          ))}
        </Dropdown>
      </Reveal>

      <Reveal delay={T.navItems} className="px-2 pb-1.5 pt-1 text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-4">Workspace</Reveal>
      <div className="space-y-0.5">
        <Reveal delay={T.navItems + 90}><NavItem icon="grid" label="Portfolio" onClick={() => pushToast("Portfolio", "Demo — Shops is the live screen", { tone: "blue", icon: "grid" })} /></Reveal>
        <Reveal delay={T.navItems + 180}><NavItem icon="shop" label="Shops" badge="6" active onClick={onNavigate} /></Reveal>
        <Reveal delay={T.navItems + 270}><NavItem icon="book" label="Playbook" chevron onClick={() => pushToast("Playbook v7", "Playbook opens in the full app", { tone: "blue", icon: "book" })} /></Reveal>
      </div>

      <Reveal delay={T.navList} className="px-2 pb-1.5 pt-3 text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-4">In flight</Reveal>
      <div className="space-y-0.5">
        {shops.map((s, i) => {
          const active = s.name === activeShop
          return (
            <Reveal key={s.name} delay={T.navList + 80 + i * 70}>
              <button
                onClick={() => { onSelectShop(s.name); onNavigate?.() }}
                className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[6px] text-left text-[12px] transition-all duration-150 active:scale-[0.98] ${
                  active ? "bg-white/[0.07] text-ink" : "text-ink-2 hover:translate-x-[1px] hover:bg-white/[0.04] hover:text-ink"
                }`}
              >
                <StatusDot tone={s.tone} />
                <span className="flex-1 truncate">{s.name}</span>
                <span className="text-[10.5px] text-ink-3">{s.day}</span>
              </button>
            </Reveal>
          )
        })}
      </div>

      <div className="flex-1" />

      <Reveal delay={T.navFooter} className="mb-3 rounded-xl bg-card px-3 py-2.5">
        <button
          onClick={() => pushToast("Gate review", "Haverhill · Day 100 gate in 6 days", { tone: "blue", icon: "pin" })}
          className="w-full text-left active:scale-[0.99]"
        >
          <div className="flex items-center gap-1.5 text-[10.5px] text-ink-3">
            <Icon name="pin" size={11} />
            Next gate
          </div>
          <div className="mt-1 text-[12.5px] font-medium text-ink">Haverhill · Day 100</div>
          <div className="text-[10.5px] text-ink-3">Thu 29 Oct · 6 days</div>
        </button>
      </Reveal>

      <div className="space-y-0.5">
        <Reveal delay={T.navFooter + 120}><NavItem icon="settings" label="Settings" onClick={() => pushToast("Settings", "Demo — no settings screen yet", { tone: "blue", icon: "settings" })} /></Reveal>
        <Reveal delay={T.navFooter + 200}><NavItem icon="logout" label="Log out" onClick={() => pushToast("Logged out (not really)", "This is a design demo", { tone: "blue", icon: "logout" })} /></Reveal>
      </div>
    </div>
  )
}

export default function Sidebar({ shops, activeShop, onSelectShop, mobileOpen, onCloseMobile, pushToast }) {
  return (
    <>
      {/* desktop */}
      <aside className="hidden w-[198px] shrink-0 flex-col overflow-y-auto rounded-none bg-panel lg:flex xl:w-[208px]">
        <SidebarBody shops={shops} activeShop={activeShop} onSelectShop={onSelectShop} pushToast={pushToast} />
      </aside>

      {/* mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-[65] w-[280px] max-w-[85vw] bg-panel shadow-2xl transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarBody
          shops={shops}
          activeShop={activeShop}
          onSelectShop={onSelectShop}
          pushToast={pushToast}
          onNavigate={onCloseMobile}
        />
      </aside>
    </>
  )
}
