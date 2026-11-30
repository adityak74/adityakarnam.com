/** @jsx jsx */
import * as React from "react"
import { jsx } from "theme-ui"

/**
 * Page-by-page preview of a PDF, rendered from pre-built page images so it
 * works on phones too (mobile browsers do not render PDFs inside iframes).
 * Swipe or scroll horizontally, or use the buttons / arrow keys.
 */
type Props = {
  /** Folder under /static holding page-01.webp … page-NN.webp */
  base: string
  pages: number
  title: string
  pdfUrl: string
}

const ink = "#141413"
const hair = "#E3E0D8"
const panel = "#F3F1EB"
const clay = "#C2522D"
const mono = "'JetBrains Mono', 'IBM Plex Mono', SFMono-Regular, Consolas, monospace"

const pad = (n: number) => String(n).padStart(2, "0")

const PdfPagePreview = ({ base, pages, title, pdfUrl }: Props) => {
  const track = React.useRef<HTMLDivElement>(null)
  const [current, setCurrent] = React.useState(1)

  const go = (page: number) => {
    const el = track.current
    if (!el) return
    const target = Math.min(pages, Math.max(1, page))
    el.scrollTo({ left: (target - 1) * el.clientWidth, behavior: "smooth" })
  }

  const onScroll = () => {
    const el = track.current
    if (!el || el.clientWidth === 0) return
    setCurrent(Math.round(el.scrollLeft / el.clientWidth) + 1)
  }

  const onKey = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      go(current + 1)
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      go(current - 1)
    }
  }

  const button = {
    fontFamily: mono,
    fontSize: `13px`,
    border: `1px solid ${hair}`,
    background: `#fff`,
    color: ink,
    borderRadius: `2px`,
    px: 3,
    py: `6px`,
    cursor: `pointer`,
    "&:disabled": { opacity: 0.35, cursor: `default` },
    "&:focus-visible": { outline: `2px solid ${clay}`, outlineOffset: `2px` },
  }

  return (
    <figure
      sx={{ m: 0, my: 4, border: `1px solid ${hair}`, background: panel, borderRadius: `2px` }}
      aria-label={`${title}: page preview`}
    >
      <div
        ref={track}
        onScroll={onScroll}
        onKeyDown={onKey}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title}, page ${current} of ${pages}`}
        sx={{
          display: `flex`,
          overflowX: `auto`,
          scrollSnapType: `x mandatory`,
          scrollbarWidth: `none`,
          "&::-webkit-scrollbar": { display: `none` },
          "&:focus-visible": { outline: `2px solid ${clay}`, outlineOffset: `-2px` },
        }}
      >
        {Array.from({ length: pages }, (_, i) => (
          <div
            key={i}
            sx={{ flex: `0 0 100%`, scrollSnapAlign: `start`, display: `flex`, justifyContent: `center`, p: [2, 3] }}
          >
            <img
              src={`${base}/page-${pad(i + 1)}.webp`}
              alt={`${title}, page ${i + 1}`}
              width={900}
              height={1165}
              loading={i < 2 ? "eager" : "lazy"}
              decoding="async"
              sx={{
                display: `block`,
                width: `100%`,
                maxWidth: `620px`,
                height: `auto`,
                background: `#fff`,
                boxShadow: `0 1px 3px rgba(20,20,19,0.12), 0 8px 24px rgba(20,20,19,0.08)`,
              }}
            />
          </div>
        ))}
      </div>
      <figcaption
        sx={{
          display: `flex`,
          alignItems: `center`,
          justifyContent: `space-between`,
          gap: 2,
          flexWrap: `wrap`,
          borderTop: `1px solid ${hair}`,
          px: [2, 3],
          py: 2,
          fontFamily: mono,
          fontSize: `13px`,
          color: ink,
        }}
      >
        <div sx={{ display: `flex`, gap: 2 }}>
          <button type="button" sx={button} onClick={() => go(current - 1)} disabled={current <= 1} aria-label="Previous page">
            ← Prev
          </button>
          <button type="button" sx={button} onClick={() => go(current + 1)} disabled={current >= pages} aria-label="Next page">
            Next →
          </button>
        </div>
        <span aria-live="polite">
          Page {current} / {pages}
        </span>
        <a href={pdfUrl} download sx={{ color: clay, textDecoration: `none` }}>
          Download PDF
        </a>
      </figcaption>
    </figure>
  )
}

export default PdfPagePreview
