# templates/almadar-shell/packages/client

This folder is the client package of the `almadar-shell` template. The Rust generator copies it into a generated web project. It is a small, fixed React app that holds no program of its own: it boots the WebAssembly kernel, loads the program the server names, and hands everything to the renderer. It also holds the prerender scripts for static sites, a push-notification worker and a desktop sign-in page.

## Where it sits

```mermaid
flowchart LR
  main[main.tsx]
  app[App.tsx]
  kh[kernel-host.ts]
  cp[client-program.ts]
  auth[features/auth]
  main --> app
  kh --> app
  cp --> app
  auth --> app
```

Arrows point from a file to the file that uses it. [`main.tsx`](src/main.tsx.md) reads the manifest and mounts [`App.tsx`](src/App.tsx.md). The app imports the kernel loader, the program loader, the locale module and the auth feature (stated in its import list). The packages it renders with are `@almadar/shell-web` (the renderer) and `@almadar/shell-runtime` (transports and loaders), and types come from `@almadar/core`. The [crate index](../../../../index.md) shows how the template relates to the generator that copies it.

## What it does, in plain terms

At boot, [`main.tsx`](src/main.tsx.md) reads `client.json`, the client manifest, while the program's theme CSS loads. The manifest carries the locale, text direction, themes and language data, so one build of the client serves every program. It starts loading the program ([`client-program.ts`](src/client-program.ts.md)) and the kernel ([`kernel-host.ts`](src/kernel-host.ts.md)) and then mounts the app.

[`App.tsx`](src/App.tsx.md) renders the program through the renderer on the wasm kernel. Events travel to the server's kernel over a path ending in `api/orbitals`. The [locale module](src/locale.tsx.md) picks the locale from the path or the program, and the [auth feature](src/features/auth/index.ts.md) provides sign-in on top of the renderer's auth provider.

For static sites, the scripts in [`scripts/`](scripts/prerender.mjs.md) turn the compiler's `routes.json` into one HTML document per public route, plus `sitemap.xml` and `robots.txt`.

## Key concepts

- **Client manifest.** The `client.json` file the server hands the client at startup. It makes the client program-independent ([`main.tsx`](src/main.tsx.md)).
- **Client program.** The resolved program fetched at boot from the path the manifest names, cached in one promise ([`client-program.ts`](src/client-program.ts.md)).
- **Prerender.** Visiting each static route in a headless browser and saving its HTML ([`prerender.mjs`](scripts/prerender.mjs.md)).
- **App shell.** The untouched build kept as `app-shell.html`, which the host serves as the single-page fallback ([`route-documents.mjs`](scripts/route-documents.mjs.md)).
- **Persona switcher.** A development-only control that shows only when the page signs in on the Auth emulator ([`PersonaSwitcher.tsx`](src/features/auth/components/PersonaSwitcher.tsx.md)).
- **Loopback sign-in.** The desktop host's sign-in flow in which tokens are form-POSTed to a local address and never put in a URL ([`native-sign-in.ts`](src/native-sign-in.ts.md)).
- **Template marker.** A placeholder the compiler replaces when it writes the project ([`pages/index.ts`](src/pages/index.ts.md)).

## How the code is organised

| Path | What it holds |
|---|---|
| [`src/main.tsx`](src/main.tsx.md), [`src/App.tsx`](src/App.tsx.md) | Boot and the root component. |
| [`src/kernel-host.ts`](src/kernel-host.ts.md), [`src/client-program.ts`](src/client-program.ts.md), [`src/locale.tsx`](src/locale.tsx.md) | Kernel loader, program loader and locale choice. |
| [`src/config/auth.ts`](src/config/auth.ts.md) | Sign-in configuration from a served file or Vite variables. |
| [`src/features/auth/`](src/features/auth/index.ts.md) | [`AuthContext.tsx`](src/features/auth/AuthContext.tsx.md), [`Login.tsx`](src/features/auth/components/Login.tsx.md), [`UserProfile.tsx`](src/features/auth/components/UserProfile.tsx.md), [`types.ts`](src/features/auth/types.ts.md). |
| [`src/pages/index.ts`](src/pages/index.ts.md) | A placeholder the compiler overwrites with generated page exports. |
| [`src/native-sign-in.ts`](src/native-sign-in.ts.md) | The script behind `native-sign-in.html`. |
| [`scripts/`](scripts/prerender.mjs.md) | [`prerender.mjs`](scripts/prerender.mjs.md), [`route-documents.mjs`](scripts/route-documents.mjs.md), [`prerender-lib.mjs`](scripts/prerender-lib.mjs.md) and their tests. |
| [`push-worker/`](push-worker/orbital-push-sw.ts.md) | A service worker that shows web push messages as notifications. |
| [`vite.config.ts`](vite.config.ts.md), [`tailwind.config.js`](tailwind.config.js.md), [`postcss.config.js`](postcss.config.js.md) | Build and style setup. |

## Reading order

1. [`src/main.tsx`](src/main.tsx.md), to see the boot sequence.
2. [`src/kernel-host.ts`](src/kernel-host.ts.md) and [`src/client-program.ts`](src/client-program.ts.md), for the two things loaded at boot.
3. [`src/App.tsx`](src/App.tsx.md), to see the renderer and the transport wired together.
4. [`src/locale.tsx`](src/locale.tsx.md), for how a route picks its language.
5. [`src/features/auth/index.ts`](src/features/auth/index.ts.md), for sign-in.
6. [`scripts/route-documents.mjs`](scripts/route-documents.mjs.md), then [`scripts/prerender.mjs`](scripts/prerender.mjs.md), for static output.

## For contributors

**Nothing here belongs to one program.** [`App.tsx`](src/App.tsx.md) says locale, direction, themes and language data come from the manifest. Do not add program-specific code to the client. Behavior belongs in the program, and the kernel runs it.

**Generated parts stay generated.** [`src/pages/index.ts`](src/pages/index.ts.md) is overwritten by the compiler, so do not edit it by hand. Change the generator or the program instead.

**Template changes reach every generated app.** The Rust generator copies this folder into new projects, so a change here changes what each new project starts with. The app's own auth, locale and kernel files are the place for shared client behavior.

**Tests.** The prerender helpers have vitest tests beside them: [`prerender-lib.test.mjs`](scripts/prerender-lib.test.mjs.md), [`prerender-snapshot.test.mjs`](scripts/prerender-snapshot.test.mjs.md) and [`route-documents.test.mjs`](scripts/route-documents.test.mjs.md). Each positive case has a control case. Redirect targets in sign-in are checked against a leading-slash pattern, so keep that guard when changing [`Login.tsx`](src/features/auth/components/Login.tsx.md).
