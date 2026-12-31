/** @jsx jsx */
import * as React from "react"
import { jsx } from "theme-ui"
import raw from "./demo-data.json"
import { DMG, WINDOWS, own, papers, LINE } from "./look"

// A copy of the app's window that runs in the page. There is no model behind it: every answer, drawing, film and
// story reading in demo-data.json came from the app itself, recorded for these three sample pieces.

type Source = { title: string; url: string }
type Item = { label: string; text: string; verdict?: string; sources?: Source[] }
type Answer = { headline: string; items: Item[]; others?: string[] }
type Art = { style: string; file: string; alt: string }
type Panel = { quote: string; art: Art[] }
type Fact = { text: string; quote?: string }
type Story = { groups: { title: string; items: { name: string; line: string }[] }[]; events: Fact[]; questions: Fact[]; guesses: Fact[] }
type Sense = { kind: string; meaning: string; like: string[] }
type Piece = {
  id: string; title: string; kind: string; left: string; text: string; film: string; ask: string; word: string
  lenses: Record<string, Answer>; panels: Panel[]; story: Story; words: Record<string, Sense[]>
}
const SAMPLES = raw as unknown as Piece[]
const BLANK: Piece = { id: "own", title: "Untitled", kind: "story", left: "Just now", text: "", film: "", ask: "", word: "", lenses: {}, panels: [], story: { groups: [], events: [], questions: [], guesses: [] }, words: {} }

const LENSES = [
  { id: "pov", name: "Point of View", wait: "Looking from where someone else stands" },
  { id: "extend", name: "Extend", wait: "Thinking of ways on" },
  { id: "factcheck", name: "Fact Check", wait: "Checking the claims and finding sources" },
  { id: "question", name: "Question", wait: "Looking for one good question" },
  { id: "reader", name: "First Reader", wait: "Reading it for the first time" },
  { id: "ask", name: "Ask", wait: "Thinking about it" },
]
const LENS_TITLE: Record<string, string> = { pov: "Another point of view", extend: "Extend", factcheck: "Fact check", question: "One question", reader: "First reader", ask: "Ask" }

// One stop of the scrolling page. Each sets the whole window, so stops can be reached in any order.
export type Stop = "write" | "pov" | "extend" | "factcheck" | "question" | "reader" | "ask" | "word" | "keep" | "voice" | "draw" | "style" | "film" | "story" | "guess" | "page" | "focus" | "screenplay" | "scripts" | "agent" | "drawer" | "history" | "own"

const SCRIPTS: Piece = { ...BLANK, id: "scripts", title: "Every script", text: "نامت القرية، وبقي مصباح واحد مضاءً.\n\nगाँव सो गया, पर एक दीया जलता रहा।\n\n村は眠ったが、灯りが一つだけ残った。\n\nThe village slept, but one lamp stayed lit." }

// What a writer might say at the end of the first sample.
const VOICE = { text: "What if his uncle took the battery out himself, and never told her?", tags: "uncle · plot" }

