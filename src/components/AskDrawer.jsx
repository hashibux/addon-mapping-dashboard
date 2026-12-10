import { useEffect, useRef, useState } from "react"
import Icon from "./Icon"
import { Drawer, Spinner } from "./ui"

export default function AskDrawer({ open, onClose, row, pushToast }) {
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [typing, setTyping] = useState(false)
  const [messages, setMessages] = useState([
    { from: "them", text: "Hey — what do you need approved on this one?" },
  ])
  const bottomRef = useRef(null)

  useEffect(() => {
    if (open) {
      setMessages([{ from: "them", text: `Hey — what do you need approved on “${row?.theirs || "this item"}”?` }])
      setInput("")
    }
  }, [open, row])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, typing, open])

  const send = () => {
    const text = input.trim()
    if (!text || sending) return
    setSending(true)
    setMessages((m) => [...m, { from: "me", text }])
    setInput("")
    setTimeout(() => {
      setSending(false)
      setTyping(true)
      setTimeout(() => {
        setTyping(false)
        setMessages((m) => [...m, { from: "them", text: "Got it — I'll review the 611 affected customers and reply by EOD." }])
      }, 1400)
    }, 500)
  }

  return (
    <Drawer open={open} onClose={onClose}>
      <div className="flex items-center gap-2.5 border-b border-line p-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue to-indigo-600 text-[12px] font-semibold text-white">
          DG
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-ink">Dwayne Gorsuch</p>
          <p className="flex items-center gap-1 text-[11px] text-green">
            <span className="h-1.5 w-1.5 rounded-full bg-green" /> Online · approves price changes
          </p>
        </div>
        <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full bg-card text-ink-3 transition hover:text-ink active:scale-90" aria-label="Close chat">
          <Icon name="close" size={13} />
        </button>
      </div>

      {row && (
        <button
          onClick={() => pushToast("Context attached", row.theirs, { tone: "blue", icon: "file" })}
          className="mx-4 mt-3 flex items-center gap-2 rounded-xl bg-card p-2.5 text-left transition hover:bg-card-2 active:scale-[0.99]"
        >
          <Icon name="file" size={13} className="shrink-0 text-ink-3" />
          <span className="min-w-0">
            <span className="block truncate text-[11.5px] text-ink">{row.theirs} · {row.price} → {row.was}</span>
            <span className="block truncate font-mono text-[10px] text-ink-3">{row.theirsCode} · {row.customers.toLocaleString()} customers</span>
          </span>
        </button>
      )}

      <div className="slim flex-1 space-y-2.5 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"} animate-fade-up`}>
            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-[12px] leading-relaxed ${
              m.from === "me" ? "rounded-br-md bg-blue text-white" : "rounded-bl-md bg-card text-ink"
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start animate-fade-in">
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-card px-3 py-2.5">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-1.5 w-1.5 rounded-full bg-ink-3 animate-typing" style={{ animationDelay: `${d * 0.18}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-line p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send() } }}
            rows={1}
            placeholder="Ask about pricing, members…"
            className="max-h-24 min-h-[38px] flex-1 resize-none rounded-xl border border-line bg-card px-3 py-2.5 text-[12.5px] text-ink outline-none transition placeholder:text-ink-4 focus:border-blue/60"
          />
          <button
            onClick={send}
            disabled={!input.trim() || sending}
            className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-blue text-white transition hover:bg-blue-600 active:scale-95 disabled:opacity-40"
            aria-label="Send"
          >
            {sending ? <Spinner size={14} /> : <Icon name="send" size={14} />}
          </button>
        </div>
      </div>
    </Drawer>
  )
}
