#!/bin/sh
# Orb CLI Installer
# https://orb.almadar.io
#
# Usage:
#   curl -fsSL https://orb.almadar.io/install.sh | sh
#   curl -fsSL https://orb.almadar.io/install.sh | sh -s -- --version v1.0.0
#
# Environment variables:
#   ORB_INSTALL_DIR - Installation directory (default: ~/.orb/bin)
#   ORB_VERSION     - Version to install (default: latest)

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
INSTALL_DIR="${ORB_INSTALL_DIR:-$HOME/.orb/bin}"
VERSION="${ORB_VERSION:-latest}"
GITHUB_REPO="almadar-io/orb"

# Parse arguments
while [ $# -gt 0 ]; do
  case "$1" in
    --version)
      VERSION="$2"
      shift 2
      ;;
    --install-dir)
      INSTALL_DIR="$2"
      shift 2
      ;;
    --help)
      echo "Orb CLI Installer"
      echo ""
      echo "Usage: install.sh [options]"
      echo ""
      echo "Options:"
      echo "  --version <version>     Version to install (default: latest)"
      echo "  --install-dir <dir>     Installation directory (default: ~/.orb/bin)"
      echo "  --help                  Show this help message"
      exit 0
      ;;
    *)
      echo "Unknown option: $1"
      exit 1
      ;;
  esac
done

# Detect platform
detect_platform() {
  OS="$(uname -s)"
  ARCH="$(uname -m)"

  case "$OS" in
    Linux*)
      PLATFORM="linux"
      ;;
    Darwin*)
      PLATFORM="darwin"
      ;;
    MINGW*|MSYS*|CYGWIN*)
      PLATFORM="windows"
      ;;
    *)
      echo "${RED}Unsupported operating system: $OS${NC}"
      exit 1
      ;;
  esac

  case "$ARCH" in
    x86_64|amd64)
      ARCH="x64"
      ;;
    arm64|aarch64)
      ARCH="arm64"
      ;;
    *)
      echo "${RED}Unsupported architecture: $ARCH${NC}"
      exit 1
      ;;
  esac

  echo "${PLATFORM}-${ARCH}"
}

# The newest CLI release tag (`v<semver>`) that carries the file $1, from a
# GitHub releases list on stdin. A platform may follow the others, so the newest
# release need not have its file; the repo also carries `studio-v*` releases.
pick_cli_tag() {
  tr '{}[],' '\n\n\n\n\n' | awk -F'"' -v want="$1" '
    $2 == "tag_name" { tag = $4 }
    $2 == "name" && $4 == want && tag ~ /^v[0-9]/ { print tag; exit }
  '
}

# Get latest version from GitHub
get_latest_version() {
  if command -v curl > /dev/null 2>&1; then
    curl -fsSL "https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100" | pick_cli_tag "$1"
  elif command -v wget > /dev/null 2>&1; then
    wget -qO- "https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100" | pick_cli_tag "$1"
  else
    echo "${RED}Error: curl or wget is required${NC}" >&2
    exit 1
  fi
}

# Install via npm (fallback when binary release is not available)
install_via_npm() {
  echo "Falling back to npm installation..."
  echo ""

  # Check for Node.js
  if ! command -v node > /dev/null 2>&1; then
    echo "${YELLOW}Node.js is not installed.${NC}"
    echo ""
    echo "Install Node.js first, then run:"
    echo "  ${GREEN}npm install -g @almadar/orb${NC}"
    echo ""
    echo "Quick install options:"
    echo "  macOS:   brew install node"
    echo "  Ubuntu:  sudo apt install nodejs npm"
    echo "  Any:     curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash"
    echo "           nvm install 22"
    exit 1
  fi

  NODE_VERSION=$(node --version)
  echo "Found Node.js ${NODE_VERSION}"

  # Check for npm
  if ! command -v npm > /dev/null 2>&1; then
    echo "${RED}npm not found. Install npm and try again.${NC}"
    exit 1
  fi

  echo "Installing @almadar/orb via npm..."
  npm install -g @almadar/orb

  if command -v orb > /dev/null 2>&1; then
    echo ""
    echo "${GREEN}Orb CLI installed successfully via npm!${NC}"
    orb --version 2>/dev/null || true
  else
    echo ""
    echo "${RED}Installation completed but 'orb' command not found in PATH.${NC}"
    echo "Try: npx @almadar/orb --help"
  fi
}

