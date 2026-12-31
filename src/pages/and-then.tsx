/** @jsx jsx */
import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { jsx } from "theme-ui"
import Layout from "@lekoarts/gatsby-theme-minimal-blog/src/components/layout"
import Seo from "@lekoarts/gatsby-theme-minimal-blog/src/components/seo"
import { Eyebrow, TextLink, Pre, ed, Explore } from "../components/world-model/pages-systems-stack-now/editorial"
import Simulator, { type Stop, type Control } from "../components/and-then/Simulator"
import { DMG, REPO, WINDOWS, own } from "../components/and-then/look"

type Kids = { children: React.ReactNode }

const H2 = ({ children }: Kids) => (
  <h2 sx={{ fontFamily: own, fontWeight: 400, fontSize: `clamp(1.7rem, 3.4vw, 2.3rem)`, letterSpacing: 0, lineHeight: 1.2, mt: 0, mb: 3, maxWidth: `30ch`, textWrap: `balance` }}>{children}</h2>
)
const P = ({ children }: Kids) => (
  <p sx={{ fontSize: `18px`, lineHeight: 1.7, mt: 0, mb: 3, maxWidth: `64ch` }}>{children}</p>
)
const Small = ({ children }: Kids) => (
  <p sx={{ fontSize: `15px`, lineHeight: 1.6, color: ed.secondary, mt: 3, mb: 0, maxWidth: `68ch` }}>{children}</p>
)
const Part = ({ children }: Kids) => <section sx={{ mt: [5, 6] }}>{children}</section>

const Get = ({ href, children }: Kids & { href: string }) => (
  <a
    href={href}
    sx={{
      display: `inline-block`, bg: ed.clay, color: `#fff`, textDecoration: `none`, fontWeight: 600, fontSize: `17px`,
      px: 4, py: `13px`, borderRadius: `6px`, ":hover": { bg: `#A84322`, color: `#fff` },
      ":focus-visible": { outline: `3px solid ${ed.blue}`, outlineOffset: `3px` },
    }}
  >
    {children}
  </a>
)
const Download = ({ center }: { center?: boolean }) => (
  <div sx={{ display: `flex`, flexWrap: `wrap`, gap: `0.75rem`, justifyContent: center ? `center` : `flex-start` }}>
    <Get href={DMG}>Download for Mac</Get>
    <Get href={WINDOWS}>Download for Windows</Get>
  </div>
)

const h3 = { fontFamily: own, fontWeight: 400, fontSize: `1.45rem`, letterSpacing: 0, mt: 5, mb: 3 } as const
const list = { fontSize: `18px`, lineHeight: 1.7, pl: `1.3em`, mt: 0, mb: 4, maxWidth: `64ch`, "li + li": { mt: 2 } } as const

type Step = { stop: Stop; title: string; keys?: string; text: string; more?: string }

