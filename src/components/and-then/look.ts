import { ed } from "../world-model/pages-systems-stack-now/editorial"

export const DMG = "https://github.com/adityak74/and-then/releases/latest/download/And-Then.dmg"
// The Windows file name carries its version, so this names the release instead of "latest": a release for the Mac alone would break it.
export const WINDOWS = "https://github.com/adityak74/and-then/releases/download/v0.1.4/And-Then-0.1.4-windows-x64-setup.exe"
export const REPO = "https://github.com/adityak74/and-then"
export const own = `"And Then", ${ed.serif}`
export const LINE = 30

export type Paper = { id: string; name: string; font: string; size: number; page: string; ink: string; caret: string; radius: number; pad: string; image?: string; shadow?: string }

const ruled = (rule: string) => `repeating-linear-gradient(transparent 0 ${LINE - 1}px, ${rule} ${LINE - 1}px ${LINE}px)`

// The five pages of the app. Values follow Sources/AndThen/Paper.swift in the and-then repo.
export const papers: Paper[] = [
  { id: "office", name: "Word Processor", font: own, size: 19, page: "#fff", ink: "#141414", caret: ed.blue, radius: 2, pad: "36px 32px 36px 40px" },
  { id: "exercisebook", name: "Exercise Book", font: "Noteworthy, 'Segoe Print', 'Bradley Hand', cursive", size: 19, page: "#FCFDFF", ink: "#1D2B50", caret: "#1D2B50", radius: 6, pad: "30px 24px 30px 58px", image: `linear-gradient(90deg, transparent 44px, #EE8286 44px 45px, transparent 45px), ${ruled("#BCD3E8")}` },
  { id: "bluescreen", name: "Blue Screen", font: "Menlo, Consolas, monospace", size: 16, page: "#1022A6", ink: "#D5D9E6", caret: "#fff", radius: 12, pad: "34px 32px 34px 40px" },
  { id: "typewriter", name: "Typewriter", font: "Courier, 'Courier New', monospace", size: 18, page: "#F8F8F5", ink: "#1C1C22", caret: "#1C1C22", radius: 2, pad: "40px 36px 40px 42px" },
  { id: "onebit", name: "One Bit", font: "Geneva, Verdana, sans-serif", size: 16, page: "#fff", ink: "#000", caret: "#000", radius: 0, pad: "34px 32px 34px 40px", shadow: "0 0 0 1px #000, 4px 4px 0 1px #000" },
]
