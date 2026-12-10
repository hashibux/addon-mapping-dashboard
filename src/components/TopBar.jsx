import { useRef, useState } from "react"
import Icon from "./Icon"
import { Dropdown, DropdownItem } from "./ui"
import { notifications } from "../data"
import { Reveal } from "./Reveal"
import { T } from "../anim"

export default function TopBar({ onMenu, onExport, pushToast }) {
  const [userOpen, setUserOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [searchFocus, setSearchFocus] = useState(false)
  const userBtn = useRef(null)
  const notifBtn = useRef(null)

  return (
    <div className="flex items-center gap-2 px-1 pb-2 pt-2 sm:gap-3 sm:px-3 sm:pt-1">
      <Reveal delay={T.topbarTitle} className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          onClick={onMenu}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1d1d20] text-ink-2 transition hover:bg-[#26262b] hover:text-ink active:scale-95 lg:hidden"
          aria-label="Open menu"
        >
          <Icon name="menu" size={15} />
        </button>
        <button
          onClick={() => pushToast("Back to shops", "Demo — already at the shop level", { tone: "blue", icon: "chevronLeft" })}
          className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1d1d20] text-ink-2 transition hover:bg-[#26262b] hover:text-ink active:scale-95 lg:flex"
          aria-label="Back"
        >
          <Icon name="chevronLeft" size={15} />
        </button>

        <div className="min-w-0">
          <div className="truncate text-[10.5px] text-ink-3">Shops · Hatchell Heating &amp; Air · Newark</div>
          <div className="flex items-center gap-2">
            <h1 className="truncate text-[16px] font-semibold tracking-tight text-ink sm:text-[18px]">
              Gorsuch Heating &amp; Air
            </h1>
            <span className="hidden shrink-0 rounded-full border border-line-2 px-2 py-[2px] text-[10px] text-ink-2 sm:inline">
              Day 18 of 100
            </span>
          </div>
        </div>
      </Reveal>

      <Reveal delay={T.topbarRight} className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={() => {
            document.getElementById("table-search")?.focus()
            pushToast("Search the price book", "Type a name or code below", { tone: "blue", icon: "search" })
          }}
          className={`hidden h-8 items-center gap-2 rounded-full border bg-panel px-3 transition md:flex md:w-[160px] xl:w-[196px] ${
            searchFocus ? "border-line-2" : "border-line hover:border-line-2"
          } text-ink-3`}
        >
          <Icon name="search" size={13} />
          <span className="text-[12px]">Search</span>
          <kbd className="ml-auto hidden rounded bg-white/5 px-1.5 text-[10px] text-ink-4 xl:inline">/</kbd>
        </button>

        <div className="relative">
          <button
            ref={userBtn}
            onClick={() => { setUserOpen((v) => !v); setNotifOpen(false) }}
            className="flex h-8 items-center gap-2 rounded-full border border-line bg-panel py-1 pl-1 pr-2 transition hover:border-line-2 hover:bg-[#1a1a1d] active:scale-[0.98]"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e9e9ea] text-[10px] font-semibold text-black">
              NZ
            </div>
            <div className="hidden text-left leading-tight sm:block">
              <div className="text-[11.5px] font-medium text-ink">Nizam</div>
              <div className="hidden text-[9.5px] text-ink-3 xl:block">contact.nizam@gmail.com</div>
            </div>
            <Icon name="chevronDown" size={11} className={`text-ink-3 transition-transform duration-200 ${userOpen ? "rotate-180" : ""}`} />
          </button>
          <Dropdown open={userOpen} onClose={() => setUserOpen(false)} anchorRef={userBtn}>
            <div className="px-2.5 py-2">
              <p className="text-[12px] font-medium text-ink">Nizam</p>
              <p className="truncate text-[10.5px] text-ink-3">contact.nizam@gmail.com</p>
            </div>
            <div className="mx-1 border-t border-line" />
            <DropdownItem icon="settings" label="Account settings" onClick={() => pushToast("Account", "Demo menu item", { tone: "blue", icon: "settings" })} />
            <DropdownItem icon="bell" label="Notification prefs" onClick={() => pushToast("Notifications", "Demo menu item", { tone: "blue", icon: "bell" })} />
            <DropdownItem icon="logout" label="Log out" danger onClick={() => pushToast("Logged out (not really)", "Design demo", { tone: "blue", icon: "logout" })} />
          </Dropdown>
        </div>

        <div className="relative">
          <button
            ref={notifBtn}
            onClick={() => { setNotifOpen((v) => !v); setUserOpen(false) }}
            className="relative flex h-8 w-8 items-center justify-center rounded-full border border-line bg-panel text-ink-2 transition hover:border-line-2 hover:text-ink active:scale-95"
            aria-label="Notifications"
          >
            <Icon name="bell" size={14} />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-orange ring-2 ring-panel" />
          </button>
          <Dropdown open={notifOpen} onClose={() => setNotifOpen(false)} anchorRef={notifBtn} className="w-[280px]">
            <p className="px-2.5 pb-1 pt-1.5 text-[10.5px] font-medium uppercase tracking-wider text-ink-4">Notifications</p>
            {notifications.map((n) => (
              <button
                key={n.title}
                onClick={() => { setNotifOpen(false); pushToast(n.title, n.body, { tone: "blue", icon: "bell" }) }}
                className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-white/5 active:scale-[0.99]"
              >
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.tone === "green" ? "bg-green" : n.tone === "blue" ? "bg-blue" : "bg-orange"}`} />
                <span>
                  <span className="block text-[12px] font-medium text-ink">{n.title}</span>
                  <span className="block text-[10.5px] text-ink-3">{n.body}</span>
                </span>
              </button>
            ))}
          </Dropdown>
        </div>
      </Reveal>
    </div>
  )
}