# The major number of a version or tag (`v20.0.0` -> 20); empty when it is not one.
major_of() {
  echo "$1" | sed -nE 's/^v?([0-9]+)\..*/\1/p'
}

# The `version` a package in the store ($HOME/.orb) states; empty when it is not installed.
store_version() {
  sed -nE 's/^ *"version": *"([^"]+)".*/\1/p' "$HOME/.orb/node_modules/@almadar/$1/package.json" 2>/dev/null | head -n 1
}

# Orb 20 cannot read the language packages of Orb 19 and older (@almadar/std below 18), so it cannot
# update them in place: they are moved to $OLD_STORE, never deleted, and Orb is installed fresh.
set_old_store_aside() {
  OLD_STORE=""
  NEW_MAJOR=$(major_of "$1")
  OLD_MAJOR=$(major_of "$(store_version std)")
  if [ -z "$NEW_MAJOR" ] || [ -z "$OLD_MAJOR" ] || [ "$NEW_MAJOR" -lt 20 ] || [ "$OLD_MAJOR" -ge 18 ]; then
    return 0
  fi
  OLD_ORB=$(store_version "orb-${PLATFORM_ARCH}")
  OLD_STORE="$HOME/.orb/old-${OLD_ORB:-orb}"
  if [ -e "$OLD_STORE" ]; then OLD_STORE="$OLD_STORE-$(date +%s)"; fi
  echo "Found an older Orb ${OLD_ORB}. Its packages are moved to ${OLD_STORE}."
  mkdir -p "$OLD_STORE"
  mv "$HOME/.orb/node_modules" "$OLD_STORE/node_modules"
  if [ -f "$HOME/.orb/orb.lock.json" ]; then mv "$HOME/.orb/orb.lock.json" "$OLD_STORE/orb.lock.json"; fi
}

# The install failed: what it wrote is removed and the older Orb is back as it was.
put_old_store_back() {
  rm -rf "$HOME/.orb/node_modules" "$HOME/.orb/orb.lock.json"
  mv "$OLD_STORE/node_modules" "$HOME/.orb/node_modules"
  if [ -f "$OLD_STORE/orb.lock.json" ]; then mv "$OLD_STORE/orb.lock.json" "$HOME/.orb/orb.lock.json"; fi
  rmdir "$OLD_STORE"
}

