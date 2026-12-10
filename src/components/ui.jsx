import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Icon from "./Icon"

export function StatusDot({ tone = "green" }) {
  const tones = {
    green: "bg-green",
    yellow: "bg-yellow",
    orange: "bg-orange",
    blue: "bg-blue",
    gray: "bg-[#3a3a40]",
  }
  return <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${tones[tone]}`} />
}

export function StatusPill({ status }) {
  const tonesBg = {
    Matched: "bg-green-soft text-green border-[#1e4d2e]",
    Check: "bg-yellow-soft text-yellow border-[#4a3a0c]",
    "No match": "bg-[#26262a] text-ink-2 border-[#33333a]",
  }
  const dotColor = { Matched: "bg-green", Check: "bg-yellow", "No match": "bg-orange" }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] text-[10.5px] leading-none whitespace-nowrap transition-transform duration-150 group-hover:scale-[1.04] ${tonesBg[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor[status]}`} />
      {status}
    </span>
  )
}

export function Spinner({ size = 14, className = "" }) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  )
}

export function SkeletonRow() {
  return (
    <div className="grid grid-cols-[1.35fr_1.35fr_0.85fr_0.75fr_0.55fr] items-center gap-2 border-b border-[#1d1d20] py-[9px] last:border-0">
      {[70, 60, 35, 45, 25].map((w, i) => (
        <div key={i} className="space-y-1.5">
          <div className="skeleton-shimmer h-2.5 rounded" style={{ width: `${w}%` }} />
          <div className="skeleton-shimmer h-2 rounded opacity-70" style={{ width: `${w * 0.6}%` }} />
        </div>
      ))}
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="md:hidden space-y-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-xl bg-card p-3">
          <div className="skeleton-shimmer h-3 w-1/2 rounded" />
          <div className="skeleton-shimmer mt-2 h-2 w-3/4 rounded" />
          <div className="mt-3 flex gap-2">
            <div className="skeleton-shimmer h-5 w-16 rounded-full" />
            <div className="skeleton-shimmer ml-auto h-5 w-12 rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ query, onClear }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center animate-fade-in">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-ink-3">
        <Icon name="search" size={16} />
      </div>
      <p className="text-[12.5px] font-medium text-ink">No items match{query ? ` “${query}”` : ""}</p>
      <p className="max-w-[260px] text-[11.5px] text-ink-3">
        Try a different code, name, or clear the status filter to see more of the price book.
      </p>
      <button
        onClick={onClear}
        className="mt-1 rounded-full border border-line-2 px-3 py-1.5 text-[11px] text-ink-2 transition hover:border-ink-3 hover:text-ink active:scale-95"
      >
        Clear search &amp; filters
      </button>
    </div>
  )
}

export function ToastStack({ toasts }) {
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[90] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4 sm:left-auto sm:right-5 sm:translate-x-0 sm:items-end sm:px-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex w-full items-center gap-2.5 rounded-xl border border-line-2 bg-[#1c1c1f]/95 py-2.5 pl-3 pr-3.5 shadow-xl shadow-black/40 backdrop-blur animate-toast-in"
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
              t.tone === "green" ? "bg-green text-[#04160b]" : t.tone === "blue" ? "bg-blue text-white" : "bg-[#2c2c31] text-ink-2"
            }`}
          >
            <Icon name={t.icon || "check"} size={12} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-medium text-ink">{t.title}</p>
            {t.body && <p className="truncate text-[11px] text-ink-3">{t.body}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Modal({ open, onClose, children, width = "max-w-md" }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in" />
      <div className={`relative w-full ${width} overflow-hidden rounded-t-2xl bg-panel shadow-2xl sm:rounded-2xl animate-scale-in`}>
        {children}
      </div>
    </div>
  )
}

export function Drawer({ open, onClose, children, side = "right", width = "w-[380px] max-w-[92vw]" }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open, onClose])

  if (!open) return null
  const slide = side === "right" ? "animate-slide-in-right right-0" : "animate-slide-in-left left-0"
  return (
    <div className="fixed inset-0 z-[70]">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in" />
      <div className={`absolute inset-y-0 ${slide} ${width} flex flex-col bg-panel shadow-2xl`}>
        {children}
      </div>
    </div>
  )
}

export function Dropdown({ open, onClose, children, align = "right", anchorRef, matchWidth = false, className = "" }) {
  const panelRef = useRef(null)
  const [box, setBox] = useState(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === "Escape" && onClose()
    const onClick = () => onClose()
    window.addEventListener("keydown", onKey)
    // close on next tick so the opening click doesn't instantly close it
    const t = setTimeout(() => window.addEventListener("click", onClick), 0)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("click", onClick)
      clearTimeout(t)
    }
  }, [open, onClose])

  // Position the panel against its trigger in viewport coordinates, flipping
  // above the trigger when there isn't room below.
  const place = useCallback(() => {
    const anchor = anchorRef?.current
    const panel = panelRef.current
    if (!anchor || !panel) return
    const r = anchor.getBoundingClientRect()
    const w = matchWidth ? r.width : panel.offsetWidth
    const h = panel.offsetHeight
    const gap = 6
    const margin = 8
    const left = Math.min(Math.max(margin, align === "right" ? r.right - w : r.left), Math.max(margin, window.innerWidth - w - margin))
    let top = r.bottom + gap
    if (top + h > window.innerHeight - margin && r.top - gap - h >= margin) top = r.top - gap - h
    setBox({ left, top, width: matchWidth ? r.width : undefined, minWidth: matchWidth ? r.width : undefined })
  }, [align, anchorRef, matchWidth])

  useLayoutEffect(() => {
    if (!open) { setBox(null); return }
    place()
    const raf = requestAnimationFrame(place)
    window.addEventListener("resize", place)
    // capture so scrolling inside panels also repositions
    window.addEventListener("scroll", place, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [open, place])

  if (!open) return null

  // Rendered in a portal so no ancestor transform/overflow/z-index can clip or
  // bury it — this was why dropdowns used to slide behind the cards below.
  return createPortal(
    <div
      ref={panelRef}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        left: box?.left ?? 0,
        top: box?.top ?? 0,
        width: box?.width,
        minWidth: box?.minWidth,
        visibility: box ? "visible" : "hidden",
      }}
      className={`z-[85] min-w-[180px] overflow-hidden rounded-xl border border-line bg-[#1c1c1f] p-1 shadow-xl shadow-black/50 animate-scale-in ${className}`}
    >
      {children}
    </div>,
    document.body
  )
}

export function DropdownItem({ icon, label, hint, danger = false, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] transition active:scale-[0.98] ${
        danger ? "text-red-400 hover:bg-red-500/10" : "text-ink-2 hover:bg-white/5 hover:text-ink"
      }`}
    >
      {icon && <Icon name={icon} size={13} className="shrink-0 opacity-70" />}
      <span className="flex-1 truncate">{label}</span>
      {hint && <span className="text-[10.5px] text-ink-4">{hint}</span>}
    </button>
  )
}
