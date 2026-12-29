/** @jsx jsx */
import * as React from "react"
import type { HeadFC, PageProps } from "gatsby"
import { jsx } from "theme-ui"
import Layout from "@lekoarts/gatsby-theme-minimal-blog/src/components/layout"
import Seo from "@lekoarts/gatsby-theme-minimal-blog/src/components/seo"
import { Eyebrow, TextLink, Pre, ed, Explore } from "../components/world-model/pages-systems-stack-now/editorial"
import Simulator, { type Act, type Control } from "../components/and-then/Simulator"
import { DMG, REPO, own } from "../components/and-then/look"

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

const Download = () => (
  <a
    href={DMG}
    sx={{
      display: `inline-block`, bg: ed.clay, color: `#fff`, textDecoration: `none`, fontWeight: 600, fontSize: `17px`,
      px: 4, py: `13px`, borderRadius: `6px`, ":hover": { bg: `#A84322`, color: `#fff` },
      ":focus-visible": { outline: `3px solid ${ed.blue}`, outlineOffset: `3px` },
    }}
  >
    Download for Mac
  </a>
)

type Row = { name: string; keys?: string; text: string; act?: Act }

// Every feature, in the order you would meet it. `act` runs it in the demo at the top of the page.
const reading: Row[] = [
  { name: "Point of view", keys: "⌘1", act: "pov", text: "The same moment through someone else’s eyes. It picks a person in the scene, and offers the others." },
  { name: "Extend", keys: "⌘2", act: "extend", text: "Three directions it could go from here, a sentence each. Directions, not paragraphs to paste." },
  { name: "Fact check", keys: "⌘3", act: "factcheck", text: "Goes through the claims in the passage and says which hold, which are wrong and which are unclear, with links to sources." },
  { name: "Question", keys: "⌘4", act: "question", text: "One question that opens the scene up." },
  { name: "First reader", keys: "⌘5", act: "reader", text: "Where someone reading it for the first time leaned in, where they drifted, and what they expected next." },
  { name: "Ask", keys: "⌘K", act: "ask", text: "Anything else about the passage. You can ask your model, or an agent that is connected, and the reply comes back on a card." },
  { name: "Look up a word", keys: "⌘D", act: "word", text: "A dictionary of 128,000 words with synonyms and opposites. It is inside the app and works offline." },
  { name: "Cards that leave", keys: "⌘0", text: "A card goes away after about 25 seconds, or when you carry on typing. ⌘0 brings the last one back. Keep it in the margin, or insert it below the passage, only if you choose to." },
]
const drawing: Row[] = [
  { name: "Draw a scene", keys: "⇧⌘D", act: "draw", text: "One passage becomes one panel. The caption is your own sentence, word for word. It can also draw while you write, or everything so far." },
  { name: "Try other styles", act: "style", text: "The same scene drawn again in another of the six styles, next to the first. The people keep their looks from panel to panel." },
  { name: "Reels", keys: "⌘R", act: "film", text: "A chapter with panels plays as a short vertical film, saved as an MP4. It ends on the empty panel." },
  { name: "Redrawing", text: "If you rewrite a passage, its panel is marked as out of date, so you can draw it again." },
  { name: "The light", text: "The window around the page takes a little colour from the newest panel, like a lamp in the room." },
]
const story: Row[] = [
  { name: "What the page says", act: "story", text: "People, places, things and events, each tied to the sentence it came from. Click one to see that place in the draft." },
  { name: "What it only suggests", text: "Guesses are kept apart and marked as guesses. You confirm, correct or dismiss them. What you dismiss is not offered again." },
  { name: "Questions and clashes", text: "It keeps the questions your story has not answered, and shows two passages side by side when they disagree." },
  { name: "Possibilities", text: "Ideas for where a person or a thread could go, only when you ask." },
  { name: "Articles too", text: "In an article it keeps people, claims, sources and open questions instead of characters and plot." },
]
const writing: Row[] = [
  { name: "Five pages", act: "page", text: "Word Processor, Exercise Book, Blue Screen, Typewriter with optional key and bell sounds, and One Bit. All in light and dark." },
  { name: "Story, article, script, screenplay", text: "Pick one when you start. Screenplays are laid out as you type, in the Fountain format." },
  { name: "Focus", keys: "⇧⌘F", act: "focus", text: "Only the page. Even without it, the toolbar fades while you type and comes back when you move the pointer." },
  { name: "Every script", text: "Arabic and Hebrew run right to left. Hindi, Thai, Chinese, Japanese and Korean get fonts that suit them, and answers come back in the language you write in." },
  { name: "Its own typeface", text: "And Then, the face these headings are set in, was drawn for the app: everyday letters with a faint memory of a broad pen." },
  { name: "Notes to yourself", keys: "⇧⌘M", text: "Leave one in the margin next to the words it is about. Find and replace, spelling and text size are where you expect them." },
  { name: "Accessible", text: "Labelled for VoiceOver, usable from the keyboard, and it follows Reduce Motion and Increase Contrast." },
]
const keeping: Row[] = [
  { name: "The drawer", keys: "⌘L", act: "drawer", text: "Unfinished pieces are listed by the last line you wrote. Open one and the cursor is waiting right after it. You can leave a line for next time, or mark a piece as finished." },
  { name: "Saved as you type", text: "Within a third of a second. Force-quit in the middle of a sentence and the sentence is still there." },
  { name: "History", keys: "⌥⌘H", act: "history", text: "Snapshots you can read and go back to. Going back is itself saved, so nothing is lost." },
  { name: "Sync", text: "Through any cloud folder, such as Google Drive, iCloud Drive or Dropbox. If two Macs disagree, you keep both versions." },
  { name: "Bring something unfinished", text: "Drop an old text file on the window, up to 20 MB. It copes with the encodings old files come in." },
  { name: "Plain files", text: "Drafts are Markdown and Fountain. Deleted pieces go to a trash you can put them back from." },
]

