#!/bin/sh
# Install the Fahh terminal agent (Linux and macOS).
#   curl -fsSL https://arnav1771.github.io/fahh-agent/install.sh | sh
# It installs Fahh Editor (the agent ships inside it) and puts two commands on your PATH:
#   fahh          the editor and the 'fahh agent' command
#   fahh-agent    the terminal agent directly
# Options (environment): FAHH_BIN_DIR (default ~/.local/bin), FAHH_VERSION (default: latest release).
set -eu

REPO="Arnav1771/fahh-ide"
BIN="${FAHH_BIN_DIR:-$HOME/.local/bin}"
say() { printf '%s\n' "$*"; }
die() { printf 'fahh install: %s\n' "$*" >&2; exit 1; }
need() { command -v "$1" >/dev/null 2>&1 || die "$1 is required"; }
need curl

if [ -n "${FAHH_VERSION:-}" ]; then
  API="https://api.github.com/repos/$REPO/releases/tags/${FAHH_VERSION}"
else
  API="https://api.github.com/repos/$REPO/releases/latest"
fi
RELEASE=$(curl -fsSL "$API") || die "could not read the release list from GitHub"
asset() { printf '%s' "$RELEASE" | grep -o '"browser_download_url": *"[^"]*"' | sed 's/.*: *"//; s/"$//' | grep -E "$1" | head -1; }

OS=$(uname -s); ARCH=$(uname -m)
mkdir -p "$BIN"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT

wrapper() { # wrapper <name> <target...>
  name=$1; shift
  printf '#!/bin/sh\nexec %s "$@"\n' "$*" > "$BIN/$name"
  chmod +x "$BIN/$name"
}

case "$OS" in
  Linux)
    case "$ARCH" in x86_64|amd64) ;; *) die "no Linux build for $ARCH yet (only x86_64)";; esac
    URL=$(asset '_amd64\.AppImage$') || true
    [ -n "$URL" ] || die "no AppImage in that release"
    say "Downloading $(basename "$URL") ..."
    curl -fL --progress-bar -o "$TMP/fahh.AppImage" "$URL"
    chmod +x "$TMP/fahh.AppImage"
    mv -f "$TMP/fahh.AppImage" "$BIN/fahh-editor.AppImage"
    # No FUSE (containers, WSL)? The AppImage can unpack itself and run.
    wrapper fahh "env APPIMAGE_EXTRACT_AND_RUN=1 \"$BIN/fahh-editor.AppImage\""
    wrapper fahh-agent "env APPIMAGE_EXTRACT_AND_RUN=1 \"$BIN/fahh-editor.AppImage\" agent"
    ;;
  Darwin)
    case "$ARCH" in arm64|aarch64) PAT='_aarch64\.dmg$' ;; *) PAT='_x64\.dmg$' ;; esac
    URL=$(asset "$PAT") || true
    [ -n "$URL" ] || die "no macOS disk image in that release"
    say "Downloading $(basename "$URL") ..."
    curl -fL --progress-bar -o "$TMP/fahh.dmg" "$URL"
    MNT=$(hdiutil attach -nobrowse -readonly "$TMP/fahh.dmg" | sed -n 's#.*\(/Volumes/.*\)$#\1#p' | tail -1)
    [ -n "$MNT" ] || die "could not open the disk image"
    APP=$(find "$MNT" -maxdepth 1 -name '*.app' | head -1)
    [ -n "$APP" ] || { hdiutil detach -quiet "$MNT" || true; die "no app inside the disk image"; }
    DEST="$HOME/Applications"; mkdir -p "$DEST"
    rm -rf "$DEST/$(basename "$APP")"; cp -R "$APP" "$DEST/"
    hdiutil detach -quiet "$MNT" || true
    xattr -dr com.apple.quarantine "$DEST/$(basename "$APP")" 2>/dev/null || true
    EXENAME=$(/usr/libexec/PlistBuddy -c "Print :CFBundleExecutable" "$DEST/$(basename "$APP")/Contents/Info.plist" 2>/dev/null || true)
    EXE="$DEST/$(basename "$APP")/Contents/MacOS/${EXENAME:-fahh-editor}"
    [ -x "$EXE" ] || die "could not find the app program at $EXE"
    wrapper fahh "\"$EXE\""
    wrapper fahh-agent "\"$EXE\" agent"
    ;;
  *) die "this script is for Linux and macOS; on Windows use install.ps1" ;;
esac

say ""
say "Installed: $BIN/fahh and $BIN/fahh-agent"
case ":$PATH:" in *":$BIN:"*) ;; *) say "Add this to your shell profile, then open a new terminal:"; say "  export PATH=\"$BIN:\$PATH\"";; esac
say "Try it:  fahh-agent      (also: fahh agent)"
say "Add a provider key first (for example GROQ_API_KEY) - see https://arnav1771.github.io/fahh-agent/"