// Every feature, one stop each. Scrolling to a stop makes the window do it.
const steps: Step[] = [
  { stop: "write", title: "You write.", text: "That is all it asks. It never finishes your sentence and never offers the next one.", more: "Saved within a third of a second. Force-quit in the middle of a sentence and the sentence is still there." },
  { stop: "pov", title: "See it through someone else’s eyes.", keys: "⌘1", text: "The same moment, told by another person in the scene. Here, his mother.", more: "Not the person you wanted? It offers the others." },
  { stop: "extend", title: "Three ways it could go.", keys: "⌘2", text: "A sentence each. Directions to think about, not paragraphs to paste." },
  { stop: "factcheck", title: "Is that true?", keys: "⌘3", text: "It checks the claims in the passage and says which hold, which are wrong and which are unclear, with links to the sources." },
  { stop: "question", title: "One good question.", keys: "⌘4", text: "The kind a friend asks when they have been listening." },
  { stop: "reader", title: "Your first reader.", keys: "⌘5", text: "Where they leaned in, where they drifted, and what they expected next." },
  { stop: "ask", title: "Or just ask.", keys: "⌘K", text: "Anything about the passage. Ask your model, or an agent that is connected, and the answer comes back on a card." },
  { stop: "word", title: "The right word, offline.", keys: "⌘D", text: "A dictionary of 128,000 words, with synonyms and opposites, inside the app." },
  { stop: "keep", title: "Then it goes away.", keys: "⌘0", text: "A card leaves by itself, or when you carry on typing. Keep it in the margin, or put it below the passage, only if you choose to.", more: "⌘0 brings the last card back. ⇧⌘M leaves a note of your own." },
  { stop: "voice", title: "Say it before it’s gone.", keys: "⇧⌘R", text: "Say the idea out loud. It sticks beside the line you were on, written down on your own computer, and your assistant gives it a few tags.", more: "Play it back, find it again by tag, or put it below the line. The recording is never sent to the assistant. English, Spanish, Italian and Portuguese." },
  { stop: "draw", title: "It draws what you wrote.", keys: "⇧⌘D", text: "A passage becomes a panel. The caption is your own sentence, word for word. Nothing is drawn that is not on the page.", more: "It can draw while you write. Rewrite a passage and its panel is marked, so you can draw it again. The window takes a little of its colour, like a lamp in the room." },
  { stop: "style", title: "Six ways to see it.", text: "The same scene in ink, gouache, cut paper, cartoon, storyboard or two-colour print. The people keep their looks from panel to panel." },
  { stop: "film", title: "Play the chapter.", keys: "⌘R", text: "The panels become a short vertical film, saved as an MP4. It ends on an empty one, because the next part is yours.", more: "On the Mac only, for now." },
  { stop: "story", title: "It remembers who is in it.", keys: "⌥⌘2", text: "People, places, things and events, each tied to the sentence it came from. You never fill in a form.", more: "In an article it keeps people, claims and sources instead." },
  { stop: "guess", title: "It knows a guess from a fact.", text: "What the page only suggests stays marked as a guess until you confirm it. What you dismiss is not offered again.", more: "It also keeps the questions you have not answered, and shows two passages side by side when they disagree." },
  { stop: "page", title: "A page you remember.", text: "Word Processor, Exercise Book, Blue Screen, Typewriter, One Bit. Change it whenever you like, in light or dark.", more: "On the Mac, the typewriter can have its key and bell sounds, if you miss them." },
  { stop: "focus", title: "Just the page.", keys: "⇧⌘F", text: "Everything else steps back. Even without Focus, the toolbar fades while you type and returns when you move the pointer." },
  { stop: "screenplay", title: "Stories, articles, scripts, screenplays.", text: "Pick one when you start. Screenplays are kept in the Fountain format, so other screenwriting apps can open them." },
  { stop: "scripts", title: "In every script.", text: "Arabic and Hebrew run right to left. Hindi, Thai, Chinese, Japanese and Korean get fonts that suit them. Answers come back in the language you write in.", more: "Usable from the keyboard. On the Mac it is labelled for VoiceOver, and follows Reduce Motion and Increase Contrast." },
  { stop: "agent", title: "Agents work in the margin.", text: "Claude Code, Codex or any MCP client can read along, leave notes and propose edits. None can write into your draft. Accept it, or don’t.", more: "They can also bring their own artwork, and answer when you ask them something from inside the app." },
  { stop: "drawer", title: "Unfinished is fine.", keys: "⌘L", text: "Your pieces are listed by the last line you wrote. Open one and the cursor is waiting right after it.", more: "Leave a line for next time, or drop in an old text file you never finished. Deleted pieces go to a trash you can put them back from." },
  { stop: "history", title: "Go back without losing anything.", keys: "⌥⌘H", text: "Snapshots to read and return to. Going back is saved too.", more: "Drafts are plain Markdown files. They sync through any cloud folder, and if two computers disagree you keep both versions." },
  { stop: "own", title: "And then?", text: "The last panel stays empty until you mark the piece as finished. Then it closes around “The end.”" },
]

const TALL = "@media (min-width: 1100px)"