const Rows = ({ rows, run }: { rows: Row[]; run: (a: Act) => void }) => (
  <dl sx={{ m: 0, mt: 4, borderTop: `1px solid ${ed.hairline}`, fontSize: `17px`, lineHeight: 1.55 }}>
    {rows.map(r => (
      <div key={r.name} sx={{ display: `grid`, gridTemplateColumns: [`1fr auto`, `230px minmax(0, 1fr) 72px`], columnGap: 3, rowGap: 1, py: `13px`, borderBottom: `1px solid ${ed.hairline}` }}>
        <dt sx={{ fontWeight: 600 }}>{r.name}{r.keys ? <span sx={{ fontWeight: 400, color: ed.secondary, whiteSpace: `nowrap` }}>&ensp;{r.keys}</span> : null}</dt>
        <dd sx={{ m: 0, gridColumn: [`1 / -1`, `auto`], gridRow: [2, `auto`] }}>{r.text}</dd>
        <dd sx={{ m: 0, textAlign: `right`, gridColumn: [2, 3], gridRow: [1, `auto`] }}>
          {r.act ? (
            <button type="button" aria-label={`Try it: ${r.name}`} onClick={() => run(r.act!)} sx={{ font: `inherit`, border: 0, bg: `transparent`, p: 0, color: ed.clay, cursor: `pointer`, textDecoration: `underline`, textUnderlineOffset: `3px`, ":focus-visible": { outline: `3px solid ${ed.blue}`, outlineOffset: `3px` } }}>Try it</button>
          ) : null}
        </dd>
      </div>
    ))}
  </dl>
)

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

