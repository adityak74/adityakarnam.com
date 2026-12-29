/** @jsx jsx */
import * as React from "react"
import { jsx } from "theme-ui"
import raw from "./demo-data.json"
import { DMG, own, papers, LINE } from "./look"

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

export type Act = "pov" | "extend" | "factcheck" | "question" | "reader" | "ask" | "draw" | "style" | "film" | "story" | "agent" | "word" | "history" | "focus" | "drawer" | "own" | "page"

const TRY: { act: Act; label: string }[] = [
  { act: "pov", label: "See it through someone else’s eyes" },
  { act: "draw", label: "Draw this scene" },
  { act: "factcheck", label: "Check the facts" },
  { act: "agent", label: "Let an agent suggest an edit" },
  { act: "story", label: "See what the story holds" },
  { act: "film", label: "Play it as a reel" },
  { act: "page", label: "Change the page" },
  { act: "own", label: "Write something of your own" },
]

const UI = `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Inter, sans-serif`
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
const pill = { ...plain, ...focusRing, bg: `rgba(255,255,255,.92)`, borderRadius: `999px`, px: `13px`, minHeight: `34px`, fontSize: `13px`, whiteSpace: `nowrap`, boxShadow: `0 1px 4px rgba(20,20,30,.12)`, ":hover": { bg: `#fff` }, ":disabled": { opacity: 0.45, cursor: `default` } } as const
const small = { ...plain, ...focusRing, bg: `rgba(20,20,30,.08)`, borderRadius: `6px`, px: `11px`, minHeight: `30px`, fontSize: `13px`, ":hover": { bg: `rgba(20,20,30,.14)` } } as const
const head = { fontFamily: UI, fontSize: `13px`, fontWeight: 600, letterSpacing: 0, lineHeight: 1.4, m: 0, mt: `18px`, mb: `6px`, color: `#1E1E22` } as const

