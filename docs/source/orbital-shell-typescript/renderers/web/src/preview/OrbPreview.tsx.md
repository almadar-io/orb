## What this file is for
Lines: 1-82
This file holds OrbPreview, the React component that renders a live preview of an Orbital schema, a .orb program. Its header says it uses static imports with no lazy loading, so all providers, hooks and components share the same module instances. The use client line marks it as client code. The long import list pulls in host action registrations, the in-app link tools, the slot provider and renderer, translation, the server bridge, theme providers, the navigation stack, the lazy page loader, the browser store hook, the kernel engine context, the row set resolver and the program kernel. Two loggers are created for cross-orbital and navigation tracing. PageOpening is a small function component that paints a skeleton list, the same skeleton a loading list shows, instead of a spinner.

## The nav stack bridge and TraitInitializer
Lines: 84-190
NavStackRefBridge reads the mounted NavStackProvider's api with useNavStack and stores it in a ref inside useEffect, clearing it on cleanup. OrbPreview sits outside that provider, so the ref lets its effect handlers reach the api. useEffect runs after render, and its returned function is the cleanup.

TraitInitializer takes a large props object, each documented in its type: the page name, route path, crumb, route params, mount key, the orbitals, metadata, the program stamp, navigation callbacks, local fallback settings, the browser store, a mount-settled callback, a hasBridge flag and children. It reads the server bridge and the slot context, and sets a timer that calls onLocalFallback if the bridge has not connected in time, which the comment says is only a signal. It then calls useTraitStateMachine with conditional spreads that include each option only when defined. The result gives the entity binding source, the awaiting skeleton source, the circuit and the session theme.

## Circuit states and theme scope
Lines: 191-218
orbitalsByTrait is a memoized Map from trait name to orbital name, built when the circuit is ready and logging a mount line. The session theme set by the kernel is painted as given: its key carries its mode, so a themeScope is derived from the parent scope with registryKeyMode. A pending circuit renders PageOpening, a failed one renders an ErrorState with the message, and a ready one wraps children in nested context providers for entity bindings, the awaiting skeleton and the entity schema, then in a theme scope if there is one. The status field is a discriminated union, so each branch knows which other fields exist.

```mermaid
flowchart LR
A[TraitInitializer] --> B[useTraitStateMachine]
B -->|pending| C[PageOpening]
B -->|failed| D[ErrorState]
B -->|ready| E[context providers]
```

## FitToBox
Lines: 220-302
FitToBox scales its children down, never up, so they fit the container without scrollbars. CSS transforms take part in hit testing, so canvas pointer input keeps working at any scale. Constants and contexts defined before it are CONTENT_STAGE_WIDTH of 480, an empty orbital list, and two contexts: one true only around a lazy page of an already registered program, and one naming the app whose browser database a lazy page uses. FitToBox keeps two refs and state for the transform. In an effect it defines an update function: in content mode it measures the slot content rectangle and computes a transform with fitContentTransform, and in box mode it compares the scroll size with the client size. It observes size with ResizeObserver, and in content mode also watches DOM mutations through MutationObserver, throttled by requestAnimationFrame. The cleanups array is returned as one cleanup function. The inner element gets a translate and scale transform with a top-left origin.

```mermaid
stateDiagram-v2
[*] --> Measure
Measure --> Fitted : update computes transform
Fitted --> Measure : resize or DOM mutation
```

## SchemaRunner
Lines: 304-433
SchemaRunner resolves the schema, mounts trait state machines and renders the UI. It computes the program stamp, discards mockData with void since the shared entity store is gone, picks the theme of the page's orbital with resolvePreviewTheme and reads the locale. It opens the browser store for browser-stored entities through useBrowserStore, unless the host keeps those rows. Next it builds browser row sets from the kernel engine when both the store and engine are ready, disposing them on cleanup. The rowSets value creates a circuit row set resolver from browser and remote sources, with the browser entity types found by filtering the inline entities.

The circuit element nests VerificationProvider, TraitInitializer, OrbitalThemeProvider, a Box and UISlotRenderer, with a long comment explaining the sizing model of h-full, min-h-full and overflow-auto. The result is wrapped in a RowSetResolverProvider if a resolver exists, and while the browser store is opening or has failed, the component returns the skeleton or an error instead.

## Public props and helpers
Lines: 435-606
OrbPreviewProps documents every prop. The schema is a JSON string or an OrbitalSchema. Others are mock data, height, a frame of contained or page, class name, server url or custom transport, an access token provider, a kernel loader with optional 3D and scene canvas factories, a local fallback timeout, an initial page path, the viewer authority, an isolated sandbox mode, a fit mode of true, false or content, page change and transition callbacks, a theme override, a paused flag, a lazy loader and schema path, an unmatched navigate callback, and sign-in, sign-out and consent handlers. serverUrl and transport are mutually exclusive.

LazyLoad is a discriminated union of loading, ready and error. RouteHit is a generic union of a page hit and a lazy hit. sameRecord compares two string records by keys and values. resolvePreviewTheme returns the theme of the orbital owning the named page, falling back to the app theme or to the first orbital's theme.

