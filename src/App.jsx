import { useEffect, useRef, useState } from "react"
import Sidebar from "./components/Sidebar"
import TopBar from "./components/TopBar"
import MainPanel from "./components/MainPanel"
import RightRail from "./components/RightRail"

const DESIGN_WIDTH = 1430
const DESIGN_HEIGHT = 725

function useFitScale(ref) {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const { width, height } = el.getBoundingClientRect()
      setScale(Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT, 1))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])

  return scale
}

export default function App() {
  const stageRef = useRef(null)
  const scale = useFitScale(stageRef)

  return (
    <div
      ref={stageRef}
      className="flex h-screen w-screen items-center justify-center overflow-hidden bg-[#a8a8a8]"
    >
      <div
        style={{
          width: DESIGN_WIDTH,
          height: DESIGN_HEIGHT,
          transform: `scale(${scale})`,
        }}
        className="flex shrink-0 overflow-hidden rounded-[24px] bg-app p-2.5 shadow-2xl shadow-black/40"
      >
        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col pl-3 pr-2.5">
          <TopBar />
          <div className="flex min-h-0 flex-1 gap-2.5 pb-1">
            <MainPanel />
            <RightRail />
          </div>
        </main>
      </div>
    </div>
  )
}
