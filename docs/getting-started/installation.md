<!-- Generated from the Orb site docs (/docs/getting-started/installation) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Installation

Install the orb CLI. It is one native binary with no runtime dependencies.

The `orb` command is a native binary built from Rust. It validates, verifies, compiles and serves programs. The installer also puts the standard library (`@almadar/std`) in your user store at `~/.orb`, so `uses ... from "std/behaviors/..."` resolves out of the box.

<a id="script"></a>

## macOS and Linux

```bash
curl -fsSL https://orb.almadar.io/install.sh | sh
```

The script detects your platform, downloads the matching binary and adds it to your `PATH`. Open a new terminal afterwards.

<a id="npm"></a>

## Any platform, with npm

```bash
npm install -g @almadar/orb
```

`pnpm add -g @almadar/orb` works too. The package is a thin wrapper: its postinstall step downloads the native binary for your platform and installs the standard library. Both `orb` and `orbital` (the same binary) end up on your `PATH`. On Windows, use Docker for now (next section).

<a id="windows"></a>

## Windows, with Docker

On Windows, `orb validate` in version 19.8 stops with the error "os/path-relative: the paths are on different roots". The fix comes with the next release. Until then, run orb in Docker Desktop. Save this as `Dockerfile` in an empty folder:

```dockerfile
FROM node:22
RUN npm install -g @almadar/orb
WORKDIR /app
ENTRYPOINT ["orb"]
```

Build it once, in that folder:

```powershell
docker build -t orb .
```

Then open PowerShell in the folder that holds your `.lolo` file. The first line validates it, the second serves it at `http://localhost:3030` until you press Ctrl+C:

```powershell
docker run --rm -v "${PWD}:/app" orb validate counter.lolo
docker run --rm -it --init -p 3030:3030 -v "${PWD}:/app" orb serve counter.lolo --host 0.0.0.0
```

<a id="verify"></a>

## Check the install

```bash
orb --version
orb list --global
```

The second command lists what `orb` installed: the language data (`@almadar/core`), the standard library (`@almadar/std`), the language packs, the TypeScript shell and `orb-desktop`, each marked `ok` when it loads.

<a id="engines"></a>

## Verification engines (optional)

`orb verify` checks programs in-process by default. To also check them in the JavaScript runtime and in the compiled app, install the two engines once:

```bash
orb engines install --global
```

This downloads a headless Chromium for the browser checks. Add `--no-browsers` to skip it.

<a id="editors"></a>

## Editor support

No editor extension is published yet. Any editor can call `orb complete` for completion and `orb validate` for checks; both answer exactly as they do on the command line.

<a id="next"></a>

## Next

Write your first program in the [quickstart](../getting-started/quickstart.md).

---

← [Introduction](../getting-started/introduction.md) · [Quickstart](../getting-started/quickstart.md) → · [Read this page on the site](https://orb.almadar.io/docs/getting-started/installation)