const UI = `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Inter, sans-serif`
const SMALL = "@media (max-width: 1099px)" // the window is pinned above the text, and shows one side at a time
const ACCENT = "#3E4BD8"
const SOFT = "#5A5A61"
const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0)
const lastLine = (t: string) => {
  const all = t.trim().match(/[^.!?…\n]+(?:[.!?…]+["”’)]*|$)/g)?.map(s => s.trim()).filter(Boolean) || []
  return all[all.length - 1] || ""
}

type Card = { lens: string; title: string; waiting?: string; answer?: Answer; senses?: Sense[]; nothing?: boolean; asking?: boolean }
type Note = { by: string; quote: string; text: string; replacement?: string }
type Version = { label: string; text: string }

const plain = { font: `inherit`, border: 0, bg: `transparent`, color: `inherit`, cursor: `pointer`, p: 0, m: 0 }
const focusRing = { ":focus-visible": { outline: `2px solid ${ACCENT}`, outlineOffset: `2px` } }
const pill = { ...plain, ...focusRing, bg: `rgba(255,255,255,.92)`, borderRadius: `999px`, px: `11px`, minHeight: `32px`, fontSize: `13px`, whiteSpace: `nowrap`, boxShadow: `0 1px 4px rgba(20,20,30,.12)`, ":hover": { bg: `#fff` }, ":disabled": { opacity: 0.45, cursor: `default` } } as const
const small = { ...plain, ...focusRing, bg: `rgba(20,20,30,.08)`, borderRadius: `6px`, px: `11px`, minHeight: `30px`, fontSize: `13px`, ":hover": { bg: `rgba(20,20,30,.14)` } } as const
const head = { fontFamily: UI, fontSize: `13px`, fontWeight: 600, letterSpacing: 0, lineHeight: 1.4, m: 0, mt: `18px`, mb: `6px`, color: `#1E1E22` } as const

export type Control = { stage?: (s: Stop) => void }

const Simulator = ({ control }: { control: React.MutableRefObject<Control> }) => {
  const [pieces, setPieces] = React.useState<Piece[]>(SAMPLES)
  const [id, setId] = React.useState(SAMPLES[0].id)
  const [home, setHome] = React.useState(false)
  const [paper, setPaper] = React.useState(0)
  const [side, setSide] = React.useState<"strip" | "story">("strip")
  const [card, setCard] = React.useState<Card | null>(null)
  const [drawn, setDrawn] = React.useState<Record<string, number>>({}) // "piece:panel" -> which drawing is shown
  const [drawing, setDrawing] = React.useState("")
  const [film, setFilm] = React.useState(false)
  const [focus, setFocus] = React.useState(false)
  const [past, setPast] = React.useState(false)
  const [versions, setVersions] = React.useState<Record<string, Version[]>>({})
  const [notes, setNotes] = React.useState<Record<string, Note[]>>({})
  const [open, setOpen] = React.useState(-1)
  const [voice, setVoice] = React.useState<"" | "ready" | "talking" | "writing" | "heard" | "tagged">("") // the voice note shown at its stop
  const [show, setShow] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [said, setSaid] = React.useState<Record<string, "yes" | "no">>({})
  const [view, setView] = React.useState<"page" | "side">("page")
  const [engaged, setEngaged] = React.useState(false) // the visitor is using the window, so its parts may scroll
  const [dots, setDots] = React.useState<number[]>([])

  const reel = React.useRef<HTMLDivElement>(null)
  const area = React.useRef<HTMLTextAreaElement>(null)
  const mirror = React.useRef<HTMLDivElement>(null)
  const frame = React.useRef<HTMLDivElement>(null)
  const timers = React.useRef<number[]>([])
  const settle = React.useRef(0)
  const theirs = React.useRef(new Set<string>()) // pieces the visitor has typed in: never reset
  const half = React.useRef("") // the piece being typed by the demo
  const touched = React.useRef(false) // whether you have put the cursor somewhere yourself

  const piece = pieces.find(p => p.id === id) || pieces[0]
  const look = papers[paper]
  const mine = piece.id === "own"
  const pieceNotes = notes[piece.id] || []

  const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)) }
  const hush = () => {
    timers.current.forEach(t => window.clearTimeout(t)); timers.current = []; setDrawing(""); setStatus(""); setVoice("")
    const h = half.current; half.current = ""
    if (h && !theirs.current.has(h)) write(SAMPLES.find(p => p.id === h)!.text, h)
  }
  React.useEffect(() => () => { timers.current.forEach(t => window.clearTimeout(t)); window.clearTimeout(settle.current) }, [])

  const write = (text: string, pid = piece.id) => setPieces(all => all.map(p => (p.id === pid ? { ...p, text } : p)))
  const keepVersion = (label: string, text: string, pid = piece.id) =>
    setVersions(v => { const had = v[pid] || []; return had[0]?.text === text ? v : { ...v, [pid]: [{ label, text }, ...had].slice(0, 12) } })

  const typed = (text: string) => {
    theirs.current.add(piece.id); half.current = ""
    timers.current.forEach(t => window.clearTimeout(t)); timers.current = []; setStatus("")
    if (!(versions[piece.id] || []).length) keepVersion("When you opened it", piece.text)
    write(text)
    setShow("")
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => keepVersion(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }), text), 1500)
  }

  const goTo = (pid: string) => { hush(); setId(pid); setHome(false); setCard(null); setFilm(false); setPast(false); setOpen(-1); setShow(""); touched.current = false }

  // Keeps the marks under the text in step with the text itself.
  const line = React.useCallback(() => {
    const a = area.current, m = mirror.current
    if (!a || !m) return
    m.scrollTop = a.scrollTop
    setDots(Array.from(m.querySelectorAll("[data-note]")).map(e => (e as HTMLElement).offsetTop - a.scrollTop))
  }, [])
  React.useLayoutEffect(line, [line, piece.text, paper, notes, id, home, focus])
  React.useEffect(() => { window.addEventListener("resize", line); return () => window.removeEventListener("resize", line) }, [line])

  React.useEffect(() => {
    if (!show) return
    const a = area.current, m = mirror.current?.querySelector("[data-show]") as HTMLElement | null
    if (a && m) a.scrollTop = Math.max(0, m.offsetTop - a.clientHeight / 3)
  }, [show])

  const lens = (l: string, p = piece, text?: string) => {
    const info = LENSES.find(x => x.id === l)!
    hush(); setFilm(false); setPast(false); setOpen(-1); setFocus(false)
    if (p.id === "own") { setCard({ lens: l, title: LENS_TITLE[l], nothing: true }); return }
    if (l === "ask" && !text) { setCard({ lens: l, title: "Ask", asking: true }); return }
    setCard({ lens: l, title: LENS_TITLE[l], waiting: info.wait })
    later(1300, () => setCard({ lens: l, title: LENS_TITLE[l], answer: p.lenses[l] }))
  }

  const draw = (p = piece, next = false) => {
    hush(); setCard(null); setSide("strip"); setFocus(false)
    if (p.id === "own") { setCard({ lens: "draw", title: "Draw this scene", nothing: true }); return }
    const n = p.panels.length - 1, key = `${p.id}:${n}`
    setDrawing(key)
    later(1700, () => { setDrawing(""); setDrawn(d => ({ ...d, [key]: next && d[key] !== undefined ? (d[key] + 1) % p.panels[n].art.length : d[key] ?? 0 })) })
  }

  const lookUp = (p = piece) => {
    hush(); setOpen(-1); setPast(false)
    const at = touched.current && area.current ? area.current.selectionStart : -1
    let w = ""
    if (at >= 0) { const l = p.text.slice(0, at).match(/[A-Za-z’']*$/)?.[0] || "", r = p.text.slice(at).match(/^[A-Za-z’']*/)?.[0] || ""; w = (l + r).toLowerCase() }
    if (!p.words[w]) w = p.word
    setCard(p.words[w] ? { lens: "word", title: w, senses: p.words[w] } : { lens: "word", title: "Look up a word", nothing: true })
  }

  const fresh = () => { if (!pieces.some(x => x.id === "own")) setPieces(all => [BLANK, ...all]); goTo("own"); window.setTimeout(() => area.current?.focus({ preventScroll: true }), 60) }

  const accept = (n: Note, i: number) => {
    if (n.replacement && piece.text.includes(n.quote)) { keepVersion("Before the edit", piece.text); write(piece.text.replace(n.quote, n.replacement)) }
    drop(i)
  }
  const drop = (i: number) => { setNotes(all => ({ ...all, [piece.id]: (all[piece.id] || []).filter((_, k) => k !== i) })); setOpen(-1); setShow("") }

  const answerText = (a: Answer) => a.items.map(x => (card?.lens === "extend" && x.label ? `${x.label}: ${x.text}` : x.text)).join("\n\n")
  const keep = (a: Answer) => {
    const quote = piece.text.trim().split("\n\n").pop()!.split("\n").pop()!
    setNotes(n => ({ ...n, [piece.id]: [...(n[piece.id] || []), { by: card!.title, quote, text: answerText(a) }] }))
    setCard(null)
    setShow(quote) // bring its place into view, so you see where it went
  }
  const insert = (a: Answer) => {
    keepVersion("Before the insert", piece.text)
    write(`${piece.text.trimEnd()}\n\n${answerText(a)}`)
    setCard(null)
    later(60, () => { const t = area.current; if (t) t.scrollTop = t.scrollHeight })
  }

  const sideBox = React.useRef<HTMLDivElement>(null)
  const stage = (st: Stop) => {
    hush()
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const mineToo = pieces.filter(p => p.id === "own" && p.text)
    const text = (id: string) => pieces.find(p => p.id === id && theirs.current.has(id))?.text ?? SAMPLES.find(p => p.id === id)!.text
    const extra = st === "scripts" ? [SCRIPTS] : st === "own" && !mineToo.length ? [BLANK] : []
    setPieces([...extra, ...mineToo, ...SAMPLES.map(p => ({ ...p, text: text(p.id) }))])
    setHome(st === "drawer"); setCard(null); setFilm(false); setPast(false); setOpen(-1); setShow(""); setFocus(st === "focus")
    setPaper(0); setSaid({}); setNotes({}); setDrawn({}); setEngaged(false)
    const beside = st === "draw" || st === "style" || st === "story" || st === "guess"
    setView(beside ? "side" : "page"); setSide(st === "story" || st === "guess" ? "story" : "strip")
    const on = ({ factcheck: "bridge", agent: "bridge", screenplay: "wash", scripts: "scripts", own: "own" } as Record<string, string>)[st] || "ferry"
    setId(on); touched.current = false
    if (area.current) area.current.scrollTop = 0
    if (sideBox.current) sideBox.current.scrollTop = 0
    const p = SAMPLES.find(x => x.id === on), wait = (ms: number) => (calm ? 0 : ms)
    const answer = (l: string) => {
      setCard({ lens: l, title: LENS_TITLE[l], waiting: LENSES.find(x => x.id === l)!.wait })
      later(wait(900), () => setCard({ lens: l, title: LENS_TITLE[l], answer: p!.lenses[l] }))
    }
    const end = () => { if (area.current) area.current.scrollTop = area.current.scrollHeight }
    switch (st) {
      case "write": {
        const all = SAMPLES[0].text, from = all.lastIndexOf("\n\n") + 2
        later(30, end)
        if (calm || theirs.current.has("ferry")) return
        half.current = "ferry"; write(all.slice(0, from), "ferry")
        for (let n = from + 1; n <= all.length; n++) later(500 + (n - from) * 38, () => { write(all.slice(0, n), "ferry"); if (n % 12 === 0 || n === all.length) end(); if (n === all.length) { half.current = ""; setStatus("Saved") } })
        return
      }
      case "pov": case "extend": case "factcheck": case "question": case "reader": case "ask": return answer(st)
      case "word": later(wait(400), () => setCard({ lens: "word", title: p!.word, senses: p!.words[p!.word] })); return
      case "keep": {
        const a = p!.lenses.question, quote = p!.text.split("\n\n").pop()!
        setCard({ lens: "question", title: LENS_TITLE.question, answer: a })
        later(wait(1500), () => { setCard(null); setNotes({ [on]: [{ by: "One question", quote, text: a.items[0].text }] }); setShow(quote) })
        later(wait(2300), () => setOpen(0)); return
      }
      case "voice": {
        setVoice(calm ? "tagged" : "ready"); later(60, end)
        if (calm) return
        later(500, () => setVoice("talking")); later(3300, () => setVoice("writing")); later(4500, () => setVoice("heard")); later(6000, () => setVoice("tagged")); return
      }
      case "draw": setDrawing("ferry:1"); later(wait(1700), () => { setDrawing(""); setDrawn({ "ferry:1": 0 }) }); return
      case "style": {
        setDrawn({ "ferry:1": 0 }); later(60, () => reel.current?.querySelector("figure:last-of-type")?.scrollIntoView && slide(reel.current!, reel.current!.querySelector("figure:last-of-type") as HTMLElement))
        if (!calm) [1, 2, 0, 1, 2].forEach((k, n) => later(1500 + n * 1900, () => setDrawn({ "ferry:1": k })))
        else setDrawn({ "ferry:1": 2 })
        return
      }
      case "film": setFilm(true); return
      case "guess": later(60, () => { const g = sideBox.current?.querySelector("[data-guess]") as HTMLElement | null; if (g) slide(sideBox.current!, g) }); return
      case "page": if (calm) setPaper(1); else [1, 2, 3, 4, 0].forEach((k, n) => later(700 + n * 1500, () => setPaper(k))); return
      case "agent": {
        const has = text("bridge").includes("heritage in 2003")
        setStatus("Claude Code is reading")
        if (has) later(wait(900), () => { setStatus("Claude Code left a note"); setNotes({ bridge: [{ by: "Claude Code", quote: "heritage in 2003", text: "UNESCO inscribed it in 2013.", replacement: "heritage in 2013" }] }); setShow("heritage in 2003") })
        if (has) later(wait(1700), () => setOpen(0))
        return
      }
      case "history": {
        const now = text("ferry"), then = now.split("\n\n").slice(0, 3).join("\n\n")
        setVersions({ ferry: [{ label: "Just now", text: now }, { label: "Half an hour ago", text: then }] }); setPast(true)
        if (calm || theirs.current.has("ferry")) return
        half.current = "ferry"; later(1500, () => write(then, "ferry")); later(3600, () => { half.current = ""; write(now, "ferry") })
        return
      }
    }
  }
  React.useEffect(() => { control.current.stage = stage })

  // The strip moves along to the panel being drawn. Only the strip, never the page.
  React.useEffect(() => {
    const box = reel.current, el = drawing ? (box?.querySelector("[role=status]") as HTMLElement | null) : null
    if (box && el) slide(box, el)
  }, [drawing])

  // A card goes away by itself, as in the app, unless you are pointing at it or it is waiting for you.
  const over = React.useRef(false)
  React.useEffect(() => {
    if (!card?.answer && !card?.senses) return
    const t = window.setInterval(() => { if (!over.current) setCard(null) }, 25000)
    return () => window.clearInterval(t)
  }, [card])

  const esc = (e: React.KeyboardEvent) => {
    if (e.key !== "Escape") return
    if (film) setFilm(false); else if (past) setPast(false); else if (open >= 0) setOpen(-1); else if (card) setCard(null); else if (focus) setFocus(false)
  }

  // The text again, invisible, with the noted words underlined.
  const under = () => {
    const t = piece.text, spots: { at: number; n: number; note: number; show: boolean }[] = []
    pieceNotes.forEach((x, i) => { const at = t.lastIndexOf(x.quote); if (at >= 0 && !spots.some(s => at < s.at + s.n && s.at < at + x.quote.length)) spots.push({ at, n: x.quote.length, note: i, show: x.quote === show }) })
    if (show && !spots.some(s => s.show)) { const at = t.indexOf(show); if (at >= 0 && !spots.some(s => at < s.at + s.n && s.at < at + show.length)) spots.push({ at, n: show.length, note: -1, show: true }) }
    spots.sort((a, b) => a.at - b.at)
    const out: React.ReactNode[] = []; let from = 0
    spots.forEach(s => {
      out.push(t.slice(from, s.at))
      out.push(<span key={s.at} data-note={s.note >= 0 ? s.note : undefined} data-show={s.show || undefined} style={{ background: s.show ? "rgba(255,196,0,.32)" : "transparent", boxShadow: s.note >= 0 ? "0 2px 0 #1F7A5C" : "none" }}>{t.slice(s.at, s.at + s.n)}</span>)
      from = s.at + s.n
    })
    out.push(t.slice(from) + "\n")
    return out
  }
  // Which note each dot belongs to follows the order of the marks in the text.
  const order = pieceNotes.map((x, i) => ({ i, at: piece.text.lastIndexOf(x.quote) })).filter((x, k, all) => x.at >= 0 && all.findIndex(y => y.at === x.at) === k).sort((a, b) => a.at - b.at).map(x => x.i)

  // Under its line, or above it when the line is low on the page.
  const noteAt = () => {
    const y = dots[order.indexOf(open)] ?? 40, h = area.current?.clientHeight || 400
    return y + 230 < h ? { top: Math.max(8, y + 32) } : y > 200 ? { bottom: h - y + 6 } : { bottom: 8 }
  }

  const typeface = { fontFamily: look.font, fontSize: look.size, lineHeight: `${LINE}px`, padding: look.pad } as const
  const lastPanel = piece.panels.length - 1
  const chosen = drawn[`${piece.id}:${lastPanel}`]
  const styles = piece.panels[lastPanel]?.art || []

  const badge = (v?: string) => (v === "holds" ? { c: "#1D7F3E", t: "Holds" } : v === "wrong" ? { c: "#C42B2B", t: "Wrong" } : { c: "#9A5B00", t: "Unclear" })

  const nothing = (
    <div>
      <p sx={{ m: 0, mb: 3 }}>
        {card?.lens === "word" ? `Put the cursor in a word first. This demo knows only the words of its three samples; the app has 128,000, offline.` : `These words are yours, and this demo has no AI behind it, so it can’t read them. The app can, with your own Claude or Codex account.`}
      </p>
      <a href={DMG} sx={{ ...small, display: `inline-flex`, alignItems: `center`, bg: ACCENT, color: `#fff`, textDecoration: `none`, ":hover": { bg: `#2F3AB8`, color: `#fff` } }}>Download for Mac</a>
      <a href={WINDOWS} sx={{ ...small, display: `inline-flex`, alignItems: `center`, ml: 2, bg: ACCENT, color: `#fff`, textDecoration: `none`, ":hover": { bg: `#2F3AB8`, color: `#fff` } }}>Download for Windows</a>
      {card?.lens !== "word" ? <button type="button" onClick={() => goTo(SAMPLES[0].id)} sx={{ ...small, ml: 2 }}>Back to a sample</button> : null}
    </div>
  )

  return (
    <div onKeyDown={esc}>
      <div ref={frame} role="region" aria-label="And Then, a working copy of the app" data-view={view} onPointerDown={() => setEngaged(true)} onFocus={() => setEngaged(true)} onMouseLeave={() => setEngaged(false)} sx={{ "--ph": `clamp(300px, calc(100svh - 220px), 560px)`, [SMALL]: { "--ph": `calc(54svh - 74px)`, borderRadius: `10px`, ".wide": { display: `none` }, "&[data-view=side] .pg, &[data-view=page] .sd": { display: `none` } }, position: `relative`, fontFamily: UI, fontSize: `14px`, lineHeight: 1.45, color: `#1E1E22`, bg: `#E6E6EA`, borderRadius: `14px`, boxShadow: `0 0 0 1px rgba(20,20,30,.12), 0 18px 50px rgba(20,20,30,.18)`, overflow: `hidden`, "p, li, button, select, figcaption": { letterSpacing: 0, textTransform: `none` } }}>
        {/* Toolbar */}
        <div sx={{ display: `flex`, alignItems: `center`, gap: 2, px: 3, minHeight: `56px`, py: 2, [SMALL]: { button: { minHeight: `28px` }, minHeight: `44px`, py: 1 } }}>
          <span aria-hidden="true" sx={{ display: `inline-flex`, gap: `8px`, mr: 2, flex: `0 0 auto` }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map(c => <i key={c} sx={{ width: `12px`, height: `12px`, borderRadius: `50%`, bg: c }} />)}
          </span>
          {home ? <b sx={{ fontSize: `14px` }}>All Writing</b> : (
            <div sx={{ display: `contents` }}>
              <button type="button" aria-label="All Writing" title="All Writing" onClick={() => { hush(); setCard(null); setFilm(false); setPast(false); setFocus(false); setHome(true) }} sx={{ ...pill, width: `32px`, flex: `0 0 auto`, px: 0, fontSize: `20px`, lineHeight: 1 }}>‹</button>
              <span sx={{ minWidth: 0, flex: `1 1 0`, "b, span": { overflow: `hidden`, textOverflow: `ellipsis`, whiteSpace: `nowrap` } }}>
                <b sx={{ display: `block`, fontSize: `13px`, lineHeight: 1.3 }}>{piece.title}</b>
                <span aria-live={engaged ? "polite" : "off"} sx={{ display: `block`, fontSize: `12px`, lineHeight: 1.3, color: SOFT }}>{status ? <span><i aria-hidden="true" sx={{ display: `inline-block`, width: `7px`, height: `7px`, borderRadius: `50%`, bg: `#1F7A5C`, mr: `5px` }} />{status}</span> : `${words(piece.text)} words`}</span>
              </span>
              {focus ? <button type="button" onClick={() => setFocus(false)} sx={pill}>Leave Focus</button> : (
                <span className="wide" sx={{ display: `flex`, gap: `6px`, flex: `0 0 auto` }}>
                  <select aria-label="Page to write on" value={paper} onChange={e => setPaper(Number(e.target.value))} sx={{ ...pill, appearance: `auto` }}>
                    {papers.map((q, n) => <option key={q.id} value={n}>{q.name}</option>)}
                  </select>
                  <button type="button" onClick={() => draw()} disabled={!!drawing} sx={pill}>Draw</button>
                  <button type="button" onClick={() => { hush(); setCard(null); setPast(false); setFilm(true) }} disabled={mine} sx={pill}>Reel</button>
                  <button type="button" onClick={() => lookUp()} sx={pill}>Look Up</button>
                  <button type="button" onClick={() => { if (past) { setPast(false); return } hush(); setCard(null); if (!(versions[piece.id] || []).length) keepVersion("When you opened it", piece.text); setPast(true) }} aria-expanded={past} sx={pill}>History</button>
                  <button type="button" onClick={() => { hush(); setCard(null); setPast(false); setFocus(true) }} sx={pill}>Focus</button>
                </span>
              )}
            </div>
          )}
          {home ? <button type="button" onClick={fresh} sx={{ ...pill, ml: `auto` }}>New</button> : null}
        </div>

        {home ? (
          <div sx={{ px: [3, 5], pt: 2, pb: 3, height: `calc(var(--ph) + 58px)`, boxSizing: `border-box`, overflowY: engaged ? `auto` : `hidden`, [SMALL]: { height: `calc(var(--ph) + 14px)` }, display: `grid`, gap: 3, alignContent: `start` }}>
            {pieces.map(p => {
              const n = p.panels.length - 1, k = drawn[`${p.id}:${n}`], art = k !== undefined ? p.panels[n].art[k] : n > 0 ? p.panels[0].art[0] : undefined
              return (
                <button key={p.id} type="button" onClick={() => goTo(p.id)} sx={{ ...plain, ...focusRing, textAlign: `left`, bg: `#fff`, borderRadius: `3px`, boxShadow: `0 2px 10px rgba(20,20,30,.10)`, p: [3, 4], display: `flex`, gap: 3, alignItems: `center`, justifyContent: `space-between`, transition: `box-shadow .15s`, ":hover": { boxShadow: `0 4px 18px rgba(20,20,30,.18)` } }}>
                  <span sx={{ minWidth: 0 }}>
                    <span sx={{ display: `block`, fontFamily: own, fontSize: [`20px`, `26px`], lineHeight: 1.3, color: `#141414` }}>
                      {lastLine(p.text) || "Nothing written yet."}<i aria-hidden="true" sx={{ display: `inline-block`, width: `2px`, height: `1em`, bg: `#8B5A00`, ml: `3px`, verticalAlign: `-0.12em`, "@media (prefers-reduced-motion: no-preference)": { animation: `atBlink 1.1s steps(1) infinite` } }} />
                    </span>
                    <span sx={{ display: `block`, mt: 2, fontSize: `13px`, color: SOFT }}><b sx={{ color: `#1E1E22` }}>{p.title}</b>&ensp;{words(p.text)} words. {p.left}</span>
                  </span>
                  {art ? <img src={art.file} alt="" width={480} height={640} sx={{ width: `62px`, height: `auto`, flex: `0 0 auto`, borderRadius: `3px` }} /> : null}
                </button>
              )
            })}
            <p sx={{ m: 0, mt: 1, fontSize: `13px`, color: SOFT }}>Unfinished pieces are listed by the last thing you wrote. Pick one up where it stopped.</p>
          </div>
        ) : (
          <div sx={{ display: `grid`, gridTemplateColumns: focus ? `minmax(0, 1fr)` : `minmax(0, 1fr) 232px`, gap: 3, px: 3, pb: 3, [SMALL]: { gridTemplateColumns: `minmax(0, 1fr)`, px: 2, pb: `14px` } }}>
            {/* Page */}
            <div className="pg" sx={{ minWidth: 0, maxWidth: focus ? `720px` : `none`, width: `100%`, mx: `auto` }}>
              <div sx={{ position: `relative` }}>
                <div style={{ position: "relative", borderRadius: look.radius, backgroundColor: look.page, boxShadow: look.shadow || "0 4px 16px rgba(20,20,30,.14)", overflow: "hidden" }}>
                  <div ref={mirror} aria-hidden="true" data-room={!!voice || undefined} style={{ ...typeface, backgroundImage: look.image || "none", backgroundAttachment: "local" }} sx={{ position: `absolute`, inset: 0, boxSizing: `border-box`, overflow: `hidden`, whiteSpace: `pre-wrap`, overflowWrap: `break-word`, unicodeBidi: `plaintext`, textAlign: `start`, color: `transparent`, ...ROOM }}>{under()}</div>
                  <textarea
                    ref={area}
                    data-room={!!voice || undefined}
                    aria-label={`The draft of ${piece.title}`}
                    value={piece.text}
                    placeholder="And then?"
                    onChange={e => typed(e.target.value)}
                    onFocus={() => { touched.current = true }}
                    onScroll={line}
                    spellCheck={false}
                    style={{ ...typeface, color: look.ink, caretColor: look.caret }}
                    sx={{ position: `relative`, display: `block`, boxSizing: `border-box`, width: `100%`, height: `var(--ph)`, overflowY: engaged ? `auto` : `hidden`, resize: `none`, border: 0, m: 0, unicodeBidi: `plaintext`, textAlign: `start`, bg: `transparent`, appearance: `none`, scrollbarWidth: `none`, "::-webkit-scrollbar": { display: `none` }, "::placeholder": { color: `inherit`, opacity: 0.65 }, ...ROOM, ":focus": { outline: `none` }, ":focus-visible": { boxShadow: `inset 0 0 0 2px ${ACCENT}` } }}
                  />
                </div>
                {dots.map((top, k) => top > -10 && top < (area.current?.clientHeight || 500) - 12 && order[k] !== undefined ? (
                  <button key={k} type="button" aria-label={`Note from ${pieceNotes[order[k]].by}`} aria-expanded={open === order[k]} onClick={() => { setCard(null); setOpen(open === order[k] ? -1 : order[k]) }}
                    style={{ top: Math.max(4, top) }} sx={{ ...plain, ...focusRing, position: `absolute`, left: `3px`, width: `24px`, height: `24px`, borderRadius: `50%`, bg: `#1F7A5C`, color: `#fff`, fontSize: `12px`, lineHeight: `24px`, textAlign: `center`, boxShadow: `0 0 0 2px #fff` }}>✎</button>
                ) : null)}

                {/* A note in the margin */}
                {open >= 0 && pieceNotes[open] ? (
                  <div role="dialog" aria-label={`Note from ${pieceNotes[open].by}`} style={noteAt()} sx={{ ...cardLook, position: `absolute`, left: [`8px`, `30px`], width: `min(330px, calc(100% - 16px))`, maxHeight: `230px`, overflowY: `auto` }}>
                    <b>{pieceNotes[open].by}</b>
                    <p sx={{ m: 0, mt: 1, whiteSpace: `pre-line` }}>{pieceNotes[open].text}</p>
                    {pieceNotes[open].replacement ? (
                      <p sx={{ m: 0, mt: 2, fontFamily: own, fontSize: `17px`, lineHeight: 1.5 }}>
                        <s sx={{ display: `block`, color: SOFT }}>{pieceNotes[open].quote}</s>{pieceNotes[open].replacement}
                      </p>
                    ) : null}
                    <div sx={{ display: `flex`, gap: 2, justifyContent: `flex-end`, mt: 3 }}>
                      <button type="button" onClick={() => drop(open)} sx={small}>{pieceNotes[open].replacement ? `Dismiss` : `Remove`}</button>
                      {pieceNotes[open].replacement ? <button type="button" onClick={() => accept(pieceNotes[open], open)} sx={{ ...small, bg: ACCENT, color: `#fff`, ":hover": { bg: `#2F3AB8` } }}>Accept</button> : null}
                    </div>
                  </div>
                ) : null}

                {/* A voice note: being said, then stuck beside its line */}
                {voice === "talking" ? (
                  <div sx={{ ...cardLook, position: `absolute`, left: `50%`, bottom: [`10px`, `16px`], transform: `translateX(-50%)`, borderRadius: `999px`, py: `10px`, px: `18px`, display: `flex`, alignItems: `center`, gap: `12px`, whiteSpace: `nowrap` }}>
                    <i aria-hidden="true" sx={{ width: `10px`, height: `10px`, borderRadius: `50%`, bg: `#C42B2B` }} />
                    <span aria-hidden="true" sx={{ display: `flex`, alignItems: `center`, gap: `2px`, height: `22px` }}>
                      {[7, 12, 18, 10, 15, 21, 13, 8, 16, 20, 11, 6, 14, 19, 9, 12].map((h, n) => <i key={n} style={{ height: h, animationDelay: `${(n * 137) % 600}ms` }} sx={{ width: `3px`, borderRadius: `2px`, bg: SOFT, "@media (prefers-reduced-motion: no-preference)": { animation: `atTalk .6s ease-in-out infinite alternate` } }} />)}
                    </span>
                    <span>Listening</span>
                  </div>
                ) : voice && voice !== "ready" ? (
                  <div role="note" aria-label="Voice note" sx={{ position: `absolute`, right: [`8px`, `14px`], bottom: [`10px`, `22px`], width: [`158px`, `176px`], boxSizing: `border-box`, p: `9px 11px 10px`, bg: voice === "tagged" ? `#BFE0FA` : `#FFE680`, color: `#2B2616`, borderRadius: `3px`, transform: `rotate(1.2deg)`, boxShadow: `0 4px 12px rgba(20,20,30,.22)`, transition: `background-color .5s`, zIndex: 3 }}>
                    <span aria-hidden="true" sx={{ display: `flex`, alignItems: `center`, gap: `8px`, fontSize: `12px` }}>
                      <i sx={{ width: `22px`, height: `22px`, borderRadius: `50%`, bg: `#2B2616`, display: `grid`, placeItems: `center` }}><i sx={{ borderLeft: `8px solid currentColor`, borderTop: `5px solid transparent`, borderBottom: `5px solid transparent`, ml: `2px`, color: `#FFF6D0` }} /></i>
                      <i sx={{ flex: 1, height: `3px`, borderRadius: `2px`, bg: `rgba(43,38,22,.22)` }} />0:05
                    </span>
                    <span sx={{ display: `block`, mt: `6px`, fontFamily: `"Bradley Hand", "Segoe Print", "Comic Sans MS", cursive`, fontSize: `15px`, lineHeight: 1.3 }}>{voice === "writing" ? <i>Writing it down…</i> : VOICE.text}</span>
                    {voice === "tagged" ? <b sx={{ display: `block`, mt: `4px`, fontSize: `12px`, fontWeight: 600 }}>{VOICE.tags}</b> : null}
                  </div>
                ) : null}

                {/* The card a lens brings */}
                {card ? (
                  <div role="dialog" aria-label={card.title} aria-live={engaged ? "polite" : "off"} onMouseEnter={() => { over.current = true }} onMouseLeave={() => { over.current = false }}
                    sx={{ ...cardLook, position: `absolute`, left: `50%`, bottom: [`10px`, `16px`], transform: `translateX(-50%)`, width: `min(480px, calc(100% - 20px))`, maxHeight: `calc(100% - 28px)`, overflowY: `auto` }}>
                    <button type="button" aria-label="Close" onClick={() => setCard(null)} sx={{ ...plain, ...focusRing, position: `absolute`, right: `8px`, top: `8px`, width: `30px`, height: `30px`, fontSize: `17px`, color: SOFT, borderRadius: `50%` }}>×</button>
                    <span sx={{ display: `block`, fontSize: `12px`, color: SOFT, pr: 4 }}>{card.senses ? `Dictionary` : card.title}</span>
                    {card.waiting ? <p sx={{ m: 0, mt: 1, color: SOFT }}>{card.waiting}…</p> : null}
                    {card.nothing ? <div sx={{ mt: 1 }}>{nothing}</div> : null}
                    {card.asking ? (
                      <div>
                        <p sx={{ m: 0, mt: 1, mb: 2 }}>In the app you can ask anything about the passage, of your own model or of an agent that is connected. This question was recorded:</p>
                        <button type="button" onClick={() => lens("ask", piece, piece.ask)} sx={{ ...small, py: 2, textAlign: `left` }}>{piece.ask}</button>
                      </div>
                    ) : null}
                    {card.senses ? (
                      <div>
                        <b sx={{ display: `block`, fontSize: `17px`, mb: 1 }}>{card.title}</b>
                        {card.senses.map((s, k) => <p key={k} sx={{ m: 0, mb: 2 }}><i sx={{ color: SOFT }}>{s.kind}</i> {s.meaning}{s.like.length ? <span sx={{ display: `block`, color: SOFT }}>Like: {s.like.join(", ")}</span> : null}</p>)}
                        <p sx={{ m: 0, fontSize: `12px`, color: SOFT }}>Put the cursor in another word and look again.</p>
                      </div>
                    ) : null}
                    {card.answer ? (
                      <div>
                        <b sx={{ display: `block`, fontSize: `15px`, mb: 1, pr: 3 }}>{card.answer.headline}</b>
                        {card.answer.items.map((x, k) => (
                          <div key={k} sx={{ mb: 2 }}>
                            {x.verdict ? (
                              <p sx={{ m: 0, fontWeight: 600 }}><span sx={{ color: badge(x.verdict).c }}>{badge(x.verdict).t}</span>&ensp;{x.label}</p>
                            ) : x.label && card.lens !== "pov" ? <p sx={{ m: 0, fontWeight: 600 }}>{x.label}</p> : null}
                            <p sx={{ m: 0, whiteSpace: `pre-line` }}>{x.text}</p>
                            {x.sources?.map(s => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" sx={{ display: `block`, fontSize: `13px`, color: ACCENT, overflow: `hidden`, textOverflow: `ellipsis`, whiteSpace: `nowrap` }}>{s.title}</a>)}
                          </div>
                        ))}
                        <div sx={{ display: `flex`, flexWrap: `wrap`, gap: 2, mt: 2 }}>
                          <button type="button" onClick={() => keep(card.answer!)} sx={small}>Keep in Margin</button>
                          <button type="button" onClick={() => insert(card.answer!)} sx={small}>Insert Below</button>
                        </div>
                        <p sx={{ m: 0, mt: 2, fontSize: `12px`, color: SOFT }}>Claude’s real answer, recorded for this sample. The app reads what you write.</p>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* History */}
                {past ? (
                  <div role="dialog" aria-label="History" sx={{ ...cardLook, position: `absolute`, right: `10px`, top: `10px`, width: `min(280px, calc(100% - 20px))`, maxHeight: `80%`, overflowY: `auto` }}>
                    <b>History</b>
                    <p sx={{ m: 0, mb: 2, fontSize: `13px`, color: SOFT }}>Type, stop for a moment, and a version appears here. Going back never loses the newest one.</p>
                    {(versions[piece.id] || []).map((v, k) => (
                      <button key={k} type="button" onClick={() => { keepVersion("Before going back", piece.text); write(v.text) }} sx={{ ...small, display: `flex`, justifyContent: `space-between`, width: `100%`, alignItems: `center`, mb: 1, bg: v.text === piece.text ? `rgba(62,75,216,.14)` : `rgba(20,20,30,.06)` }}>
                        <span>{v.label}</span><span sx={{ color: SOFT }}>{words(v.text)} words</span>
                      </button>
                    ))}
                    <div sx={{ textAlign: `right`, mt: 2 }}><button type="button" onClick={() => setPast(false)} sx={small}>Done</button></div>
                  </div>
                ) : null}
              </div>

              {/* Lens bar */}
              {focus ? null : (
                <div className="wide" role="group" aria-label="Lenses" sx={{ mt: `10px`, mx: `auto`, width: `fit-content`, maxWidth: `100%`, display: `flex`, overflowX: `auto`, bg: `rgba(255,255,255,.92)`, borderRadius: `999px`, px: 2, boxShadow: `0 2px 10px rgba(20,20,30,.12)` }}>
                  {LENSES.map(l => (
                    <button key={l.id} type="button" onClick={() => { lens(l.id) }} sx={{ ...plain, ...focusRing, px: `10px`, minHeight: `40px`, fontSize: `13px`, fontWeight: 500, whiteSpace: `nowrap`, borderRadius: `999px`, ":hover": { color: ACCENT } }}>
                      {l.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Beside the page */}
            {focus ? null : (
              <div className="sd" sx={{ minWidth: 0 }}>
                <div className="wide" role="group" aria-label="Beside the page" sx={{ display: `flex`, justifyContent: `center`, mb: 2 }}>
                  {(["strip", "story"] as const).map(s => (
                    <button key={s} type="button" aria-pressed={side === s} onClick={() => { setSide(s) }} sx={{ ...plain, ...focusRing, px: `16px`, minHeight: `30px`, fontSize: `13px`, fontWeight: 500, borderRadius: `7px`, bg: side === s ? ACCENT : `rgba(20,20,30,.08)`, color: side === s ? `#fff` : `inherit`, mx: `1px` }}>{s === "strip" ? "Strip" : "Story"}</button>
                  ))}
                </div>
                {side === "strip" ? (
                  <div ref={reel} role="region" aria-label="Comic strip" tabIndex={0} sx={{ ...focusRing, display: `flex`, flexDirection: `column`, gap: 3, overflow: engaged ? `auto` : `hidden`, height: `calc(var(--ph) + 12px)`, scrollbarWidth: `none`, scrollBehavior: `smooth`, [SMALL]: { flexDirection: `row`, height: `var(--ph)`, justifyContent: `flex-start` } }}>
                    {piece.panels.map((p, n) => {
                      const key = `${piece.id}:${n}`, last = n === lastPanel, k = last ? drawn[key] : drawn[key] ?? 0, busy = drawing === key
                      if (k === undefined && !busy) return null
                      const art = p.art[k ?? 0]
                      return (
                        <figure key={key} sx={{ m: 0, flex: `0 0 auto`, [SMALL]: { width: `calc((var(--ph) - 56px) * .75)` } }}>
                          {busy ? (
                            <div role="status" sx={{ aspectRatio: `3 / 4`, border: `1px solid #9A9AA1`, borderRadius: `4px`, display: `grid`, placeItems: `center`, color: SOFT, position: `relative`, overflow: `hidden` }}>
                              <svg viewBox="0 0 90 120" aria-hidden="true" sx={{ position: `absolute`, inset: 0, width: `100%`, height: `100%`, path: { fill: `none`, stroke: `#55555C`, strokeWidth: 0.6, strokeDasharray: 300, "@media (prefers-reduced-motion: no-preference)": { animation: `atDraw 1.6s ease-in-out both` } } }}>
                                <path d="M-2 47 C20 44 60 49 92 45" /><path d="M12 84 C28 100 66 102 84 80 C60 88 34 90 12 84" /><path d="M58 45 L58 34 L70 27 L82 34 L82 45" />
                              </svg>
                              <span sx={{ position: `relative`, bg: `#E6E6EA`, px: 2 }}>Drawing…</span>
                            </div>
                          ) : (
                            <img key={art.file} src={art.file} alt={art.alt} width={480} height={640} sx={{ display: `block`, width: `100%`, height: `auto`, borderRadius: `4px`, "@media (prefers-reduced-motion: no-preference)": { animation: `atDevelop 1.3s ease-out both` } }} />
                          )}
                          <figcaption sx={{ ...captionLook, fontFamily: look.font }}>{p.quote}</figcaption>
                  {last && !busy && styles.length > 1 && chosen !== undefined ? (
                    <select aria-label="Drawing style" value={chosen} onChange={e => { const n = Number(e.target.value), key = `${piece.id}:${lastPanel}`; hush(); setSide("strip"); setDrawing(key); later(1300, () => { setDrawing(""); setDrawn(d => ({ ...d, [key]: n })) }) }} className="wide" sx={{ ...pill, appearance: `auto`, mt: 2 }}>
                      {styles.map((s, n) => <option key={s.style} value={n}>{s.style}</option>)}
                    </select>
                  ) : null}
                        </figure>
                      )
                    })}
                    <div sx={{ boxSizing: `border-box`, flex: `0 0 auto`, width: `100%`, [SMALL]: { width: `calc((var(--ph) - 56px) * .75)`, alignSelf: `flex-start` }, aspectRatio: `3 / 4`, border: `1px solid #8E8E95`, borderRadius: `4px`, display: `grid`, placeItems: `center`, fontSize: `20px`, color: `#48484D` }} style={{ fontFamily: look.font }}>And then?</div>
                  </div>
                ) : (
                  <div ref={sideBox} role="region" aria-label="Story" tabIndex={0} sx={{ ...focusRing, overflowY: engaged ? `auto` : `hidden`, height: `calc(var(--ph) + 12px)`, scrollBehavior: `smooth`, [SMALL]: { height: `var(--ph)`, px: 2 }, fontSize: `13px`, scrollbarWidth: `thin`, pr: 1 }}>
                    {mine ? <p sx={{ m: 0, color: SOFT }}>As you write, the app notes who is in it, where, and what is still unanswered. This demo can only show that for the samples.</p> : null}
                    {piece.story.groups.map(g => (
                      <div key={g.title}>
                        <h4 sx={head}>{g.title}</h4>
                        {g.items.map(x => <p key={x.name} sx={{ m: 0, mb: 2 }}><b sx={{ display: `block`, fontWeight: 600 }}>{x.name}</b><span sx={{ color: SOFT }}>{x.line}</span></p>)}
                      </div>
                    ))}
                    {piece.story.events.length ? <h4 sx={head}>What the page says</h4> : null}
                    {piece.story.events.map(f => <StoryLine key={f.text} f={f} show={show} setShow={setShow} />)}
                    {piece.story.guesses.length ? <h4 data-guess sx={head}>Only suggested</h4> : null}
                    {piece.story.guesses.map(f => {
                      const k = `${piece.id}:${f.text}`
                      if (said[k] === "no") return null
                      return (
                        <div key={f.text} sx={{ mb: 3 }}>
                          <span sx={{ color: said[k] ? `inherit` : SOFT }}>{said[k] ? "" : "Perhaps: "}{f.text}</span>
                          {said[k] ? <span sx={{ display: `block`, color: `#1D7F3E` }}>You confirmed this</span> : (
                            <span sx={{ display: `flex`, gap: `6px`, mt: 1 }}>
                              <button type="button" onClick={() => setSaid(s => ({ ...s, [k]: "yes" }))} sx={small}>Confirm</button>
                              <button type="button" onClick={() => setSaid(s => ({ ...s, [k]: "no" }))} sx={small}>Dismiss</button>
                            </span>
                          )}
                        </div>
                      )
                    })}
                    {piece.story.questions.length ? <h4 sx={head}>Open questions</h4> : null}
                    {piece.story.questions.map(f => <StoryLine key={f.text} f={f} show={show} setShow={setShow} />)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Film */}
        {film && piece.film ? (
          <div role="dialog" aria-label={`${piece.title}, as a reel`} sx={{ position: `absolute`, inset: 0, bg: `rgba(18,18,26,.92)`, zIndex: 5 }}>
            <video key={piece.film} src={piece.film} autoPlay muted playsInline controls={engaged} width={608} height={1080} sx={{ position: `absolute`, top: `50%`, left: `50%`, transform: `translate(-50%, -50%)`, width: `auto`, height: `calc(100% - 32px)`, borderRadius: `8px`, bg: `#000` }} />
            <button type="button" onClick={() => setFilm(false)} sx={{ ...pill, position: `absolute`, right: `14px`, top: `14px` }}>Close</button>
          </div>
        ) : null}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `@keyframes atBlink{50%{opacity:0}}@keyframes atTalk{from{transform:scaleY(.3)}to{transform:scaleY(1)}}@keyframes atDraw{from{stroke-dashoffset:300}to{stroke-dashoffset:0}}@keyframes atDevelop{from{opacity:0;filter:blur(6px) saturate(.2)}to{opacity:1;filter:none}}` }} />
    </div>
  )
}

// Scrolls a box to something inside it, and never the page around it.
const slide = (box: HTMLElement, el: HTMLElement) => { const a = box.getBoundingClientRect(), b = el.getBoundingClientRect(); box.scrollBy({ left: b.left - a.left, top: b.top - a.top }) }

// The free margin a voice note is stuck in; under the text where the page is too narrow for one.
const ROOM = { "&[data-room]": { paddingRight: `204px !important`, [SMALL]: { paddingRight: `24px !important`, paddingBottom: `156px !important` } } } as const
const cardLook = { bg: `#FCFCFE`, borderRadius: `18px`, boxShadow: `0 0 0 1px rgba(20,20,30,.08), 0 10px 34px rgba(20,20,30,.22)`, p: `16px`, zIndex: 3, boxSizing: `border-box` } as const
const captionLook = { mt: 2, fontSize: `15px`, lineHeight: 1.4, letterSpacing: 0, textTransform: `none`, textAlign: `left`, color: `#1E1E22` } as const

const StoryLine = ({ f, show, setShow }: { f: Fact; show: string; setShow: (s: string) => void }) => (
  <p sx={{ m: 0, mb: 2 }}>
    {f.text}
    {f.quote ? <button type="button" aria-pressed={show === f.quote} onClick={() => setShow(show === f.quote ? "" : f.quote!)} sx={{ ...plain, ...focusRing, display: `block`, textAlign: `left`, color: ACCENT, fontSize: `13px`, py: `3px` }}>Show in draft</button> : null}
  </p>
)

export default Simulator
