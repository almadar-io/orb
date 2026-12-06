## What this file is for
Lines: 1-37

This is the root React component of the generated web client. Its header says the resolved program renders through the renderer of the shell-web package on the WebAssembly kernel, events travel to the server's kernel over a path ending in api/orbitals, and nothing here belongs to a particular program: locale, direction, themes and language data come from a ClientManifest read at startup, so one build of the client serves every program.

The imports bring in React hooks, router components, types from the core package, transport helpers from shell-runtime, providers and the OrbPreview renderer from shell-web, and local modules for the program loader, authentication, the kernel loader and the locale. import type erases at compile time and only checks types.

Module-level constants follow. makeGpu is typed with NonNullable of an indexed type of KernelEngineHost, a type that reaches into another type's field and removes undefined, and makes a GpuHost from the loaded module so gpu asks run on WebGPU. makeCanvas3D and makeSceneCanvas return promises. SERVERLESS reads a Vite environment variable that is set to none for a static site that runs wholly in the browser. CLIENT_ROOT builds an absolute URL from the base URL, and a FetchSchemaLoader reads lazy pages' programs from under it.

## The KernelApp component
Lines: 39-79

KernelApp takes a programPath and returns a React element or null. It keeps the program and a failure in useState hooks, and loads the program in a useEffect keyed on the path, passing the setters as the success and failure callbacks of the promise. It reads auth, user, authority and signOut from the auth context, memoizes a sign-in ask with useMemo, and builds an accessToken callback with useCallback so its identity is stable.

The server base comes from serverBase once the program is loaded. Another effect registers push subscription and returns the cleanup function that registerHostPushSubscribe gives back. The HTTP transport is memoized on the base and the token function, and a second memo wraps it with register and unregister functions that report success, because the server booted with this program and serves no register route.

Rendering stops early in three cases: a failure is thrown so an error boundary can catch it, no program yet gives null, and for a served app an authority still pending gives null so a page does not ask the server as anonymous. Otherwise OrbPreview is rendered with a key of the user id, so a new user remounts the program, and props such as the schema, transport, loader, height, page path and sign-in callbacks. The conditional spread adds the transport only when a server exists.

```mermaid
flowchart LR
A[loadProgram] --> B[KernelApp]
C[useAuthContext] --> B
D[createHttpTransport] --> B
B --> E[OrbPreview]
```

## The App component
Lines: 81-112

AppProps holds one field, the ClientManifest. App memoizes a loader that loads the kernel with the manifest language. It builds theme props only when the manifest has themes, with a default theme and mode. The tree nests ThemeProvider, KernelEngineProvider with the GPU and canvas factories, AuthProvider, BrowserRouter and LocaleRoot. Inside, Routes sends the login path to Login and every other path to KernelApp. A fixed-position Box holds the PersonaSwitcher. Providers use React context so deep components read shared values without passing props.

```mermaid
flowchart LR
A[ThemeProvider] --> B[KernelEngineProvider]
B --> C[AuthProvider]
C --> D[BrowserRouter]
D --> E[LocaleRoot]
```

## How the template uses it
Lines: 112-112

main.tsx, defined elsewhere in the template, reads the manifest and renders this component. The features folder, kernel-host.ts, locale.tsx and client-program.ts supply the pieces named in the imports.
