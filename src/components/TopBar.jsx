import Icon from "./Icon"

export default function TopBar() {
  return (
    <div className="flex items-center gap-3 px-3 pb-2 pt-1">
      <button className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1d1d20] text-ink-2">
        <Icon name="chevronLeft" size={15} />
      </button>

      <div className="min-w-0">
        <div className="truncate text-[10.5px] text-ink-3">
          Shops · Hatchell Heating &amp; Air · Newark
        </div>
        <div className="flex items-center gap-2">
          <h1 className="truncate text-[18px] font-semibold tracking-tight text-ink">
            Gorsuch Heating &amp; Air
          </h1>
          <span className="rounded-full border border-line-2 px-2 py-[2px] text-[10px] text-ink-2">
            Day 18 of 100
          </span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="flex h-8 w-[196px] items-center gap-2 rounded-full border border-line bg-panel px-3 text-ink-3">
          <Icon name="search" size={13} />
          <span className="text-[12px]">Search</span>
        </div>

        <div className="flex h-8 items-center gap-2 rounded-full border border-line bg-panel pl-1 pr-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e9e9ea] text-[10px] font-semibold text-black">
            NZ
          </div>
          <div className="leading-tight">
            <div className="text-[11.5px] font-medium text-ink">Nizam</div>
            <div className="text-[9.5px] text-ink-3">contact.nizam@gmail.com</div>
          </div>
          <Icon name="chevronDown" size={11} className="text-ink-3" />
        </div>

        <button className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-panel text-ink-2">
          <Icon name="bell" size={14} />
        </button>
      </div>
    </div>
  )
}