const Story = () => {
  const sim = React.useRef<Control>({})
  const box = React.useRef<HTMLDivElement>(null)
  const win = React.useRef<HTMLDivElement>(null)
  const [at, setAt] = React.useState(-1)

  React.useEffect(() => {
    const root = box.current!
    let timer = 0, now = -1, frame = 0
    const seen = new IntersectionObserver(all => all.forEach(e => {
      if (!e.isIntersecting) return
      const n = Number((e.target as HTMLElement).dataset.n)
      window.clearTimeout(timer)
      // Wait a moment, so that flying past ten stops does not start ten animations.
      timer = window.setTimeout(() => { if (n !== now) { now = n; setAt(n); sim.current.stage?.(steps[n].stop) } }, 140)
    }), { rootMargin: "-50% 0px -49% 0px" })
    root.querySelectorAll("[data-n]").forEach(e => seen.observe(e))
    // The window grows into place as you reach it.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const grow = () => { frame = 0; const t = Math.min(1, Math.max(0, 1 - root.getBoundingClientRect().top / window.innerHeight)); if (win.current) win.current.style.transform = t < 1 ? `scale(${0.82 + 0.18 * t})` : "none" }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(grow) }
    if (!calm) { grow(); window.addEventListener("scroll", onScroll, { passive: true }) }
    return () => { seen.disconnect(); window.clearTimeout(timer); cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll) }
  }, [])

  return (
    <div ref={box} id="story" sx={{ position: `relative`, width: `var(--w)`, mt: 5, "--w": `min(760px, calc(100vw - 32px))`, marginLeft: `calc(50% - var(--w) / 2)`, [TALL]: { display: `grid`, gridTemplateColumns: `minmax(280px, 360px) minmax(0, 1fr)`, columnGap: `56px`, "--w": `min(1280px, calc(100vw - 80px))`, } }}>
      <div sx={{ position: `sticky`, top: 0, zIndex: 2, bg: `#FAF9F6`, height: `56svh`, mb: `-56svh`, pt: `8px`, [TALL]: { gridColumn: 2, gridRow: 1, height: `100svh`, mb: 0, pt: 0, bg: `transparent`, display: `grid`, alignItems: `center` } }}>
        <div ref={win} sx={{ minWidth: 0, transformOrigin: `50% 60%` }}><Simulator control={sim} /></div>
      </div>
      <div sx={{ [TALL]: { gridColumn: 1, gridRow: 1 } }}>
        {steps.map((s, n) => (
          <div key={s.stop} id={`stop-${s.stop}`} data-n={n} data-on={n === at || undefined}
            sx={{
              minHeight: `100svh`, scrollSnapAlign: `start`, boxSizing: `border-box`, display: `flex`, flexDirection: `column`, justifyContent: `flex-start`, 
              // Phones: the text sits in the lower part, under the pinned window.
              pt: `calc(56svh + 18px)`,
              [TALL]: { justifyContent: `center`, pt: 0 },
              "@media (prefers-reduced-motion: no-preference)": { "& > *": { opacity: 0.16, transform: `translateY(14px)`, transition: `opacity .5s ease, transform .6s cubic-bezier(.2,.7,.2,1)` }, "&[data-on] > *": { opacity: 1, transform: `none` } },
            }}>
            <h2 sx={{ fontFamily: own, fontWeight: 400, fontSize: `clamp(1.75rem, 3.6vw, 3rem)`, lineHeight: 1.08, letterSpacing: `-0.01em`, m: 0, textWrap: `balance` }}>{s.title}</h2>
            <p sx={{ fontSize: [`17px`, `19px`], lineHeight: 1.5, m: 0, mt: [2, 3] }}>{s.text}{s.keys ? <span sx={{ color: ed.secondary, whiteSpace: `nowrap` }}>&ensp;{s.keys}</span> : null}</p>
            {s.more ? <p sx={{ fontSize: `15px`, lineHeight: 1.5, color: ed.secondary, m: 0, mt: 2 }}>{s.more}</p> : null}
            {s.stop === "own" ? <div sx={{ mt: 4 }}><Download /></div> : null}
          </div>
        ))}
      </div>
    </div>
  )
}

