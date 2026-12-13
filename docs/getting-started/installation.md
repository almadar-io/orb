<!-- Generated from the Orb site docs (/docs/getting-started/installation) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Installation

Install the orb CLI. It is one native binary with no runtime dependencies.

<a id="script"></a>

## macOS and Linux

```bash
curl -fsSL https://orb.almadar.io/install.sh | sh
```

The script detects your platform, downloads the matching binary and adds it to your `PATH`. Open a new terminal afterwards.

<a id="npm"></a>

## Any platform, with npm

<a id="verify"></a>

## Check the install

```bash
orb --version
orb list --global
```

<a id="engines"></a>

## Verification engines (optional)

`orb verify` checks programs in-process by default. To also check them in the JavaScript runtime and in the compiled app, install the two engines once:

```bash
orb engines install --global
```

This downloads a headless Chromium for the browser checks. Add `--no-browsers` to skip it.

<a id="editors"></a>

## Editor support

- **VS Code**: install the `almadar.orb` extension for `.lolo` syntax highlighting, completion and inline validation.
- **Zed**: install the Orb extension from `almadar-io/zed-orbital`.

Both use `orb complete` and `orb validate` under the hood, so they always agree with the CLI.

<a id="next"></a>

## Next

Write your first program in the [quickstart](../getting-started/quickstart.md).

---

← [Introduction](../getting-started/introduction.md) · [Quickstart](../getting-started/quickstart.md) → · [Read this page on the site](https://orb.almadar.io/docs/getting-started/installation)
