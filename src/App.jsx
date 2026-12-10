import { useCallback, useEffect, useMemo, useState } from "react"
import Sidebar from "./components/Sidebar"
import TopBar from "./components/TopBar"
import MainPanel from "./components/MainPanel"
import RightRail from "./components/RightRail"
import AskDrawer from "./components/AskDrawer"
import ExportModal from "./components/ExportModal"
import { ToastStack } from "./components/ui"
import { priceBookRows as initialRows, shops as initialShops } from "./data"

let toastId = 0

export default function App() {
  const [rows, setRows] = useState(initialRows)
  const [shops] = useState(initialShops)
  const [activeShop, setActiveShop] = useState("Gorsuch")
  const [selectedId, setSelectedId] = useState("row-4")
  const [bootLoading, setBootLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [askOpen, setAskOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const [decided, setDecided] = useState(0)

  const pushToast = useCallback((title, body, opts = {}) => {
    const id = ++toastId
    setToasts((t) => [...t.slice(-2), { id, title, body, tone: opts.tone || "green", icon: opts.icon || "check" }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setBootLoading(false), 1100)
    return () => clearTimeout(t)
  }, [])

  // lock scroll when mobile drawer open
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [sidebarOpen])

  const stats = useMemo(() => {
    const matched = 301 + decided
    const check = Math.max(0, 52 - decided)
    const noMatch = 386 - matched - check
    return { matched, check, noMatch, pct: Math.round((matched / 386) * 100) }
  }, [decided])

  const selected = rows.find((r) => r.id === selectedId) || rows[3]

  const decideRow = useCallback((id, choice) => {
    setRows((prev) => prev.map((r) => (r.id === id && r.status === "Check" ? { ...r, status: "Matched", decision: choice } : r)))
    // header counts track the full 386-item book
    setDecided((d) => d + 1)
  }, [])

  return (
    <div className="flex min-h-screen w-full justify-center bg-[#0c0c0d] lg:bg-[#a8a8a8] lg:p-4 xl:p-6">
      <div className="flex min-h-screen w-full max-w-[1400px] flex-col gap-0 overflow-hidden bg-app lg:min-h-0 lg:flex-row lg:gap-2.5 lg:rounded-[24px] lg:p-2.5 lg:shadow-2xl lg:shadow-black/40">
        <Sidebar
          shops={shops}
          activeShop={activeShop}
          onSelectShop={(name) => {
            setActiveShop(name)
            setSidebarOpen(false)
            if (name !== "Gorsuch") pushToast(`Switched to ${name}`, "Demo data shown for Gorsuch", { tone: "blue", icon: "shop" })
          }}
          mobileOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
          bootLoading={bootLoading}
          pushToast={pushToast}
        />

        <main className="flex min-w-0 flex-1 flex-col">
          <TopBar
            onMenu={() => setSidebarOpen(true)}
            onExport={() => setExportOpen(true)}
            pushToast={pushToast}
            bootLoading={bootLoading}
          />
          <div className="flex min-h-0 flex-1 flex-col gap-3 px-3 pb-4 pt-1 sm:px-4 lg:px-0 lg:pr-2.5 lg:pb-1 xl:flex-row xl:gap-2.5">
            <MainPanel
              rows={rows}
              stats={stats}
              selectedId={selected?.id}
              onSelect={(id) => {
                setSelectedId(id)
                if (window.innerWidth < 1280) {
                  document.getElementById("decision-card")?.scrollIntoView({ behavior: "smooth", block: "nearest" })
                }
              }}
              onExport={() => setExportOpen(true)}
              bootLoading={bootLoading}
              pushToast={pushToast}
              onAccept={(done) => {
                setTimeout(() => {
                  pushToast("301 items accepted", "Mapping queued for export", { tone: "green" })
                  done()
                }, 1200)
              }}
            />
            <RightRail
              row={selected}
              onDecide={(choice, done) => {
                setTimeout(() => {
                  decideRow(selected.id, choice)
                  pushToast("Decision saved", `${selected.theirs} → matched`, { tone: "green" })
                  done()
                }, 900)
              }}
              onAsk={() => setAskOpen(true)}
              bootLoading={bootLoading}
              pushToast={pushToast}
            />
          </div>
        </main>
      </div>

      {/* mobile sidebar overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-[2px] lg:hidden animate-fade-in"
        />
      )}

      <AskDrawer open={askOpen} onClose={() => setAskOpen(false)} row={selected} pushToast={pushToast} />
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} stats={stats} pushToast={pushToast} />
      <ToastStack toasts={toasts} />
    </div>
  )
}