const strip: [string, string, string][] = [
  ["midnight-ink", "Midnight Ink", "A rowing boat at night in black and amber: a woman listens to a radio while her son rows"],
  ["gouache", "Gouache", "The same boat in soft painted colour, rain falling, a lamp lit in the house on the far bank"],
  ["saturday-cartoon", "Saturday Cartoon", "A woman kicks a wedding dress into a washing machine while an old man in his socks looks on"],
  ["paper-theatre", "Paper Theatre", "The boat again, as layers of cut paper on green water"],
  ["storyboard", "Storyboard", "The launderette in pencil, with one red stain on the dress"],
  ["two-ink", "Two Ink", "A person crossing a grass rope bridge, printed in blue and orange"],
]

const panel = { flex: `0 0 auto`, width: [`180px`, `214px`], m: 0, scrollSnapAlign: `start` }

const Strip = () => (
  <div
    role="region"
    aria-label="The six drawing styles, and the empty last panel"
    tabIndex={0}
    sx={{ display: `flex`, gap: 3, overflowX: `auto`, scrollSnapType: `x proximity`, pb: 3, ":focus-visible": { outline: `3px solid ${ed.blue}`, outlineOffset: `4px` } }}
  >
    {strip.map(([file, name, alt]) => (
      <figure key={file} sx={panel}>
        <img src={`/and-then/${file}.webp`} alt={alt} width={480} height={640} loading="lazy" sx={{ display: `block`, width: `100%`, height: `auto`, borderRadius: `4px` }} />
        <figcaption sx={{ ...caption, mt: 2, fontSize: `15px`, color: ed.secondary }}>{name}</figcaption>
      </figure>
    ))}
    <figure sx={panel}>
      <div sx={{ boxSizing: `border-box`, aspectRatio: `3 / 4`, border: `1px solid ${ed.secondary}`, borderRadius: `4px`, display: `grid`, placeItems: `center`, fontFamily: own, fontSize: `24px` }}>And then?</div>
      <figcaption sx={{ ...caption, mt: 2, fontSize: `15px`, color: ed.secondary }}>Always empty</figcaption>
    </figure>
  </div>
)

const caption = { fontFamily: ed.sans, letterSpacing: 0, textTransform: `none`, textAlign: `left` } as const

const Demo = () => {
  const [playing, setPlaying] = React.useState(false)
  const ref = React.useRef<HTMLVideoElement>(null)
  // Plays by itself only for people who have not asked for less motion. The button works either way.
  React.useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    v.play().catch(() => {})
  }, [])
  return (
    <figure sx={{ m: 0 }}>
      <video
        ref={ref}
        muted
        loop
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        preload="metadata"
        poster="/and-then/poster.jpg"
        width={1168}
        height={808}
        aria-label="And Then in use: a line is typed, a card shows the scene through the mother's eyes, the scene is drawn as a comic panel, a fact check finds a wrong date, Claude Code suggests the correction and it is accepted, the page changes through five looks, and the drawer lists the unfinished pieces"
        sx={{ display: `block`, width: `100%`, height: `auto`, borderRadius: `10px`, bg: `#1B1D2C` }}
      >
        <source src="/and-then/demo.mp4" type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={() => { const v = ref.current; if (v) v.paused ? v.play().catch(() => {}) : v.pause() }}
        sx={{ mt: 3, font: `inherit`, fontSize: `15px`, px: 3, py: `8px`, cursor: `pointer`, borderRadius: `6px`, border: `1px solid ${ed.hairline}`, bg: `transparent`, color: ed.ink, ":focus-visible": { outline: `3px solid ${ed.blue}`, outlineOffset: `2px` } }}
      >
        {playing ? `Pause the recording` : `Play the recording`}
      </button>
      <figcaption sx={{ ...caption, mt: 2, fontSize: `15px`, lineHeight: 1.6, color: ed.secondary, maxWidth: `68ch` }}>
        Recorded in the app, no sound. The answers and drawings are real ones from Claude, replayed without the wait: a
        card usually takes seconds, a fact check or a panel up to a few minutes.
      </figcaption>
    </figure>
  )
}

