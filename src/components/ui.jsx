export function Pill({ tone = "neutral", children, dot = false, className = "" }) {
  const tones = {
    neutral: "bg-[#26262a] text-ink-2",
    green: "bg-green text-[#04160b] font-medium",
    "green-outline": "bg-green-soft text-green border border-[#1e4d2e]",
    yellow: "bg-yellow text-[#1c1503] font-medium",
    "yellow-outline": "bg-yellow-soft text-yellow border border-[#4a3a0c]",
    orange: "bg-orange text-[#1e0d02] font-medium",
    blue: "bg-blue text-white font-medium",
    dark: "bg-[#26262a] text-ink-2",
    white: "bg-white text-black font-medium",
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[11px] leading-none whitespace-nowrap ${tones[tone]} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

export function StatusDot({ tone = "green" }) {
  const tones = {
    green: "bg-green",
    yellow: "bg-yellow",
    orange: "bg-orange",
    blue: "bg-blue",
    gray: "bg-[#3a3a40]",
  }
  return <span className={`inline-block h-2 w-2 rounded-full ${tones[tone]}`} />
}

export function Toggle({ on = false }) {
  return (
    <span
      className={`relative inline-flex h-[15px] w-[26px] items-center rounded-full transition ${
        on ? "bg-blue" : "bg-[#3a3a40]"
      }`}
    >
      <span
        className={`absolute h-[11px] w-[11px] rounded-full bg-white transition ${
          on ? "left-[13px]" : "left-[2px]"
        }`}
      />
    </span>
  )
}
