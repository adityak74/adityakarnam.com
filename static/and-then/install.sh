#!/bin/sh
# Installs And Then, a writing app, on a Mac: https://adityakarnam.com/and-then/
#
#   curl -fsSL https://adityakarnam.com/and-then/install.sh | sh
#
# It downloads the latest release from GitHub, checks it against the published
# checksum, copies the app to Applications and opens it. It never asks for your
# password. The app is not notarized by Apple.
#
# ANDTHEN_DIR   install somewhere else
# ANDTHEN_OPEN  set to 0 to not open the app afterwards

set -eu

say() { printf '%s\n' "$*"; }
fail() { printf '%s\n' "$*" >&2; exit 1; }

# Everything is in a function, so a download cut off halfway runs nothing.
main() {
  release="https://github.com/adityak74/and-then/releases/latest/download"

  [ "$(uname -s)" = Darwin ] || fail "And Then needs a Mac."
  [ "$(sw_vers -productVersion | cut -d. -f1)" -ge 14 ] || fail "And Then needs macOS 14 or later. This Mac has $(sw_vers -productVersion)."

  if [ -n "${ANDTHEN_DIR:-}" ]; then folder=$ANDTHEN_DIR
  elif [ -w /Applications ]; then folder=/Applications
  else folder="$HOME/Applications"
  fi
  mkdir -p "$folder"
  app="$folder/And Then.app"
  if pgrep -f "^$app/Contents/MacOS/AndThen" >/dev/null 2>&1; then
    fail "And Then is open. Quit it, then run this again. Your writing is saved."
  fi

  work=$(mktemp -d "${TMPDIR:-/tmp}/andthen.XXXXXX")
  new="$folder/.And Then.new.$$"
  old="$folder/.And Then.old.$$"
  trap 'hdiutil detach -quiet "$work/disk" 2>/dev/null || true
        if [ -d "$old" ] && [ ! -d "$app" ]; then mv "$old" "$app"; fi
        rm -rf "$work" "$new" "$old"' EXIT
  trap 'exit 1' HUP INT TERM

  say "Downloading And Then (about 30 MB)"
  curl -fL --progress-bar --proto '=https' --proto-redir '=https' -o "$work/And-Then.dmg" "$release/And-Then.dmg" || fail "The download failed. Check your connection and try again."
  curl -fsSL --proto '=https' --proto-redir '=https' -o "$work/And-Then.dmg.sha256" "$release/And-Then.dmg.sha256" || fail "The checksum could not be downloaded. Nothing was installed."
  (cd "$work" && shasum -a 256 -c And-Then.dmg.sha256 >/dev/null 2>&1) || fail "The download does not match its checksum. Nothing was installed."

  say "Installing in $folder"
  hdiutil attach -quiet -nobrowse -readonly -mountpoint "$work/disk" "$work/And-Then.dmg" || fail "The download could not be opened. Nothing was installed."
  ditto "$work/disk/And Then.app" "$new"
  codesign --verify --strict --deep "$new" 2>/dev/null || fail "The app is damaged. Nothing was installed."

  # Swap in one step. If anything goes wrong, the old copy is put back.
  if [ -e "$app" ]; then mv "$app" "$old"; fi
  mv "$new" "$app"

  if [ "${ANDTHEN_OPEN:-1}" != 0 ]; then open "$app"; fi
  say "Done. And Then is in $folder."
}

main "$@"