const AndThenPage = (_props: PageProps) => (
  <Layout>
    <style
      dangerouslySetInnerHTML={{
        __html: `@font-face{font-family:"And Then";src:url(/and-then/AndThen-Regular.woff2) format("woff2");font-display:swap}@media (prefers-reduced-motion:no-preference){html{scroll-snap-type:y proximity}}`,
      }}
    />
    <article sx={{ maxWidth: 920, mx: `auto`, pt: 0, pb: [4, 5], fontFamily: ed.sans, color: ed.ink }}>
      <header sx={{ minHeight: `calc(100svh - 250px)`, display: `flex`, flexDirection: `column`, alignItems: `center`, justifyContent: `center`, textAlign: `center` }}>
        <Eyebrow>For Mac and Windows · Free and open source</Eyebrow>
        <h1 sx={{ fontFamily: own, fontWeight: 400, fontSize: `clamp(4rem, min(15vw, 18svh), 11rem)`, lineHeight: 0.95, letterSpacing: `-0.01em`, m: 0 }}>And Then</h1>
        <p sx={{ fontFamily: own, fontSize: `clamp(1.35rem, 2.8vw, 1.85rem)`, lineHeight: 1.4, color: ed.secondary, mt: 3, mb: 4, maxWidth: `38ch`, textWrap: `balance` }}>
          A writing app that listens. It never finishes your sentence. It asks what happens next, and draws what you wrote.
        </p>
        <div sx={{ display: `flex`, flexWrap: `wrap`, alignItems: `center`, justifyContent: `center`, gap: `0.5rem 0.75rem` }}>
          <Download center />
          <a href={REPO} aria-label="And Then on GitHub" title="And Then on GitHub" sx={{ display: `grid`, placeItems: `center`, width: `48px`, height: `48px`, borderRadius: `6px`, color: ed.ink, ":hover": { color: ed.clay }, ":focus-visible": { outline: `3px solid ${ed.blue}`, outlineOffset: `2px` } }}>
            <svg viewBox="0 0 16 16" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg>
          </a>
        </div>
        <Small>
          macOS 14 or later, Apple silicon and Intel, 66 MB. Windows 11, 64-bit, 113 MB. Both ask you to allow it the first
          time: <a href="#install" sx={{ color: ed.clay }}>how to install it</a>.
        </Small>
        <p sx={{ fontSize: [`16px`, `17px`], lineHeight: 1.5, mt: 4, mb: 0, maxWidth: `52ch`, textWrap: `balance` }}>
          <b>New in 0.1.6: voice notes.</b> Say an idea out loud and it sticks beside the line you were on.
          {` `}<a href="#stop-voice" sx={{ color: ed.clay, whiteSpace: `nowrap` }}>See how it works</a>
        </p>
      </header>

      <Story />

      <Part>
        <Small>
          The window above is a copy of the app you can use: type in it, press its buttons. The answers, drawings, films and
          story notes in it were made by the app with Claude for three sample pieces and recorded, so they come faster than in
          life. What you type stays in this page and is gone when you leave. It shows the Mac app and its shortcuts. On Windows,
          most of them use Ctrl instead of ⌘, and the menus list them all.
        </Small>
      </Part>

      <Part>
        <H2>Six drawing styles</H2>
        <Strip />
      </Part>

      <Part>
        <H2>For agents</H2>
        <P>
          There are 21 MCP tools, the same tools on the command line, and hooks that run your own scripts when something
          happens, such as a reel being ready. None of it needs control of your screen.
        </P>
        <Pre>{`claude mcp add --scope user and-then -- "/Applications/And Then.app/Contents/MacOS/andthen-mcp"`}</Pre>
        <Small>
          That line is for the Mac. On Windows, copy yours from Settings. See
          the <TextLink href={`${REPO}/blob/main/docs/AGENTS-GUIDE.md`}>guide for agents</TextLink>.
        </Small>
      </Part>

      <Part>
        <H2>See the real one</H2>
        <Demo />
      </Part>

      <Part>
        <H2>What leaves your computer</H2>
        <P>
          There are no accounts and no analytics. When you use a lens, or the app draws a panel or reads the story, that
          passage and some of the text around it go to the model you chose, under your own account. You can turn off
          drawing and story reading in Settings. Everything else stays in files on your computer, unless you turn on sync. Read
          the full <a href="/and-then/privacy/" sx={{ color: ed.clay }}>privacy page</a>.
        </P>
      </Part>

      <section id="install" sx={{ mt: [5, 6], scrollMarginTop: `80px` }}>
        <H2>Installing it</H2>
        <h3 sx={h3}>On a Mac</h3>
        <P>
          The quickest way is one line in Terminal. It downloads the latest release, checks it, puts the app in
          Applications and opens it.
        </P>
        <Pre>{`curl -fsSL https://adityakarnam.com/and-then/install.sh | sh`}</Pre>
        <Small>
          And Then is not notarized by Apple yet, and installing it this way means macOS does not stop to ask about that. You
          can <a href="/and-then/install.sh" sx={{ color: ed.clay }}>read the script</a> first. After that, the app tells you when there is a new version and updates with one click.
        </Small>
        <P><span sx={{ display: `block`, mt: 4 }}>Or with the download:</span></P>
        <ol sx={list}>
          <li>Open the download and drag <b>And Then</b> to Applications.</li>
          <li>
            Try to open it once. macOS will refuse, because the app is not notarized by Apple yet. Go to <b>System
            Settings › Privacy &amp; Security</b>, scroll down and click <b>Open Anyway</b>. You only do this once.
          </li>
        </ol>
        <h3 sx={h3}>On Windows</h3>
        <ol sx={list}>
          <li>Open the download. If your browser warns that the file is uncommon, choose <b>Keep</b>.</li>
          <li>
            Windows may say it protected your PC, because the app is not signed yet. Click <b>More info</b>, then <b>Run
            anyway</b>. If there is no such button, Smart App Control is blocking it. Please leave that on, and wait for a
            signed version.
          </li>
          <li>Follow the installer. It needs no administrator. And Then is then in the Start menu.</li>
        </ol>
        <P>
          It needs Windows 11. The Windows app is newer than the Mac one: it has no chapter films, typewriter sounds or
          ruler yet. Like the Mac app, it tells you about new versions and updates with one click.
        </P>
        <h3 sx={h3}>On both</h3>
        <P>
          For the lenses and drawings, install <TextLink href="https://code.claude.com/docs/en/setup">Claude Code</TextLink> and
          sign in with your own account, or choose Codex, a model on your computer or a command of your own in Settings. Writing, snapshots and the
          dictionary work without any of it.
        </P>
        <Download />
        <Small>
          This is version 0.1.6, an early one. To back up your writing, open Settings › Sync and click Connect Google Drive. The
          app can only reach the files it makes and a folder you choose. You can also use a model that runs on your computer, through
          Ollama; that part is experimental. Drawings sometimes get a face or a hand wrong. If something breaks,
          {` `}<TextLink href={`${REPO}/issues`}>tell me on GitHub</TextLink>.
        </Small>
        <Small>
          The headings on this page are set in <span sx={{ fontFamily: own, fontSize: `1.1em`, color: ed.ink }}>And Then</span>, the
          typeface drawn for the app. The <TextLink href={REPO}>code is on GitHub</TextLink> under the MIT licence; the typeface and icon are not. And Then is an
          independent project, not made or endorsed by Anthropic, OpenAI, Apple or Microsoft.
        </Small>
      </section>
    </article>
    <Explore keys={["systems", "quecto", "writing"]} />
  </Layout>
)

export default AndThenPage

export const Head: HeadFC = () => (
  <Seo
    title="And Then: a writing app that listens, for Mac and Windows"
    description="A free writing app for Mac and Windows that never finishes your sentence. Ask for another point of view, a fact check or a question, and see your story drawn as a comic strip."
    pathname="/and-then/"
    image="/and-then/og.png"
  >
    <link rel="preload" href="/and-then/AndThen-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    <script type="application/ld+json">
      {JSON.stringify({
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "And Then",
        applicationCategory: "ProductivityApplication",
        operatingSystem: "macOS 14 or later, Windows 11",
        softwareVersion: "0.1.6",
        datePublished: "2026-12-28",
        dateModified: "2026-12-31",
        downloadUrl: [DMG, WINDOWS],
        url: "https://adityakarnam.com/and-then/",
        image: "https://adityakarnam.com/and-then/og.png",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@type": "Person", name: "Aditya Karnam", url: "https://adityakarnam.com/" },
      })}
    </script>
  </Seo>
)