```mermaid
classDiagram
OrbPreviewProps --> OrbitalSchema : schema
OrbPreviewProps --> ServerBridgeTransport : transport
OrbPreviewProps --> SchemaLoader : lazyLoader
```

## Host ask installers and OrbPreview state
Lines: 608-800
SignOutHost, SignInHost and ConsentHost are components that return null and only register a handler in an effect, so a host ask for sign-out, sign-in or consent reaches the supplied callback. OrbPreview is exported with destructured props and defaults such as height 400px and frame contained. It throws if both serverUrl and transport are given. It tracks the local fallback state, whether it is inside a host router and the host href base. A useMemo parses the schema string with JSON.parse inside try and catch, returning a result union with ok true or false. It compiles arbitrary classes, lists pages with getAllPages, and finds lazy pages.

For lazy pages it creates a program kernel when lazy pages exist, or reuses the inherited one when it is itself a lazy page. matchRoute ranks the schema's pages and lazy pages together with matchPathAmong, so a static route outranks a parameter route whichever side declares it. It derives the initial route and page, tracks the lazy route and load state, and shows the previous lazy page until the next one has loaded. prefetchLinkedLazy asks for a lazy page's program when the pointer reaches its link, and an effect loads the lazy page with a cancelled flag to ignore late answers.

## Page state and navigation setup
Lines: 801-900
currentPage and routeParams start from the initial match. An effect follows later changes of initialPagePath, comparing against a ref of the previous value so an in-preview navigation does not cause a revert race, and keeps equal records to avoid re-mounting. currentPagePath resolves the path of the page on screen, falling back to the first page. navPages and concreteCurrentPath, which substitutes route params into the pattern with a regular expression replace, feed the NavStackProvider. announcePage calls onPageChange when given, and otherwise, outside isolated mode, sets a page query parameter, pushes history and dispatches a popstate event so the host follows. handleNavigate begins here with a long comment about pattern-aware matching and the merge of navigation state into the INIT payload.

## handleNavigate and page head
Lines: 901-992
handleNavigate handles several cases in order. A path that is the host's sign-in route calls onSignIn with the return path. An absolute href opens a window, in a new tab only when isolated and http or https. Otherwise matchRoute finds the target. With no match, a not-found page is shown if declared, else onUnmatchedNavigate is called. A lazy hit sets the lazy route. A page hit clears the lazy route, merges route params with the explicit navigation state, so state wins as in the compiled path, logs lazily, and sets the page and announces the path.

activePage finds the page on screen, and handleAccessDenied navigates to the sign-in route with a return path. The head stamped by a build is applied as written through usePageHead, with title, description, access, indexing, origin, site name, path, image and alternates, only when not isolated, not lazy and the page declares a head. handleNavigateEffect stages a nav-stack crumb before switching pages, and handleNavigateBack pops the orbital's stack. A parse failure returns a Box with the error text.

```mermaid
flowchart LR
A[handleNavigate] --> B[sign-in route]
A --> C[absolute href]
A --> D[matchRoute]
D --> E[lazy page]
D --> F[schema page]
```

## Link interception and withBridge
Lines: 993-1066
A ref to the container and useInAppLinkInterceptor route anchor clicks through handleNavigate, enabled for multi-page programs or in a sandbox, so a raw link can never navigate the host. routeLocale is derived from the current path, so the preview follows the locale its route names. withBridge is a local function that wraps a node in layers: a ServerBridgeProvider when a url or transport is given and this is not a registered program's lazy page, a KernelEngineProvider when a loader is given, a context that pauses client ticks, an optional transition tap, a format locale and an optional I18nProvider, then the program kernel context. A nested preview is its own program unless marked as the lazy page of this one.

When a lazy route is active and either it failed, a lazy page is already shown or no eager page has rendered yet, the component returns the bridge-wrapped container with an error state, the opening skeleton, or a nested OrbPreview for the loaded lazy schema. The nested call passes most props through and marks itself a lazy page of the registered program.

```mermaid
sequenceDiagram
participant Preview as OrbPreview
participant Loader as lazyLoader
participant Nested as nested OrbPreview
Preview->>Loader: loadLazyPage
Loader-->>Preview: schema
Preview->>Nested: render with lazy schema
```

## The main render and how the crate uses it
Lines: 1067-1157
For the eager case, a ref notes that a normal page has rendered. The return value is the bridge-wrapped Box whose classes depend on fit and frame. It shows a warning banner when the bridge fell back to local execution, with a translated message, and a probe of the host href base inside a host router. It nests CurrentPagePathProvider, NavStackProvider with a storage key, the nav ref bridge, OrbitalProvider, the optional sign-out, sign-in and consent hosts, UISlotProvider and PageAccessHost, which applies the page's access rule with the viewer's authority. Inside, one SchemaRunner is rendered, wrapped in FitToBox when fit is set, with the same props in both branches. The last line sets displayName for debugging.

The index.ts file in this folder re-exports OrbPreview and its props type, and other hosts of the renderer, defined elsewhere, embed it with their own transports.