# Install again, with the orb $1, what the older store held beside the packages every install has.
# A program's own package per platform comes with the program.
add_old_packages() {
  for dir in "$OLD_STORE"/node_modules/@*/* "$OLD_STORE"/node_modules/[!.@]*; do
    if [ ! -f "$dir/package.json" ] || [ -L "$dir" ]; then continue; fi
    name=${dir#"$OLD_STORE/node_modules/"}
    case "$name" in *-darwin-arm64|*-darwin-x64|*-linux-arm64|*-linux-x64|*-windows-x64) continue ;; esac
    if [ -e "$HOME/.orb/node_modules/$name" ]; then continue; fi
    echo "Adding $name again..."
    "$1" add "$name" --global || printf '%b\n' "${YELLOW}$name could not be added; try 'orb add $name --global' later.${NC}"
  done
}

# Download and install
install() {
  PLATFORM_ARCH=$(detect_platform)
  # detect_platform runs in a subshell, so PLATFORM is read back from its answer.
  PLATFORM=${PLATFORM_ARCH%-*}
  if [ "$PLATFORM" = "windows" ]; then
    FILENAME="orb-${PLATFORM_ARCH}.zip"
  else
    FILENAME="orb-${PLATFORM_ARCH}.tar.gz"
  fi

  echo "${BLUE}Orb CLI Installer${NC}"
  echo ""

  # Get version
  if [ "$VERSION" = "latest" ]; then
    echo "Fetching latest version..."
    VERSION=$(get_latest_version "$FILENAME")
    if [ -z "$VERSION" ]; then
      echo "${RED}Failed to find an orb release that carries ${FILENAME}${NC}"
      exit 1
    fi
  fi

  echo "Platform: ${PLATFORM_ARCH}"
  echo "Version: ${VERSION}"
  echo "Install directory: ${INSTALL_DIR}"
  echo ""

  # Construct download URL
  DOWNLOAD_URL="https://github.com/${GITHUB_REPO}/releases/download/${VERSION}/${FILENAME}"

  # Create temp directory
  TMP_DIR=$(mktemp -d)
  trap "rm -rf $TMP_DIR" EXIT

  # Download
  echo "Downloading ${FILENAME}..."
  if command -v curl > /dev/null 2>&1; then
    curl -fsSL "$DOWNLOAD_URL" -o "$TMP_DIR/$FILENAME"
  elif command -v wget > /dev/null 2>&1; then
    wget -q "$DOWNLOAD_URL" -O "$TMP_DIR/$FILENAME"
  fi

  if [ ! -f "$TMP_DIR/$FILENAME" ]; then
    echo "${YELLOW}Binary release not available for ${PLATFORM_ARCH}${NC}"
    echo ""
    install_via_npm
    return
  fi

  # Extract
  echo "Extracting..."
  cd "$TMP_DIR"
  if [ "$PLATFORM" = "windows" ]; then
    unzip -q "$FILENAME"
  else
    tar -xzf "$FILENAME"
  fi

  # Install the binary
  echo "Installing to ${INSTALL_DIR}..."
  mkdir -p "$INSTALL_DIR"

  if [ "$PLATFORM" = "windows" ]; then
    mv orb.exe "$INSTALL_DIR/"
  else
    # The store (~/.orb) holds the one orb binary, as @almadar/orb-<platform>;
    # `orb update --global` installs it there with the language, and bin/orb
    # points at it, so an update replaces the only copy.
    chmod +x orb
    STORE_ORB="$HOME/.orb/node_modules/@almadar/orb-${PLATFORM_ARCH}/orb"
    rm -f "$INSTALL_DIR/almadar"
    set_old_store_aside "$VERSION"
    if ./orb update --global && [ -x "$STORE_ORB" ]; then
      rm -f "$INSTALL_DIR/orb"
      ln -s "$STORE_ORB" "$INSTALL_DIR/orb"
      if [ -n "$OLD_STORE" ]; then
        add_old_packages "$STORE_ORB"
        echo "The older Orb is kept in ${OLD_STORE}; delete that folder when you no longer need it."
      fi
    elif [ -n "$OLD_STORE" ]; then
      put_old_store_back
      echo ""
      printf '%b\n' "${RED}Orb ${VERSION} could not be set up. Your older Orb is back as it was; run this installer again later.${NC}"
      exit 1
    else
      mv orb "$INSTALL_DIR/orb"
      echo ""
      echo "${YELLOW}Could not set the language up now; run 'orb update --global' to finish.${NC}"
    fi
  fi

  echo ""
  echo "${GREEN}Orb CLI installed successfully!${NC}"
  echo ""

  # Check if in PATH
  case ":$PATH:" in
    *":$INSTALL_DIR:"*)
      echo "Run 'orb --help' to get started."
      ;;
    *)
      echo "${YELLOW}Add the following to your shell profile (~/.bashrc, ~/.zshrc, etc.):${NC}"
      echo ""
      echo "  export PATH=\"\$PATH:$INSTALL_DIR\""
      echo ""
      echo "Then run 'orb --help' to get started."
      ;;
  esac
}

# ORB_INSTALL_SOURCE_ONLY=1 defines the functions without installing (the
# installer's tests; an env var because POSIX `.` passes no arguments).
[ "${ORB_INSTALL_SOURCE_ONLY:-0}" = 1 ] || install