export type Control = { run?: (a: Act) => void }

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
  const [show, setShow] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [said, setSaid] = React.useState<Record<string, "yes" | "no">>({})
  const [done, setDone] = React.useState<Act[]>([])
  const [dots, setDots] = React.useState<number[]>([])

  const reel = React.useRef<HTMLDivElement>(null)
  const area = React.useRef<HTMLTextAreaElement>(null)
  const mirror = React.useRef<HTMLDivElement>(null)
  const frame = React.useRef<HTMLDivElement>(null)
  const timers = React.useRef<number[]>([])
  const settle = React.useRef(0)
  const touched = React.useRef(false) // whether you have put the cursor somewhere yourself

  const piece = pieces.find(p => p.id === id) || pieces[0]
  const look = papers[paper]
  const mine = piece.id === "own"
  const pieceNotes = notes[piece.id] || []

  const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)) }
  const hush = () => { timers.current.forEach(t => window.clearTimeout(t)); timers.current = []; setDrawing(""); setStatus("") }
  React.useEffect(() => () => { hush(); window.clearTimeout(settle.current) }, [])

  const mark = (a: Act) => setDone(d => (d.includes(a) ? d : [...d, a]))
  const write = (text: string, pid = piece.id) => setPieces(all => all.map(p => (p.id === pid ? { ...p, text } : p)))
  const keepVersion = (label: string, text: string, pid = piece.id) =>
    setVersions(v => { const had = v[pid] || []; return had[0]?.text === text ? v : { ...v, [pid]: [{ label, text }, ...had].slice(0, 12) } })

  const typed = (text: string) => {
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

  const agent = () => {
    const pid = "bridge"
    if (id !== pid || home) goTo(pid); else hush()
    setCard(null); setFocus(false); setFilm(false); setPast(false); setOpen(-1)
    const p = pieces.find(x => x.id === pid)!
    const fresh = p.text.includes("heritage in 2003")
    if (!fresh) write(SAMPLES.find(x => x.id === pid)!.text, pid)
    setNotes(n => ({ ...n, [pid]: (n[pid] || []).filter(x => !x.replacement) }))
    setStatus("Claude Code is reading")
    later(1300, () => {
      setStatus("Claude Code is leaving a note")
      setNotes(n => ({ ...n, [pid]: [{ by: "Claude Code", quote: "heritage in 2003", text: "UNESCO inscribed it in 2013.", replacement: "heritage in 2013" }, ...(n[pid] || [])] }))
      setShow("heritage in 2003")
    })
    later(2200, () => setOpen(0))
    later(5200, () => setStatus(""))
  }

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

  const run = (a: Act) => {
    mark(a)
    const p = piece.id === "own" && a !== "own" && a !== "page" && a !== "focus" && a !== "drawer" ? pieces[0] : piece
    if (p.id !== piece.id || (home && a !== "drawer")) goTo(p.id)
    switch (a) {
      case "draw": return draw(p)
      case "style": return draw(p, true)
      case "film": hush(); setCard(null); setPast(false); setFocus(false); setFilm(true); return
      case "story": hush(); setCard(null); setFocus(false); setSide("story"); return
      case "agent": return agent()
      case "word": return lookUp(p)
      case "history": hush(); setCard(null); setFocus(false); if (!(versions[p.id] || []).length) keepVersion("When you opened it", p.text, p.id); setPast(true); return
      case "focus": hush(); setCard(null); setPast(false); setFilm(false); setFocus(f => !f); return
      case "drawer": hush(); setCard(null); setFilm(false); setPast(false); setFocus(false); setHome(true); return
      case "page": setPaper(n => (n + 1) % papers.length); return
      case "own":
        if (!pieces.some(x => x.id === "own")) setPieces(all => [BLANK, ...all])
        goTo("own"); window.setTimeout(() => area.current?.focus({ preventScroll: true }), 60); return
      case "factcheck": { const b = pieces.find(x => x.id === "bridge")!; if (p.id !== "bridge") goTo("bridge"); return lens("factcheck", b) }
      default: return lens(a, p, a === "ask" ? p.ask : undefined)
    }
  }
  React.useEffect(() => { control.current.run = run })

  // The strip moves along to the panel being drawn. Only the strip, never the page.
  React.useEffect(() => {
    const box = reel.current, el = drawing ? (box?.querySelector("[role=status]") as HTMLElement | null) : null
    if (box && el) { const a = box.getBoundingClientRect(), b = el.getBoundingClientRect(); box.scrollBy({ left: b.left - a.left, top: b.top - a.top }) }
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
      <a href={DMG} sx={{ ...small, display: `inline-flex`, alignItems: `center`, bg: ACCENT, color: `#fff`, textDecoration: `none`, ":hover": { bg: `#2F3AB8`, color: `#fff` } }}>Download And Then</a>
      {card?.lens !== "word" ? <button type="button" onClick={() => goTo(SAMPLES[0].id)} sx={{ ...small, ml: 2 }}>Back to a sample</button> : null}
    </div>
  )

  return (
    <div onKeyDown={esc}>
      <div role="group" aria-label="Things to try in the demo" sx={{ display: `flex`, flexWrap: [`nowrap`, `wrap`], overflowX: [`auto`, `visible`], gap: 2, mb: 3, pb: [2, 0] }}>
        {TRY.map(t => (
          <button key={t.act} type="button" onClick={() => run(t.act)}
            sx={{ ...plain, ...focusRing, flex: `0 0 auto`, fontSize: `15px`, px: `14px`, minHeight: `40px`, borderRadius: `6px`, border: `1px solid #CFCBC0`, bg: `#fff`, ":hover": { borderColor: `#141413` } }}>
            {done.includes(t.act) ? <span aria-label="Tried" sx={{ color: `#1D7F3E`, mr: 2 }}>✓</span> : null}{t.label}
          </button>
        ))}
      </div>

      <div ref={frame} role="region" aria-label="And Then, a working copy of the app" sx={{ position: `relative`, fontFamily: UI, fontSize: `14px`, lineHeight: 1.45, color: `#1E1E22`, bg: `#E6E6EA`, borderRadius: `14px`, boxShadow: `0 0 0 1px rgba(20,20,30,.12), 0 18px 50px rgba(20,20,30,.18)`, overflow: `hidden`, "p, li, button, select, figcaption": { letterSpacing: 0, textTransform: `none` } }}>
        {/* Toolbar */}
        <div sx={{ display: `flex`, alignItems: `center`, gap: 2, px: 3, minHeight: `56px`, flexWrap: `wrap`, py: 2 }}>
          <span aria-hidden="true" sx={{ display: `inline-flex`, gap: `8px`, mr: 2 }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map(c => <i key={c} sx={{ width: `12px`, height: `12px`, borderRadius: `50%`, bg: c }} />)}
          </span>
          {home ? <b sx={{ fontSize: `14px` }}>All Writing</b> : (
            <div sx={{ display: `contents` }}>
              <button type="button" aria-label="All Writing" title="All Writing" onClick={() => run("drawer")} sx={{ ...pill, width: `34px`, px: 0, fontSize: `20px`, lineHeight: 1 }}>‹</button>
              <span sx={{ minWidth: 0, mr: `auto` }}>
                <b sx={{ display: `block`, fontSize: `13px`, lineHeight: 1.3 }}>{piece.title}</b>
                <span aria-live="polite" sx={{ display: `block`, fontSize: `12px`, lineHeight: 1.3, color: SOFT }}>{status ? <span><i aria-hidden="true" sx={{ display: `inline-block`, width: `7px`, height: `7px`, borderRadius: `50%`, bg: `#1F7A5C`, mr: `5px` }} />{status}</span> : `${words(piece.text)} words`}</span>
              </span>
              {focus ? <button type="button" onClick={() => setFocus(false)} sx={pill}>Leave Focus</button> : (
                <span sx={{ display: `flex`, gap: `6px`, flexWrap: `wrap` }}>
                  <button type="button" onClick={() => run("draw")} disabled={!!drawing} sx={pill}>Draw</button>
                  {styles.length > 1 && chosen !== undefined ? (
                    <select aria-label="Drawing style" value={chosen} onChange={e => { const n = Number(e.target.value), key = `${piece.id}:${lastPanel}`; mark("style"); hush(); setSide("strip"); setDrawing(key); later(1300, () => { setDrawing(""); setDrawn(d => ({ ...d, [key]: n })) }) }} sx={{ ...pill, appearance: `auto` }}>
                      {styles.map((s, n) => <option key={s.style} value={n}>{s.style}</option>)}
                    </select>
                  ) : null}
                  <button type="button" onClick={() => run("film")} disabled={mine} sx={pill}>Reel</button>
                  <button type="button" onClick={() => run("word")} sx={pill}>Look Up Word</button>
                  <button type="button" onClick={() => (past ? setPast(false) : run("history"))} aria-expanded={past} sx={pill}>History</button>
                  <button type="button" onClick={() => run("focus")} sx={pill}>Focus</button>
                </span>
              )}
            </div>
          )}
          {home ? <button type="button" onClick={() => run("own")} sx={{ ...pill, ml: `auto` }}>New</button> : null}
        </div>

        {home ? (
          <div sx={{ px: [3, 5], pt: 2, pb: 4, minHeight: [`auto`, `560px`], display: `grid`, gap: 3, alignContent: `start` }}>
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
          <div sx={{ display: `grid`, gridTemplateColumns: [`minmax(0, 1fr)`, null, focus ? `minmax(0, 1fr)` : `minmax(0, 1fr) 262px`], gap: [3, 4], px: [2, 4], pb: 3 }}>
            {/* Page */}
            <div sx={{ minWidth: 0, maxWidth: focus ? `720px` : `none`, width: `100%`, mx: `auto` }}>
              <div sx={{ position: `relative` }}>
                <div style={{ position: "relative", borderRadius: look.radius, backgroundColor: look.page, boxShadow: look.shadow || "0 4px 16px rgba(20,20,30,.14)", overflow: "hidden" }}>
                  <div ref={mirror} aria-hidden="true" style={{ ...typeface, backgroundImage: look.image || "none", backgroundAttachment: "local" }} sx={{ position: `absolute`, inset: 0, boxSizing: `border-box`, overflow: `hidden`, whiteSpace: `pre-wrap`, overflowWrap: `break-word`, color: `transparent` }}>{under()}</div>
                  <textarea
                    ref={area}
                    aria-label={`The draft of ${piece.title}`}
                    value={piece.text}
                    placeholder="Write about something that happened today."
                    onChange={e => typed(e.target.value)}
                    onFocus={() => { touched.current = true }}
                    onScroll={line}
                    spellCheck={false}
                    style={{ ...typeface, color: look.ink, caretColor: look.caret }}
                    sx={{ position: `relative`, display: `block`, boxSizing: `border-box`, width: `100%`, height: [`340px`, `500px`], resize: `none`, border: 0, m: 0, bg: `transparent`, appearance: `none`, scrollbarWidth: `none`, "::-webkit-scrollbar": { display: `none` }, "::placeholder": { color: `inherit`, opacity: 0.65 }, ":focus": { outline: `none` }, ":focus-visible": { boxShadow: `inset 0 0 0 2px ${ACCENT}` } }}
                  />
                </div>
                {dots.map((top, k) => top > -10 && top < (area.current?.clientHeight || 500) - 12 && order[k] !== undefined ? (
                  <button key={k} type="button" aria-label={`Note from ${pieceNotes[order[k]].by}`} aria-expanded={open === order[k]} onClick={() => { setCard(null); setOpen(open === order[k] ? -1 : order[k]) }}
                    style={{ top: Math.max(4, top) }} sx={{ ...plain, ...focusRing, position: `absolute`, left: `3px`, width: `24px`, height: `24px`, borderRadius: `50%`, bg: `#1F7A5C`, color: `#fff`, fontSize: `12px`, lineHeight: `24px`, textAlign: `center`, boxShadow: `0 0 0 2px #fff` }}>✎</button>
                ) : null)}

                {/* A note in the margin */}
                {open >= 0 && pieceNotes[open] ? (
                  <div role="dialog" aria-label={`Note from ${pieceNotes[open].by}`} style={{ top: Math.min(260, Math.max(8, (dots[order.indexOf(open)] ?? 40) + 32)) }} sx={{ ...cardLook, position: `absolute`, left: [`8px`, `30px`], width: `min(330px, calc(100% - 16px))`, maxHeight: `230px`, overflowY: `auto` }}>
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

                {/* The card a lens brings */}
                {card ? (
                  <div role="dialog" aria-label={card.title} aria-live="polite" onMouseEnter={() => { over.current = true }} onMouseLeave={() => { over.current = false }}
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
                <div role="group" aria-label="Lenses" sx={{ mt: 3, mx: `auto`, width: `fit-content`, maxWidth: `100%`, display: `flex`, overflowX: `auto`, bg: `rgba(255,255,255,.92)`, borderRadius: `999px`, px: 2, boxShadow: `0 2px 10px rgba(20,20,30,.12)` }}>
                  {LENSES.map((l, n) => (
                    <button key={l.id} type="button" onClick={() => { mark(l.id as Act); lens(l.id) }} sx={{ ...plain, ...focusRing, px: `10px`, minHeight: `40px`, fontSize: `13px`, fontWeight: 500, whiteSpace: `nowrap`, borderRadius: `999px`, ":hover": { color: ACCENT } }}>
                      {l.name} <span aria-hidden="true" sx={{ color: SOFT, fontSize: `11px` }}>⌘{n < 5 ? n + 1 : "K"}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Beside the page */}
            {focus ? null : (
              <div sx={{ minWidth: 0 }}>
                <div role="group" aria-label="Beside the page" sx={{ display: `flex`, justifyContent: `center`, mb: 3 }}>
                  {(["strip", "story"] as const).map(s => (
                    <button key={s} type="button" aria-pressed={side === s} onClick={() => { setSide(s); if (s === "story") mark("story") }} sx={{ ...plain, ...focusRing, px: `16px`, minHeight: `30px`, fontSize: `13px`, fontWeight: 500, borderRadius: `7px`, bg: side === s ? ACCENT : `rgba(20,20,30,.08)`, color: side === s ? `#fff` : `inherit`, mx: `1px` }}>{s === "strip" ? "Strip" : "Story"}</button>
                  ))}
                </div>
                {side === "strip" ? (
                  <div ref={reel} role="region" aria-label="Comic strip" tabIndex={0} sx={{ ...focusRing, display: `flex`, flexDirection: [`row`, null, `column`], gap: 3, overflow: `auto`, maxHeight: [`none`, null, `500px`], pb: 2, scrollbarWidth: `thin` }}>
                    {piece.panels.map((p, n) => {
                      const key = `${piece.id}:${n}`, last = n === lastPanel, k = last ? drawn[key] : drawn[key] ?? 0, busy = drawing === key
                      if (k === undefined && !busy) return null
                      const art = p.art[k ?? 0]
                      return (
                        <figure key={key} sx={{ m: 0, flex: `0 0 auto`, width: [`170px`, null, `auto`] }}>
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
                        </figure>
                      )
                    })}
                    <div sx={{ boxSizing: `border-box`, flex: `0 0 auto`, width: [`170px`, null, `100%`], aspectRatio: `3 / 4`, border: `1px solid #8E8E95`, borderRadius: `4px`, display: `grid`, placeItems: `center`, fontSize: `20px`, color: `#48484D` }} style={{ fontFamily: look.font }}>And then?</div>
                  </div>
                ) : (
                  <div role="region" aria-label="Story" tabIndex={0} sx={{ ...focusRing, overflowY: `auto`, maxHeight: [`420px`, null, `500px`], fontSize: `13px`, scrollbarWidth: `thin`, pr: 1 }}>
                    {mine ? <p sx={{ m: 0, color: SOFT }}>As you write, the app notes who is in it, where, and what is still unanswered. This demo can only show that for the samples.</p> : null}
                    {piece.story.groups.map(g => (
                      <div key={g.title}>
                        <h4 sx={head}>{g.title}</h4>
                        {g.items.map(x => <p key={x.name} sx={{ m: 0, mb: 2 }}><b sx={{ display: `block`, fontWeight: 600 }}>{x.name}</b><span sx={{ color: SOFT }}>{x.line}</span></p>)}
                      </div>
                    ))}
                    {piece.story.events.length ? <h4 sx={head}>What the page says</h4> : null}
                    {piece.story.events.map(f => <StoryLine key={f.text} f={f} show={show} setShow={setShow} />)}
                    {piece.story.guesses.length ? <h4 sx={head}>Only suggested</h4> : null}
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
            <video key={piece.film} src={piece.film} autoPlay muted playsInline controls width={608} height={1080} sx={{ position: `absolute`, top: [`60px`, `50%`], left: `50%`, transform: [`translateX(-50%)`, `translate(-50%, -50%)`], width: `auto`, height: [`460px`, `calc(100% - 48px)`], borderRadius: `8px`, bg: `#000` }} />
            <button type="button" autoFocus onClick={() => setFilm(false)} sx={{ ...pill, position: `absolute`, right: `14px`, top: `14px` }}>Close</button>
          </div>
        ) : null}
      </div>

      <div role="group" aria-label="Page to write on" sx={{ display: `flex`, flexWrap: `wrap`, alignItems: `center`, gap: 2, mt: 3, fontSize: `15px` }}>
        <span sx={{ mr: 1 }}>Page:</span>
        {papers.map((q, n) => (
          <button key={q.id} type="button" aria-pressed={n === paper} onClick={() => { setPaper(n); mark("page"); if (home) setHome(false) }}
            sx={{ ...plain, ...focusRing, px: `12px`, minHeight: `36px`, borderRadius: `6px`, border: `1px solid ${n === paper ? `#141413` : `#CFCBC0`}`, bg: n === paper ? `#141413` : `transparent`, color: n === paper ? `#fff` : `inherit` }}>{q.name}</button>
        ))}
      </div>
      <style dangerouslySetInnerHTML={{ __html: `@keyframes atBlink{50%{opacity:0}}@keyframes atDraw{from{stroke-dashoffset:300}to{stroke-dashoffset:0}}@keyframes atDevelop{from{opacity:0;filter:blur(6px) saturate(.2)}to{opacity:1;filter:none}}` }} />
    </div>
  )
}

const cardLook = { bg: `#FCFCFE`, borderRadius: `18px`, boxShadow: `0 0 0 1px rgba(20,20,30,.08), 0 10px 34px rgba(20,20,30,.22)`, p: `16px`, zIndex: 3, boxSizing: `border-box` } as const
const captionLook = { mt: 2, fontSize: `15px`, lineHeight: 1.4, letterSpacing: 0, textTransform: `none`, textAlign: `left`, color: `#1E1E22` } as const

const StoryLine = ({ f, show, setShow }: { f: Fact; show: string; setShow: (s: string) => void }) => (
  <p sx={{ m: 0, mb: 2 }}>
    {f.text}
    {f.quote ? <button type="button" aria-pressed={show === f.quote} onClick={() => setShow(show === f.quote ? "" : f.quote!)} sx={{ ...plain, ...focusRing, display: `block`, textAlign: `left`, color: ACCENT, fontSize: `13px`, py: `3px` }}>Show in draft</button> : null}
  </p>
)

export default Simulator
