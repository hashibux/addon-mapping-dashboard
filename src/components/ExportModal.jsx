import { useState } from "react"
import Icon from "./Icon"
import { Modal, Spinner } from "./ui"

const FORMATS = [
  { id: "xlsx", label: "Excel (.xlsx)", hint: "Full mapping + codes" },
  { id: "csv", label: "CSV", hint: "Imports into most tools" },
  { id: "pdf", label: "PDF summary", hint: "For sign-off" },
]

export default function ExportModal({ open, onClose, stats, pushToast }) {
  const [format, setFormat] = useState("xlsx")
  const [matched, setMatched] = useState(true)
  const [review, setReview] = useState(true)
  const [members, setMembers] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [progress, setProgress] = useState(0)

  const startExport = () => {
    if (exporting) return
    setExporting(true)
    setProgress(0)
    const t = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(t)
          setTimeout(() => {
            setExporting(false)
            onClose()
            pushToast("Export ready", `mapping.${format} · ${stats.matched} matched rows`, { tone: "green", icon: "download" })
          }, 350)
          return 100
        }
        return Math.min(100, p + 12 + Math.random() * 14)
      })
    }, 180)
  }

  const checks = [
    { label: `Matched rows (${stats.matched})`, on: matched, set: setMatched },
    { label: `Needs review (${stats.check + stats.noMatch})`, on: review, set: setReview },
    { label: "Membership deltas", on: members, set: setMembers },
  ]

  return (
    <Modal open={open} onClose={onClose}>
      <div className="p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-soft text-blue">
            <Icon name="download" size={15} />
          </div>
          <div className="flex-1">
            <h3 className="text-[14px] font-semibold text-ink">Export mapping</h3>
            <p className="text-[11px] text-ink-3">Gorsuch Heating &amp; Air · 386 items</p>
          </div>
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full bg-card text-ink-3 transition hover:text-ink active:scale-90" aria-label="Close">
            <Icon name="close" size={13} />
          </button>
        </div>

        <p className="mb-1.5 mt-4 text-[10.5px] font-medium uppercase tracking-wider text-ink-4">Format</p>
        <div className="space-y-1.5">
          {FORMATS.map((f) => {
            const active = format === f.id
            return (
              <button
                key={f.id}
                onClick={() => setFormat(f.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all duration-150 active:scale-[0.99] ${
                  active ? "border-blue/70 bg-blue-soft" : "border-line bg-card hover:border-line-2"
                }`}
              >
                <span className={`flex h-4 w-4 items-center justify-center rounded-full border transition ${active ? "border-blue" : "border-line-2"}`}>
                  {active && <span className="h-2 w-2 rounded-full bg-blue" />}
                </span>
                <span className="flex-1 text-[12.5px] text-ink">{f.label}</span>
                <span className="text-[10.5px] text-ink-3">{f.hint}</span>
              </button>
            )
          })}
        </div>

        <p className="mb-1.5 mt-4 text-[10.5px] font-medium uppercase tracking-wider text-ink-4">Include</p>
        <div className="space-y-1">
          {checks.map((c) => (
            <button key={c.label} onClick={() => c.set(!c.on)} className="flex w-full items-center gap-2.5 rounded-lg px-1 py-1.5 text-left transition active:scale-[0.99]">
              <span className={`flex h-5 w-9 items-center rounded-full p-[2px] transition-colors duration-200 ${c.on ? "justify-end bg-blue" : "justify-start bg-[#3a3a40]"}`}>
                <span className="h-4 w-4 rounded-full bg-white shadow transition-transform" />
              </span>
              <span className="text-[12.5px] text-ink-2">{c.label}</span>
            </button>
          ))}
        </div>

        {exporting && (
          <div className="mt-4 animate-fade-in">
            <div className="flex justify-between text-[11px] text-ink-2">
              <span>Preparing {format.toUpperCase()}…</span>
              <span className="tabular-nums">{Math.round(progress)}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-card">
              <div className="h-full rounded-full bg-gradient-to-r from-blue to-green transition-all duration-200" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-full border border-line py-2 text-[12.5px] text-ink-2 transition hover:border-line-2 hover:text-ink active:scale-[0.98]">
            Cancel
          </button>
          <button
            onClick={startExport}
            disabled={exporting}
            className="flex flex-[2] items-center justify-center gap-2 rounded-full bg-white py-2 text-[12.5px] font-medium text-black transition hover:bg-neutral-200 active:scale-[0.98] disabled:opacity-70"
          >
            {exporting ? <Spinner size={13} /> : <Icon name="download" size={13} />}
            {exporting ? "Exporting…" : "Export file"}
          </button>
        </div>
      </div>
    </Modal>
  )
}