const AndThenPage = (_props: PageProps) => {
  const sim = React.useRef<Control>({})
  const demo = React.useRef<HTMLElement>(null)
  // From the feature list: go up to the demo and do the thing there.
  const run = (a: Act) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    demo.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" })
    demo.current?.focus({ preventScroll: true })
    window.setTimeout(() => sim.current.run?.(a), calm ? 0 : 700)
  }
  return (
  <Layout>
    <style
      dangerouslySetInnerHTML={{
        __html: `@font-face{font-family:"And Then";src:url(/and-then/AndThen-Regular.woff2) format("woff2");font-display:swap}`,
      }}
    />
    <article sx={{ maxWidth: 920, mx: `auto`, py: [4, 5], fontFamily: ed.sans, color: ed.ink }}>
      <header>
        <Eyebrow>Mac app · Free and open source</Eyebrow>
        <h1 sx={{ fontFamily: own, fontWeight: 400, fontSize: `clamp(4rem, 13vw, 8.5rem)`, lineHeight: 0.95, letterSpacing: `-0.01em`, m: 0, ml: `-0.03em` }}>And Then</h1>
        <p sx={{ fontFamily: own, fontSize: `clamp(1.35rem, 2.8vw, 1.85rem)`, lineHeight: 1.4, color: ed.secondary, mt: 3, mb: 4, maxWidth: `38ch`, textWrap: `balance` }}>
          A writing app that listens. It never finishes your sentence. It asks what happens next, and draws what you wrote.
        </p>
        <div sx={{ display: `flex`, flexWrap: `wrap`, alignItems: `center`, gap: `0.75rem 1.5rem` }}>
          <Download />
          <a href="#try" sx={{ color: ed.clay, fontSize: `17px` }}>Try it in this page first</a>
          <TextLink href={REPO}>Source on GitHub</TextLink>
        </div>
        <Small>
          macOS 14 or later, Apple silicon and Intel, 30 MB. macOS asks you to allow it the first
          time: <a href="#install" sx={{ color: ed.clay }}>how to open it</a>.
        </Small>
      </header>

      {/* Wider than the text, because it is a window */}
      <section ref={demo} id="try" tabIndex={-1} aria-label="Try And Then in this page" sx={{ mt: [4, 5], scrollMarginTop: `16px`, "&, &:focus, &:focus-visible": { outline: `none` }, width: [`100%`, `min(1120px, calc(100vw - 72px))`], ml: [0, `calc(50% - min(1120px, 100vw - 72px) / 2)`] }}>
        <p sx={{ fontSize: `18px`, lineHeight: 1.6, m: 0, mb: 3, maxWidth: `68ch` }}>
          This is the app, copied into the page. Three unfinished pieces are inside. Type in them, press things, break them.
        </p>
        <Simulator control={sim} />
        <Small>
          The answers, drawings, reels and story notes were made by the app with Claude for these three pieces and recorded,
          so they come faster here than in life. What you type stays in this page and is gone when you leave.
        </Small>
        <div sx={{ mt: 4, display: `flex`, flexWrap: `wrap`, alignItems: `center`, gap: `0.75rem 1.5rem` }}>
          <Download />
          <span sx={{ fontSize: `17px` }}>In the app it reads your own words, with your own Claude or Codex account.</span>
        </div>
      </section>

      <Part>
        <H2>You write. It reads along.</H2>
        <P>
          Most writing tools with AI race you to the end of the paragraph. This one waits. When you want a second pair of
          eyes on the passage you are in, press a key. The answer comes on a card, and the card goes away again. Nothing
          goes into your draft unless you put it there.
        </P>
        <Rows rows={reading} run={run} />
      </Part>

      <Part>
        <H2>Your story, as a comic strip with one panel missing</H2>
        <P>
          Panels are drawn from what is on the page, never from what might come next. The last one is always empty,
          because that one is yours.
        </P>
        <Strip />
        <Rows rows={drawing} run={run} />
      </Part>

      <Part>
        <H2>It remembers who is in the story</H2>
        <P>
          As you write, the app keeps track of what the piece holds. You never fill in a form. It keeps what you wrote
          apart from what it guessed, and only you can turn a guess into a fact.
        </P>
        <Rows rows={story} run={run} />
      </Part>

      <Part>
        <H2>A page you have written on before</H2>
        <P>The app around it is quiet and modern. The page can be the one you remember, and you can change it at any time.</P>
        <Rows rows={writing} run={run} />
      </Part>

      <Part>
        <H2>Nothing gets lost, not even the half-finished ones</H2>
        <Rows rows={keeping} run={run} />
      </Part>

      <Part>
        <H2>Other agents can work in the margin</H2>
        <P>
          Claude Code, Codex and any other MCP client can read along, leave notes, propose edits, point at a passage, add
          to the story as guesses and bring their own artwork. None of them needs to control your screen, and none can
          write into the draft. A proposal waits in the margin until you accept it. <button type="button" onClick={() => run("agent")} sx={{ font: `inherit`, border: 0, bg: `transparent`, p: 0, color: ed.clay, cursor: `pointer`, textDecoration: `underline`, textUnderlineOffset: `3px` }}>Watch one do it</button>.
        </P>
        <P>
          It goes the other way too: ask a connected agent something from inside the app and it answers on a card. For
          agents that do look at the screen, Agent View puts a label on every control.
        </P>
        <Pre>{`claude mcp add --scope user and-then -- "/Applications/And Then.app/Contents/MacOS/andthen-mcp"`}</Pre>
        <Small>
          There are 21 tools, a command line version of them, and hooks that run your own scripts when something happens, such as a
          reel being ready. See the <TextLink href={`${REPO}/blob/main/docs/AGENTS-GUIDE.md`}>guide for agents</TextLink>.
        </Small>
      </Part>

      <Part>
        <H2>See the real one</H2>
        <Demo />
      </Part>

      <Part>
        <H2>What leaves your Mac</H2>
        <P>
          There are no accounts and no analytics. When you use a lens, or the app draws a panel or reads the story, that
          passage and some of the text around it go to the model you chose, under your own account. You can turn off
          drawing and story reading in Settings. Everything else stays in files on your Mac.
        </P>
      </Part>

      <section id="install" sx={{ mt: [5, 6], scrollMarginTop: `80px` }}>
        <H2>Opening it the first time</H2>
        <ol sx={{ fontSize: `18px`, lineHeight: 1.7, pl: `1.3em`, mt: 0, mb: 4, maxWidth: `64ch`, "li + li": { mt: 2 } }}>
          <li>Open the download and drag <b>And Then</b> to Applications.</li>
          <li>
            Try to open it once. macOS will refuse, because the app is not notarized by Apple yet. Go to <b>System
            Settings › Privacy &amp; Security</b>, scroll down and click <b>Open Anyway</b>. You only do this once.
          </li>
          <li>
            For the lenses and drawings, install <TextLink href="https://code.claude.com/docs/en/setup">Claude Code</TextLink> and
            sign in with your own account, or choose Codex or a command of your own in Settings. Writing, snapshots and
            the dictionary work without any of it.
          </li>
        </ol>
        <Download />
        <Small>
          This is version 0.1, an early one. Google Drive sign-in needs your own OAuth client ID, so a synced folder is the
          simpler choice. Drawings sometimes get a face or a hand wrong. If something breaks,
          {` `}<TextLink href={`${REPO}/issues`}>tell me on GitHub</TextLink>.
        </Small>
        <Small>
          The headings on this page are set in <span sx={{ fontFamily: own, fontSize: `1.1em`, color: ed.ink }}>And Then</span>, the
          typeface drawn for the app. The code is under the MIT licence; the typeface and icon are not. And Then is an
          independent project, not made or endorsed by Anthropic, OpenAI or Apple.
        </Small>
      </section>
    </article>
    <Explore keys={["systems", "quecto", "writing"]} />
  </Layout>
  )
}

export default AndThenPage

export const Head: HeadFC = () => (
  <Seo
    title="And Then: a Mac writing app that listens"
    description="A free Mac writing app that never finishes your sentence. Ask for another point of view, a fact check or a question, and see your story drawn as a comic strip."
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
        operatingSystem: "macOS 14 or later",
        softwareVersion: "0.1.0",
        datePublished: "2026-12-28",
        downloadUrl: DMG,
        url: "https://adityakarnam.com/and-then/",
        image: "https://adityakarnam.com/and-then/og.png",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@type": "Person", name: "Aditya Karnam", url: "https://adityakarnam.com/" },
      })}
    </script>
  </Seo>
)
