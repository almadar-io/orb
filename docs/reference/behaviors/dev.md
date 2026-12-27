<!-- Generated from the Orb site docs (/docs/reference/behaviors/dev) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Developer tools

37 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-art-bake-driver`

a game's bake step: it photographs a std-rasm-art-bake page in a headless Chrome and stores each baked sprite sheet in object storage, so a std-rasm-board-art kit with a bakedBase finds every sheet it names. At start it lists the keys already stored under keyPrefix (every page), starts Chrome, sets the viewport to the sheet size at device scale 1 and opens pageUrl. Then, until the page labels itself `bake:done`: it reads the accessibility tree for the page's one image label (the sheet url), and when that url starts with bakedBase and its key (keyPrefix plus the url after bakedBase) is not stored yet, it element-shots the canvas as WebP at the declared quality and uploads it public under that key; a stored key is skipped. A tap on the canvas moves the page to the next sheet. An empty label (the page is waiting for a kit) is read again after settleMs. It answers BAKE_DONE with the counts, or BAKE_FAILED naming the step that failed; It writes bake.json into reportDir (ok, the counts, and a failure's step and error) and then stops Chrome either way.

```clojure
uses ArtBakeDriver from "std/behaviors/std-art-bake-driver"
```

Entity: `ArtBakeDriverRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ArtBakeDriver` | `STORAGE_LISTED`, `STORAGE_FAILED`, `CHROME_READY`, `CHROME_FAILED`, `PAGE_VIEWPORT_SET`, `PAGE_FAILED`, `PAGE_LOADED`, `BAKE_TIMER_DUE`, `PAGE_AX_TREE_READ`, `PAGE_ELEMENT_SHOT_TAKEN`, `STORAGE_UPLOADED`, `PAGE_CLICKED`, `BAKE_DIR_READY`, `BAKE_WRITTEN`, `BAKE_WRITE_FAILED`, `CHROME_STOPPED` | `STORAGE_LIST`, `STORAGE_UPLOAD`, `CHROME_START`, `CHROME_STOP`, `PAGE_VIEWPORT`, `PAGE_NAVIGATE`, `PAGE_AX_TREE`, `PAGE_ELEMENT_SHOT`, `PAGE_CLICK`, `BAKE_TIMER_ARM`, `BAKE_DONE`, `BAKE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ArtBakeDriver` | `bakedBase` | `string` | Baked base |
| `ArtBakeDriver` | `height` | `number` | Sheet height |
| `ArtBakeDriver` | `keyPrefix` | `string` | Storage key prefix |
| `ArtBakeDriver` | `maxWaits` | `number` | Waits |
| `ArtBakeDriver` | `pageUrl` | `string` | Bake page |
| `ArtBakeDriver` | `quality` | `number` | WebP quality |
| `ArtBakeDriver` | `reportDir` | `string` | Report folder |
| `ArtBakeDriver` | `settleMs` | `number` | Settle |
| `ArtBakeDriver` | `width` | `number` | Sheet width |

### `std-behavior-loader`

opens one installed behavior to run it live: LOAD_BEHAVIOR { behavior, value } asks the substrate for its resolved program (behavior/resolve) and its knobs and trait names (behavior/describe), and answers BEHAVIOR_PROGRAM { behavior, program } (internal: the program never travels to the browser) then BEHAVIOR_LOADED { behavior, knobs, traits } once both have answered, or BEHAVIOR_FAILED { behavior, error } when the resolved program could not be read. A refused describe does not fail the load: the knobs and trait names are empty. Opening never validates: a behavior that cannot run on its own fails when the host opens it, with the kernel's own reason.

```clojure
uses BehaviorLoader from "std/behaviors/std-behavior-loader"
```

Entity: `BehaviorLoad` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BehaviorLoader` | `LOAD_BEHAVIOR`, `RESOLVED`, `DESCRIBED`, `DESCRIBE_FAILED`, `LOAD_STEP`, `LOAD_FAILED` | `BEHAVIOR_PROGRAM`, `BEHAVIOR_LOADED`, `BEHAVIOR_FAILED`, `LOAD_STEP`, `RESOLVED`, `DESCRIBED`, `DESCRIBE_FAILED`, `LOAD_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BehaviorLoader` | `splitPages` | `boolean` |  |
| `BehaviorLoader` | `stepOwner` | `string` |  |

### `std-browser-e2e`

runs end-to-end scenarios against a served app in a real browser, one step at a time, through a composed std-chrome tab (the composer composes ChromeOrbital and wires its page requests and ChromeCalls answers to this trait). A scenario is a name and steps; a step's do is one of navigate (url, joined to baseUrl when it starts with /), clear (wipe the cookies and storage of baseUrl's origin, so the next sign-in starts clean), click (a CSS selector, or the exact visible text of a control (with prefix true, the start of it, such as a filter tab whose count changes), looked for among controlSelector or, when the step also names a selector, among the elements it matches, such as the options of an open picker; within narrows it to controls inside the table row, list item or card that shows every one of those texts), focus (click a field by its CSS selector to type into it; not judged, since a field emits no event), type (text, or with secret true the value of the environment variable ORB_E2E_SECRET, which no report or failure prints), set (the element a CSS selector names takes text as its value the way a person sets it, so the app hears input and change: a select picks the option whose label is exactly text, a date, number or text field takes text as typed in its own format, such as 2026-12-18 for a date; no matching element or option fails the step), keep (the value of the element a CSS selector names, read as a field's value, a link's href or its text, with part path keeping only a link's path and query; a later step's {kept} in its url or text becomes it; no element or an empty one fails the step), tap (a press and release by pointer events at a point of the element a CSS selector names, canvas when none: x and y are fractions of its width and height from its top-left, 0.5 each when absent; for a drawn surface such as a game board, where a click by text has no control to find; no element, or one not shown, fails the step), key (keyName), noControl (text: fails when a visible control reads it, by its text, aria-label or title, the way a click finds one), see and notSee (text, any run of spaces, non-breaking spaces or line breaks on the page or in the text read as one space, polled with PAGE_TEXT every seeEveryMs up to seeTries times), viewport (width, height, mobile), shot (a full-page PNG written to reportDir/<scenario>/<name>.png), check (a page check of the checks knob by name, which answers { ok, problems }), sweep (click every visible, enabled control of the page that the skip list does not name, one at a time, and judge each; a drag handle, aria-roledescription sortable or draggable, is moved, not clicked, so a sweep leaves it to a scenario) and wait (ms). A type step with replace selects what the focused field holds first, so the text replaces it. The text of a type, see, notSee or click step may hold {run}, replaced by the run's start time. Before the first scenario it registers preloadSource on every document the tab loads: it turns on the shell's verify bridge (__ALMADAR_VERIFY__, so window.__orbitalVerification records every transition with its time) and keeps the page's errors and the UI events its controls emit. A click is read again every clickSettleMs, up to clickSettleTries times, until something answers it, then judged by std-verify-affordance (the kernel's judge_click): found when the control was there to click, answered when the click navigated, linked to the page it is on or was already the selected or current one, changed what a person sees (the location, theme or language, an open dialog, menu or popover, a status or alert message, an expanded, pressed, selected or checked control) or a transition recorded after it took an event the click emitted on the UI bus; a found click nothing answered is a dead control and fails its scenario. A sweep finds each control again by its text and which of that text it is. A sweep closes what a click opened with Escape and reloads the page when the location changed, a dialog is still open or what a person sees still differs from before the click (another tab selected, a panel expanded), so every control is judged on the page as it first loaded. Every failed step adds a failure line to its scenario and the run goes on. When every scenario is played it writes reportDir/report.json ({ ok, scenarios: [{ scenario, ok, failures, steps, shots }] }) and reportDir/report.txt, and stops Chrome.

```clojure
uses BrowserE2e from "std/behaviors/std-browser-e2e"
```

Entity: `BrowserE2eRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `E2eAffordance` | `AFFORDANCE_REQUEST` | `AFFORDANCE_ANSWERED` |
| `E2eDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `BrowserE2e` | `CHROME_READY`, `PAGE_PRELOADED`, `PAGE_FAILED`, `CHROME_FAILED`, `E2E_NEXT`, `E2E_DONE`, `E2E_FAIL`, `E2E_RUN`, `PAGE_LOADED`, `PAGE_MEASURED`, `PAGE_CLICKED`, `ELAPSED`, `AFFORDANCE_ANSWERED`, `E2E_ENV_READ`, `E2E_ENV_FAILED`, `PAGE_TYPED`, `PAGE_STORAGE_CLEARED`, `PAGE_KEY_SENT`, `PAGE_TEXT_READ`, `PAGE_VIEWPORT_SET`, `E2E_SHOT_DIR`, `PAGE_SCREENSHOT_TAKEN`, `E2E_SHOT_WRITTEN`, `E2E_SHOT_FAILED`, `E2E_SWEEP_NEXT`, `E2E_FINISH`, `E2E_DIR_READY`, `E2E_JSON_WRITTEN`, `E2E_WRITTEN`, `E2E_WRITE_FAILED`, `CHROME_STOPPED` | `CHROME_START`, `CHROME_STOP`, `PAGE_PRELOAD_SOURCE`, `PAGE_NAVIGATE`, `PAGE_MEASURE`, `PAGE_CLICK`, `PAGE_TYPE`, `PAGE_CLEAR_STORAGE`, `PAGE_KEY`, `PAGE_TEXT`, `PAGE_VIEWPORT`, `PAGE_SCREENSHOT`, `E2E_JUDGE`, `E2E_WAIT`, `E2E_WATCH`, `E2E_NEXT`, `E2E_RUN`, `E2E_DONE`, `E2E_FAIL`, `E2E_SWEEP_NEXT`, `E2E_FINISH`, `E2E_ENV_READ`, `E2E_ENV_FAILED`, `E2E_SHOT_DIR`, `E2E_SHOT_WRITTEN`, `E2E_SHOT_FAILED`, `E2E_DIR_READY`, `E2E_JSON_WRITTEN`, `E2E_WRITTEN`, `E2E_WRITE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `E2eDelay` | `delayMs` | `number` | Delay (ms) |
| `BrowserE2e` | `baseUrl` | `string` | App address |
| `BrowserE2e` | `checks` | `[E2eCheck]` | Page checks a check step runs by name; each expression returns JSON { ok, problems } |
| `BrowserE2e` | `clickSettleMs` | `number` | Time between those reads |
| `BrowserE2e` | `clickSettleTries` | `number` | Reads after a click before it is judged unanswered (a drawer that loads its record opens a moment later) |
| `BrowserE2e` | `controlSelector` | `string` | What counts as a control, for click by text and sweeps |
| `BrowserE2e` | `extraChecks` | `[E2eCheck]` | The app's own checks |
| `BrowserE2e` | `markScript` | `string` | Page function { sel, skip } numbering the visible, enabled controls |
| `BrowserE2e` | `preloadSource` | `string` | Script run in every document before the app: verify bridge, page errors, UI events |
| `BrowserE2e` | `probeScript` | `string` | Page function { t0 } reading the transitions and UI events since t0, and a signature of what a person sees change (location, theme, language, open dialogs, menus and popovers, expanded or pressed controls) |
| `BrowserE2e` | `reportDir` | `string` | Report directory, relative to the working directory |
| `BrowserE2e` | `scenarios` | `[E2eScenario]` | Scenarios |
| `BrowserE2e` | `seeEveryMs` | `number` | Time between those reads |
| `BrowserE2e` | `seeTries` | `number` | Reads before see or notSee fails |
| `BrowserE2e` | `stepTimeoutMs` | `number` | How long one step, or one click of a sweep, may wait for its answer before it fails and the run moves on |

### `std-cargo-graph`

the dependency graph of a set of Rust crates, read from their own manifests on a git host and never from a lock file or a checkout. CARGO_WALK { key } starts at the repositories the roots knob names: it reads each one's Cargo.toml on the branch knob through the raw file host, takes every dependency line that carries git = "<gitPrefix><owner>/<repo>" as an edge to that repository and the next manifest to read, and every line that carries path = "<dir>" as an inner crate of the same repository whose manifest is read too. A repository or inner crate is read once. The answer is CARGO_GRAPH { key, crates, missing }: one entry per manifest with its package name, its repository, its folder and its dependencies, each marked build, dev or buildscript by the section that declares it and carrying the repository or the folder it points at (both empty for a registry dependency); missing lists every manifest that could not be read, so a broken read is never an empty graph.

```clojure
uses CargoGraph from "std/behaviors/std-cargo-graph"
```

Entity: `CargoWalkRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CargoWalk` | `CARGO_WALK`, `CARGO_NEXT`, `CARGO_REPLIED`, `CARGO_TOML`, `CARGO_TOML_REFUSED`, `CARGO_NOT_SENT` | `CARGO_GRAPH`, `CARGO_NEXT`, `TOML_PARSE`, `HTTP_REQUEST` |
| `CargoRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `CargoRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CargoRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CargoHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `CargoHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CargoToml` | `TOML_PARSE`, `TOML_LEXED`, `TOML_DECODED`, `TOML_STRUCTURED` | `TOML_LEXED`, `TOML_DECODED`, `TOML_STRUCTURED`, `TOML_PARSED`, `TOML_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CargoWalk` | `branch` | `string` | Branch |
| `CargoWalk` | `gitPrefix` | `string` | Git address prefix |
| `CargoWalk` | `owner` | `string` | Owner |
| `CargoWalk` | `roots` | `[string]` | Root repositories |
| `CargoRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `CargoRequest` | `bytesType` | `string` | Bytes content type |
| `CargoRequest` | `formEncoding` | `string` | Form encoding |
| `CargoRequest` | `formType` | `string` | Form content type |
| `CargoRequest` | `hostEnv` | `string` | Host variable |
| `CargoRequest` | `jsonType` | `string` | JSON content type |
| `CargoRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `CargoRequest` | `nextMarkers` | `[string]` | Next markers |
| `CargoRequest` | `paginations` | `[string]` | Paginations |
| `CargoRequest` | `portEnv` | `string` | Port variable |
| `CargoRequest` | `queryEncoding` | `string` | Query encoding |
| `CargoRequest` | `textType` | `string` | Text content type |
| `CargoRequest` | `timeoutMs` | `number` | Request timeout |
| `CargoRequest` | `tlsEnv` | `string` | TLS variable |
| `CargoRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `CargoRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `CargoHttp` | `alpn` | `[string]` | ALPN |
| `CargoHttp` | `bodyMethods` | `[string]` | Body methods |
| `CargoHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CargoHttp` | `credential` | `secret` | Credential |
| `CargoHttp` | `credentialEncode` | `string` | Credential encode |
| `CargoHttp` | `credentialHeader` | `string` | Credential header |
| `CargoHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CargoHttp` | `credentialIn` | `string` | Credential placement |
| `CargoHttp` | `credentialName` | `string` | Credential name |
| `CargoHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CargoHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CargoHttp` | `credentialScope` | `string` | Credential scope |
| `CargoHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CargoHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CargoHttp` | `hexDigits` | `string` | Hex digits |
| `CargoHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CargoHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CargoHttp` | `lengthPattern` | `string` | Content length |
| `CargoHttp` | `maxBody` | `number` | Largest body |
| `CargoHttp` | `maxHead` | `number` | Largest head |
| `CargoHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CargoHttp` | `pool` | `string` | Connection pool |
| `CargoHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CargoHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CargoHttp` | `recvBytes` | `number` | Read size |
| `CargoHttp` | `serverName` | `string` | Server name |
| `CargoHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CargoHttp` | `statusLinePattern` | `string` | Status line |
| `CargoHttp` | `stepOwner` | `string` |  |
| `CargoHttp` | `streams` | `[string]` | Streams |
| `CargoHttp` | `targetPattern` | `string` | Target |
| `CargoHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CargoHttp` | `tokenPattern` | `string` | Token |
| `CargoHttp` | `valuePattern` | `string` | Header value |

### `std-dev-persona-info`

the one answer to which dev personas a program can sign in. PERSONA_INFO { program } answers PERSONA_INFO_READ: the first declared value of the `[identity]` entity's role field (`defaultRole`, empty without one), the identity entity's name (`identityEntity`), the trait that signs a session in as a persona (`personaTrait`: the program's own trait that handles PERSONA_ACT_AS, else the composed DevPersonas, else empty), and `personas`, the .lolo text (a `uses` and `orbital DevLogin`, no app header) that composes std-dev-personas onto the identity entity, empty when the program has no identity entity or a trait of it already handles PERSONA_ACT_AS. `personasCollection` and `personasSignIn` are the two facts that text is built from, for a host that composes the resolved std-dev-personas itself. orb serve asks it only with --seed, and the catalog guest session asks it for its signed-in viewer.

```clojure
uses DevPersonaInfo from "std/behaviors/std-dev-persona-info"
```

Entity: `PersonaInfoRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PersonaInfo` | `PERSONA_INFO` | `PERSONA_INFO_READ` |

### `std-film`

replays a film std-film-recorder recorded, on the running product opened as a guest. FILM_PLAY { film, behavior?, route, env? } (from any trait on the page, so a composer starts the film from its own trait with a literal behavior/ref) reads the film's FilmDispatch rows in seq order (more than maxDispatches is refused, never truncated), opens the behavior as a live guest through std-guest-session's GuestOpener with route as its first page and env as its env (the composer's own sign-in values); with no behavior, FilmSelf (server) reads the running program itself (program/self) and opens it, less the orbitals its omit knob names, with START_ROUTE and STAGE_SHOW from one transition, so the film plays on the app it was recorded on, with that app's own knobs, and the program never travels to the browser; and plays each dispatch's steps with STAGE_SEND at the address Orbital.Trait.EVENT and the recorded payload. A dispatch is sent once the trait its first step names is on the guest's page (GUEST_PAINTS page) and, after the first, once the recorded gap since the previous dispatch (the difference of their at stamps, EXEC-SEED-1) has passed on a std-delay timer, so a step that waits for a page the previous step opened is held until that page paints. The last dispatch sent answers FILM_PLAYED { film, dispatches }. A film with no rows, a read that fails, a guest that cannot open (GUEST_ERROR) or a step the guest refuses (GUEST_NOTICE) answers FILM_PLAY_FAILED { film, error } and stops; FILM_STOP stops and answers FILM_STOPPED { film, played }. The guest acts as the viewer: a live guest is signed in with the viewer's own session. FilmStage paints the guest full screen, with the scenes knob drawn over it: cards (title, body, image) that cover the screen and hold the film before a dispatch, captions over the bottom of the screen across a range of dispatches, and zooms that scale the product toward a point across a range, each coming in with its enter motion; a card placed at the dispatch count is the end card. Subject-agnostic: it knows nothing of the product it replays. The atom states no access policy: the composing program declares who may read FilmDispatch rows.

```clojure
uses Film from "std/behaviors/std-film"
```

Entity: `FilmPlay` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FilmPlayer` | `FILM_STAGE_ASK`, `FILM_PLAY`, `FILM_LOADED`, `FILM_LOAD_FAILED`, `FILM_STOP`, `FILM_GUEST_READY`, `FILM_GUEST_PAINTS`, `FILM_GUEST_ERROR`, `FILM_CUE_CHECK`, `FILM_GUEST_NOTICE`, `FILM_WAITED`, `FILM_CUE_GO` | `GUEST_THEME_OVERRIDE`, `FILM_PLAYED`, `FILM_PLAY_FAILED`, `FILM_STOPPED`, `FILM_STAGE_OPEN`, `FILM_STAGE_ROUTE`, `FILM_SELF_OPEN`, `FILM_STAGE_CLOSE`, `FILM_STEPS_SEND`, `FILM_WAIT`, `FILM_WAIT_CANCEL`, `FILM_READ`, `FILM_CUE_CHECK`, `FILM_CUE_GO`, `FILM_SCENES_CHANGED` |
| `FilmReader` | `FILM_READ`, `FILM_ROWS`, `FILM_ROWS_FAILED` | `FILM_READ_DONE`, `FILM_READ_FAILED` |
| `FilmSelf` | `FILM_SELF_OPEN`, `FILM_SELF_READ`, `FILM_SELF_FAILED` | `FILM_STAGE_ROUTE`, `FILM_STAGE_SHOW`, `FILM_SELF_REFUSED` |
| `FilmStepper` | `FILM_STEPS` | `FILM_SEND`, `FILM_STEPS` |
| `FilmStage` | `SCENES_CHANGED` | `FILM_STAGE_ASK` |
| `FilmDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `FilmGuestOpener` | `STAGE_OPEN`, `START_ROUTE`, `STAGE_SHOW`, `STAGE_CLOSE`, `STAGE_SEND`, `STAGE_RESOLVED`, `STAGE_RESOLVE_FAILED` | `GUEST_OPEN`, `GUEST_FAIL`, `GUEST_RESET`, `GUEST_SEND`, `GUEST_REACH`, `STAGE_RESOLVED`, `STAGE_RESOLVE_FAILED` |
| `FilmGuestSession` | `GUEST_OPEN`, `GUEST_FAIL`, `GUEST_RESET`, `GUEST_REACH`, `GUEST_OPENED`, `GUEST_FAILED`, `GUEST_TICKED`, `GUEST_TICKS_FAILED`, `GUEST_CLOSED`, `GUEST_CLOSE_FAILED`, `GUEST_PREPARE`, `GUEST_PLANNED`, `GUEST_PLAN_FAILED`, `GUEST_PERSONA_INFO_READ`, `GUEST_PERSONAS_RESOLVED`, `GUEST_COMPOSED`, `GUEST_LIVE_DIR_READY`, `GUEST_LIVE_CHECKED`, `GUEST_LIVE_TARGET`, `GUEST_LIVE_LINKED`, `GUEST_PERSONAS_ASK`, `GUEST_NAVIGATE`, `GUEST_SEND`, `GUEST_LEG`, `GUEST_LAZY`, `GUEST_INPUT_SEND`, `GUEST_PERSONA_PICK`, `GUEST_NAVIGATED`, `GUEST_FOLLOWED`, `GUEST_NAVIGATE_FAILED`, `GUEST_STEPPED`, `GUEST_STEP_FAILED`, `GUEST_KERNEL_PICK`, `GUEST_INTEGRATIONS_PICK`, `GUEST_PICK_READ`, `GUEST_PICK_FAILED`, `GUEST_TRACE_ASK`, `GUEST_TRACE_READ`, `GUEST_TRACE_FAILED`, `GUEST_TRACE_REVEAL`, `GUEST_REVEAL_READ`, `GUEST_REVEAL_FAILED`, `GUEST_REVEAL_ANSWERED`, `GUEST_REVEAL_DENIED`, `GUEST_KERNEL_CLIENT_READ`, `GUEST_PERSONAS_STEPPED`, `GUEST_PERSONAS_FAILED`, `GUEST_PERSONA_ACTED`, `GUEST_CLIENT_HELD`, `GUEST_LEG_AGAIN`, `GUEST_VIEWER_SIGNED`, `GUEST_LEG_ANSWERED`, `GUEST_KERNEL_WORK`, `GUEST_KERNEL_NEXT`, `GUEST_KERNEL_BEGUN`, `GUEST_KERNEL_PROGRAM_READ`, `GUEST_KERNEL_PROGRAM_UNREAD`, `GUEST_KERNEL_ABANDONED`, `GUEST_KERNEL_ABANDON_FAILED`, `GUEST_KERNEL_OPENED`, `GUEST_KERNEL_RAN`, `GUEST_KERNEL_BOOTED`, `GUEST_LEG_FINISHED`, `GUEST_KERNEL_FAILURE`, `GUEST_LEG_FAILED`, `GUEST_LAZY_ANSWERED`, `GUEST_LAZY_FAILED`, `GUEST_ASK_RETURN`, `GUEST_ASK_REFUSE`, `GUEST_CREDENTIAL`, `GUEST_VIEWER_CREDENTIAL_ANSWERED`, `GUEST_VIEWER_SETTLE`, `GUEST_CREDENTIAL_ANSWERED`, `GUEST_CREDENTIAL_FAILED` | `GUEST_KERNEL_ATTACH`, `GUEST_KERNEL_WORK`, `GUEST_KERNEL_NEXT`, `GUEST_KERNEL_FAILURE`, `GUEST_KERNEL_BEGUN`, `GUEST_KERNEL_BOOTED`, `GUEST_LEG_FINISHED`, `GUEST_STEPPED`, `GUEST_PERSONAS_STEPPED`, `GUEST_FAIL`, `GUEST_PLAN`, `GUEST_PERSONA_ACTED`, `GUEST_VIEWER_CREDENTIAL_ANSWERED`, `GUEST_CREDENTIAL_ANSWERED`, `GUEST_VIEWER_SIGNED`, `GUEST_STEP_FAILED`, `GUEST_PERSONAS_FAILED`, `GUEST_CREDENTIAL_FAILED`, `GUEST_KERNEL_LEG`, `GUEST_KERNEL_MOUNT_SEEDS`, `GUEST_LOCAL_OP`, `GUEST_CLIENT`, `GUEST_LEG_DONE`, `GUEST_LAZY_DONE`, `GUEST_DISPATCHED`, `GUEST_VIEW_RESET`, `GUEST_VIEWER`, `GUEST_VIEWER_SETTLE`, `GUEST_LEG_AGAIN`, `GUEST_PAINTS`, `GUEST_HOST_ASKS`, `GUEST_ERROR`, `GUEST_READY`, `GUEST_MOVED`, `GUEST_ROUTED`, `GUEST_LOST`, `GUEST_SIGN_IN`, `GUEST_NOTICE`, `GUEST_CLEARED`, `GUEST_THEME`, `GUEST_PERSONAS`, `GUEST_INTEGRATIONS`, `GUEST_TRACE`, `GUEST_TRACE_REVEALED`, `GUEST_REOPEN`, `GUEST_OPENED`, `GUEST_FAILED`, `GUEST_TICKED`, `GUEST_TICKS_FAILED`, `GUEST_CREDENTIAL`, `GUEST_NAVIGATED`, `GUEST_FOLLOWED`, `GUEST_NAVIGATE_FAILED`, `GUEST_CLOSED`, `GUEST_CLOSE_FAILED`, `GUEST_PREPARE`, `GUEST_PERSONA_INFO_ASK`, `GUEST_PERSONAS_ASK`, `GUEST_PERSONAS_RESOLVED`, `GUEST_PLANNED`, `GUEST_PLAN_FAILED`, `GUEST_LIVE_DIR_READY`, `GUEST_LIVE_CHECKED`, `GUEST_LIVE_TARGET`, `GUEST_LIVE_LINKED`, `GUEST_PICK_READ`, `GUEST_PICK_FAILED`, `GUEST_KERNEL_CLIENT_READ`, `GUEST_COMPOSED`, `GUEST_TRACE_READ`, `GUEST_TRACE_FAILED`, `GUEST_REVEAL_READ`, `GUEST_REVEAL_FAILED`, `GUEST_REVEAL_ANSWERED`, `GUEST_REVEAL_DENIED` |
| `FilmGuestPersonas` | `PERSONA_INFO` | `PERSONA_INFO_READ` |
| `FilmGuestPlan` | `CORPUS_IS`, `WALK_START`, `WALK_ROW`, `SEED_STREAM`, `SEED_ROW`, `SAMPLE_BATCH`, `SAMPLE_ROWS`, `ROWS_NEXT`, `ROW_WALKED`, `RESTAMP_INPUT`, `DATASET_INPUT`, `DATASET_PLAN`, `DATASET_START`, `DS_OWNS_ENV`, `DS_OWNS_ENV_FAILED`, `DS_PATH_READ`, `DS_PROGRAM_FAILED`, `DS_PROGRAM_READ`, `DS_REGS_READY`, `DS_STORE`, `DS_LINKS`, `DS_STAMP`, `DS_RESTAMPED`, `DS_OLINK`, `AC_ASK`, `AC_ANSWER`, `AC_FAILED`, `AC_DONE`, `DS_PROJS`, `DS_PROJECTED`, `DS_WRITE_BEGIN`, `DS_WRITER`, `DS_WRITE_NEXT`, `DS_CHUNK_MOUNTED`, `DS_CHUNK_DONE`, `SEED_PERSONAS_ASK`, `DATASET_DONE`, `DATASET_FAILED`, `DS_WRITE_CHUNK`, `DS_CHUNK_WRITTEN`, `DS_CHUNK_REFUSED`, `DS_RESUME`, `DS_RESUME_MOUNTED`, `DS_RESUMED`, `DS_WRITE_FAILED`, `DS_WRITTEN`, `DERIVE_OWNERS` | `WALKED`, `ROWS_DONE`, `ROWS_BATCH_DONE`, `ROW_WALKED`, `SEED_ROW_DONE`, `STREAM_SEEDED`, `RESTAMP_DONE`, `SEED_PERSONAS`, `DATASET_DONE`, `OWNERS_DERIVED`, `OWNERS_FAILED`, `DS_STAMP`, `DS_OLINK`, `DS_PROJS`, `DS_PROJECTED`, `DS_WRITTEN`, `DS_RESTAMPED`, `DS_WRITE_FAILED`, `DS_WRITE_NEXT`, `DS_CHUNK_WRITTEN`, `DS_CHUNK_REFUSED`, `DS_WRITER`, `DS_REGS_READY`, `DS_WRITE_BEGIN`, `AC_ASK`, `AC_ANSWER`, `AC_FAILED`, `AC_DONE`, `ACCESS_CHECK_FAILED`, `DATASET_PLANNED`, `DATASET_FAILED`, `CORPUS_ASK`, `ROWS_NEXT`, `DS_STORE`, `WALK_ROW`, `DS_OWNS_ENV`, `DS_OWNS_ENV_FAILED`, `DS_PROGRAM_READ`, `DS_PROGRAM_FAILED`, `DS_LINKS` |
| `FilmGuestPlanStream` | `CORPUS_ASK`, `SEED`, `DRAW_INT`, `DRAW_BOOL`, `DRAW_WORDS`, `DRAW_EMAIL`, `DRAW_URL`, `DRAW_PHONE`, `DRAW_UUID`, `DRAW_PAST_DATE`, `DRAW_STRADDLING_DATE` | `CORPUS_IS`, `MOCK_DRAWN` |
| `FilmGuestStage` | `GUEST_PAINTS`, `GUEST_ERROR`, `GUEST_SIGN_IN`, `GUEST_SESSION_MISSING`, `GUEST_SIGN_IN_CHOSEN`, `GUEST_GOOGLE_IN`, `GUEST_GOOGLE_FAILED`, `GUEST_NOTICE`, `GUEST_PERSONAS`, `GUEST_INTEGRATIONS`, `GUEST_INTEGRATIONS_CHOSEN`, `GUEST_KERNEL_CHOSEN`, `GUEST_DEPLOY_CHOSEN`, `GUEST_DEPLOY_ANSWERED`, `GUEST_PERSONA_CHOSEN`, `GUEST_TRACE_TOGGLED`, `GUEST_TRACE_CLOSED`, `GUEST_TRACE`, `GUEST_TRACE_REVEAL_CHOSEN`, `GUEST_TRACE_REVEALED`, `GUEST_THEME`, `GUEST_THEME_OVERRIDE`, `GUEST_CLEARED`, `GUEST_INPUT_PICKED`, `GUEST_INPUT_TYPED`, `GUEST_INPUT_SENT`, `GUEST_HOST_ASKS`, `GUEST_ASK_ANSWERED`, `GUEST_ASK_FAILED`, `GUEST_CLIENT`, `GUEST_LEG_SENT`, `GUEST_LEG_DONE`, `GUEST_LAZY_SENT`, `GUEST_LAZY_DONE`, `GUEST_LAZY_TAKEN`, `GUEST_DISPATCHED`, `GUEST_VIEW_RESET`, `GUEST_VIEWER`, `GUEST_VIEW_SIGN_IN`, `GUEST_VIEW_MOVED`, `GUEST_LEG_TAKEN`, `GUEST_DISPATCHES_TAKEN`, `GUEST_CONTROL`, `GUEST_ROUTE`, `GUEST_SHOWN` | `GUEST_SHOWN`, `GUEST_CLIENT_HELD`, `GUEST_SEND`, `GUEST_ASK_RETURN`, `GUEST_ASK_REFUSE`, `GUEST_NAVIGATE`, `GUEST_LEG`, `GUEST_LAZY`, `GUEST_VIEW_MOVES`, `GUEST_PERSONA_PICK`, `GUEST_INTEGRATIONS_PICK`, `GUEST_DEPLOY`, `GUEST_KERNEL_PICK`, `GUEST_TRACE_ASK`, `GUEST_CREDENTIAL`, `GUEST_INPUT_SEND`, `GUEST_TRACE_REVEAL` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FilmPlayer` | `maxDispatches` | `number` | Most dispatches |
| `FilmPlayer` | `maxGapMs` | `number` | Longest pause |
| `FilmPlayer` | `scenes` | `[FilmScene]` | Scenes |
| `FilmSelf` | `omit` | `[string]` | Orbitals left out of the guest |
| `FilmDelay` | `delayMs` | `number` | Delay (ms) |
| `FilmGuestSession` | `followNavigations` | `boolean` | Follow the guest's own navigation |
| `FilmGuestSession` | `guestEnv` | `[string]` | Guest environment |
| `FilmGuestSession` | `integrationsRefused` | `string` | Real integrations refused |
| `FilmGuestSession` | `liveAudience` | `string` | Audience a live guest accepts sign-ins for (OIDC_AUDIENCE) |
| `FilmGuestSession` | `liveAuthProvider` | `string` | Sign-in provider a live guest verifies its viewers against (AUTH_PROVIDER) |
| `FilmGuestSession` | `liveRoot` | `string` | Live guest folders |
| `FilmGuestSession` | `mockDevIssuer` | `string` | Development issuer a mocked guest signs its personas in through |
| `FilmGuestSession` | `mockSignIn` | `string` | How a mocked guest denied a page signs in |
| `FilmGuestSession` | `program` | `boolean` | Program port |
| `FilmGuestSession` | `revealRefused` | `string` | Reveal refused |
| `FilmGuestSession` | `runs` | `string` | Where a mock guest runs |
| `FilmGuestSession` | `signInNeeded` | `string` | Notice when a mocked guest is denied a page |
| `FilmGuestSession` | `signInReason` | `string` | Prefix of the reason a guest gives for refusing a credential |
| `FilmGuestSession` | `signInRefused` | `string` | Notice when a guest refuses a signed-in credential |
| `FilmGuestSession` | `split` | `boolean` | Run client traits in the viewer |
| `FilmGuestSession` | `trustGuestGrants` | `boolean` | Keep the grants the guest's program declares |
| `FilmGuestPlan` | `base` | `instant` | Relative-date base |
| `FilmGuestPlan` | `count` | `number` | Rows per entity |
| `FilmGuestPlan` | `defaultPersona` | `string` | Default persona |
| `FilmGuestPlan` | `epoch` | `instant` | Epoch |
| `FilmGuestPlan` | `restampOnPersona` | `boolean` | Restamp on persona switch |
| `FilmGuestPlan` | `seed` | `number` | Sampler seed |
| `FilmGuestPlan` | `seedOrbital` | `string` | Seeding orbital |
| `FilmGuestPlan` | `seedTargets` | `[entity]` | Seed targets |
| `FilmGuestPlan` | `seedTrait` | `string` | Seeding trait |
| `FilmGuestPlan` | `stepOwner` | `string` |  |
| `FilmGuestPlan` | `stepsPerDispatch` | `number` | Steps per dispatch |
| `FilmGuestPlan` | `writeChunk` | `number` | Rows per write |
| `FilmGuestPlanStream` | `epoch` | `instant` | Clock default |
| `FilmGuestPlanStream` | `stepOwner` | `string` |  |
| `FilmGuestPlanStream` | `words` | `[string]` | Word corpus |
| `FilmGuestStage` | `className` | `string` | Class name |
| `FilmGuestStage` | `deployButton` | `boolean` | Deploy button |
| `FilmGuestStage` | `deployLabel` | `string` | Deploy label |
| `FilmGuestStage` | `deployedLabel` | `string` | Deployed link label |
| `FilmGuestStage` | `errorTitle` | `string` | Error title |
| `FilmGuestStage` | `integrationsLabel` | `string` | Integrations label |
| `FilmGuestStage` | `integrationsSwitch` | `boolean` | Integrations switch |
| `FilmGuestStage` | `kernelLabel` | `string` | Kernel label |
| `FilmGuestStage` | `kernelSwitch` | `boolean` | Kernel switch |
| `FilmGuestStage` | `pending` | `string` | Placeholder |
| `FilmGuestStage` | `pendingRows` | `number` | Placeholder rows |
| `FilmGuestStage` | `personasLabel` | `string` | Personas label |
| `FilmGuestStage` | `reportMoves` | `boolean` | Report moves |
| `FilmGuestStage` | `signInLabel` | `string` | Sign-in button |
| `FilmGuestStage` | `signInMessage` | `string` | Sign-in message |
| `FilmGuestStage` | `signInTitle` | `string` | Sign-in title |
| `FilmGuestStage` | `slot` | `string` | Guest slot |
| `FilmGuestStage` | `traceButton` | `boolean` | Trace button |
| `FilmGuestStage` | `traceLabel` | `string` | Trace label |
| `FilmGuestStage` | `traceOwnMemory` | `string` | Own memory |
| `FilmGuestStage` | `traceTitle` | `string` | Trace title |
| `FilmGuestStage` | `unpaintedNothing` | `string` | Nothing painted |
| `FilmGuestStage` | `unpaintedOthers` | `string` | Other slots painted |
| `FilmGuestStage` | `unpaintedTitle` | `string` | Unpainted title |

### `std-film-recorder`

records a person's click-through of the running page as replay steps. FILM_RECORD { film } follows the page with std-page-trace under the steps knob (EXEC-DIST-14) and writes each traced dispatch that began a seed as one FilmDispatch row { film, seq, at, steps } (the recorder runs in the browser beside the tracer and hands each dispatch to FilmDispatchWriter, which writes the row on the server), each step { entityId?, request } being the program/step request that replays it { orbital, trait, from, event, payload, now }; a dispatch that began no seed (a tick) writes nothing. FILM_STOP closes the trace and answers FILM_RECORDED { film, dispatches }. A trace that cannot open or a row that cannot be written answers FILM_RECORD_FAILED { film, error } and stops. The recorder listens to the tracer, so the kernel marks it an observer and its own work is never recorded. A small floating bar shows Record or Stop with the count of dispatches written. Subject-agnostic: it knows nothing of the page it records. The atom states no access policy of its own: the composing program declares who may read and write FilmDispatch rows.

```clojure
uses FilmRecorder from "std/behaviors/std-film-recorder"
```

Entity: `FilmDispatch` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FilmRecorder` | `FILM_RECORD_CLICKED`, `FILM_RECORD`, `FILM_TRACED`, `FILM_DISPATCH_WRITTEN`, `FILM_STOP`, `FILM_TRACE_FAILED`, `FILM_DISPATCH_FAILED` | `FILM_TRACE_OPEN`, `FILM_TRACE_CLOSE`, `FILM_RECORDED`, `FILM_RECORD_FAILED`, `FILM_DISPATCH` |
| `FilmDispatchWriter` | `FILM_WRITE`, `FILM_ROW_WRITTEN`, `FILM_ROW_FAILED` | `FILM_DISPATCH_WRITTEN`, `FILM_DISPATCH_FAILED` |
| `FilmRecorderPageTrace` | `PAGE_TRACE_OPEN`, `PAGE_TRACE_CLOSE`, `PAGE_MOUNTED`, `PAGE_MOUNT_FAILED`, `PAGE_TRACE_ITEM`, `PAGE_TRACE_STREAM_FAILED` | `PAGE_TRACE_READY`, `PAGE_TRACED`, `PAGE_TRACE_FAILED`, `PAGE_MOUNTED`, `PAGE_MOUNT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FilmRecorderPageTrace` | `cost` | `boolean` | Measure each traced dispatch |
| `FilmRecorderPageTrace` | `steps` | `boolean` | Record each traced dispatch as replay steps |

### `std-fork-env`

the hermetic environment of a forked server as data. FORK_ENV strips the declared credential variables from the inherited environment (unless real integrations are allowed), applies the mock flags, lets the caller's environment win over those, and pins mock mode and a development NODE_ENV last so no caller can omit or override a sandbox back to a live mode. FORK_ROOT picks the fork's one project root. The credential variable list is the caller's payload; spawning the process is the host's.

```clojure
uses ForkEnv from "std/behaviors/std-fork-env"
```

Entity: `ForkEnvRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ForkEnv` | `FORK_ENV`, `FORK_ROOT` | `FORK_ENV_BUILT`, `FORK_ROOT_RESOLVED` |

### `std-github-repo`

reads a public repository: one folder's listing and one file's text. With the local knob on, each read is tried first on the folder the ALMADAR_REPOS_DIR environment variable names, which holds a checkout of each repository under its own name, and GitHub is asked only when the checkout cannot answer (the variable unset, the folder or file absent, a path that climbs with ..); every answer says where it was read in source (local or github). A local read is the files as they are on disk, committed or not, minus the names localSkip lists; a GitHub read is always the branch the knob names. GITHUB_DIR { key, repo, dir } answers GITHUB_DIR_READ { key, repo, dir, sha, entries }: the folders and then the files directly inside dir (empty for the root), each with its name, its path from the root, its kind (dir or file) and, for a file, its size in bytes; sha is the tree the listing was read from. GITHUB_TREE { key, repo } answers GITHUB_TREE_READ { key, repo, commit, sha, truncated, files } from GitHub's tree at the branch's commit (never the local checkout): every file with its path, size and content hash, in one answer, so a caller that needs the whole repository asks once instead of once per folder; a tree that could not be read answers GITHUB_TREE_FAILED { key, repo, error }. What is read from GitHub is kept in the cache folder (the cacheDir knob, under the working directory, granted in fs by the program) so every visitor of the program shares it: per repository a commit file (the branch's commit, its ETag and when it was last checked), a tree file (the whole tree at that commit, read once from the API with git/trees recursive; a tree GitHub cut short is reported by truncated on the answer) and one file per file text, named by the file's content hash from the tree. A kept tree answers for refreshMinutes with no call to GitHub; after that the next ask asks GitHub for the branch's commit with the kept ETag, and the tree is read again only when the commit moved. A check GitHub refuses or that cannot be sent answers from the kept tree. GITHUB_FILE { key, repo, path } answers GITHUB_FILE_READ { key, repo, path, text }: the tree says the file's content hash, text kept under that hash answers with no call, and otherwise the file is read from the raw file host at the commit the tree was read at and kept, so kept text can never differ from its listing; a file the tree does not list is read and not kept. When a tree is read anew, the kept texts of that repository whose hash it no longer holds are removed. Every cache file is written under a temporary name and renamed, so a reader never sees half a file; a cache folder that cannot be read or written is a miss, never a failure of the ask. The API calls carry the GITHUB_TOKEN credential as a bearer when the host holds one (5,000 calls an hour instead of the 60 a caller with none gets) and are sent without it when it does not. A listing or a file that could not be read answers GITHUB_DIR_FAILED or GITHUB_FILE_FAILED { key, repo, error }, never an empty listing or empty text. key comes back on every answer. The owner knob holds the account every repository is read under; the agent knob is the name sent to the API, which refuses a caller that gives none.

```clojure
uses GithubRepo from "std/behaviors/std-github-repo"
```

Entity: `GithubRepoRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RepoTree` | `GITHUB_DIR`, `GITHUB_PIN`, `GITHUB_TREE`, `LOCAL_MISSED`, `LOCAL_LISTED`, `LOCAL_NEXT`, `LOCAL_SIZED`, `GITHUB_TREE_ASK`, `HEAD_FILE`, `HEAD_CACHED`, `HEAD_FILE_MISSED`, `TREE_CACHED`, `TREE_FILE`, `TREE_FILE_MISSED`, `TREE_FETCH`, `TREE_REPLIED`, `TREE_NOT_SENT`, `TREE_FALLBACK`, `STALE_CACHED`, `STALE_FILE`, `STALE_FILE_MISSED`, `TREE_FAILED`, `TEXTS_LISTED`, `CACHE_DROP`, `CACHE_DROPPED`, `CACHE_WRITE`, `CACHE_WRITTEN`, `CACHE_DONE`, `CACHE_FAILED`, `GITHUB_TREE_KEPT` | `GITHUB_DIR_READ`, `GITHUB_DIR_FAILED`, `GITHUB_PINNED`, `GITHUB_PIN_FAILED`, `GITHUB_TREE_READ`, `GITHUB_TREE_FAILED`, `GITHUB_TREE_KEPT`, `GITHUB_TREE_ASK`, `TREE_FETCH`, `HEAD_CACHED`, `TREE_CACHED`, `STALE_CACHED`, `CACHE_WRITE`, `CACHE_DROP`, `TREE_FALLBACK`, `TREE_FAILED`, `LOCAL_NEXT`, `TREE_REQUEST` |
| `RepoFile` | `GITHUB_FILE`, `LOCAL_FILE_READ`, `LOCAL_FILE_MISSED`, `GITHUB_FILE_ASK`, `PINNED`, `TEXT_FILE`, `TEXT_FILE_MISSED`, `PIN_FAILED`, `CACHE_WRITE`, `CACHE_WRITTEN`, `CACHE_DONE`, `CACHE_FAILED`, `FILE_FETCH`, `FILE_REPLIED`, `FILE_NOT_SENT` | `GITHUB_FILE_READ`, `GITHUB_FILE_ASK`, `GITHUB_PIN_ASK`, `GITHUB_FILE_FAILED`, `FILE_REQUEST`, `FILE_FETCH`, `CACHE_WRITE` |
| `TreeRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `TreeRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `TreeRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `TreeHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `TreeHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `FileRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `FileRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `FileRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `FileHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `FileHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RepoTree` | `agent` | `string` | Caller name |
| `RepoTree` | `branch` | `string` | Branch |
| `RepoTree` | `cacheDir` | `string` | Cache folder |
| `RepoTree` | `local` | `boolean` | Local checkout first |
| `RepoTree` | `localSkip` | `[string]` | Local names left out |
| `RepoTree` | `owner` | `string` | Owner |
| `RepoTree` | `refreshMinutes` | `number` | Minutes a tree is trusted |
| `RepoFile` | `cacheDir` | `string` | Cache folder |
| `RepoFile` | `local` | `boolean` | Local checkout first |
| `RepoFile` | `owner` | `string` | Owner |
| `TreeRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `TreeRequest` | `bytesType` | `string` | Bytes content type |
| `TreeRequest` | `formEncoding` | `string` | Form encoding |
| `TreeRequest` | `formType` | `string` | Form content type |
| `TreeRequest` | `hostEnv` | `string` | Host variable |
| `TreeRequest` | `jsonType` | `string` | JSON content type |
| `TreeRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `TreeRequest` | `nextMarkers` | `[string]` | Next markers |
| `TreeRequest` | `paginations` | `[string]` | Paginations |
| `TreeRequest` | `portEnv` | `string` | Port variable |
| `TreeRequest` | `queryEncoding` | `string` | Query encoding |
| `TreeRequest` | `textType` | `string` | Text content type |
| `TreeRequest` | `timeoutMs` | `number` | Request timeout |
| `TreeRequest` | `tlsEnv` | `string` | TLS variable |
| `TreeRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `TreeRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `TreeHttp` | `alpn` | `[string]` | ALPN |
| `TreeHttp` | `bodyMethods` | `[string]` | Body methods |
| `TreeHttp` | `chunkSizePattern` | `string` | Chunk size |
| `TreeHttp` | `credential` | `secret` | Credential |
| `TreeHttp` | `credentialEncode` | `string` | Credential encode |
| `TreeHttp` | `credentialHeader` | `string` | Credential header |
| `TreeHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `TreeHttp` | `credentialIn` | `string` | Credential placement |
| `TreeHttp` | `credentialName` | `string` | Credential name |
| `TreeHttp` | `credentialOptional` | `boolean` | Credential optional |
| `TreeHttp` | `credentialPrefix` | `string` | Credential prefix |
| `TreeHttp` | `credentialScope` | `string` | Credential scope |
| `TreeHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `TreeHttp` | `framingHeaders` | `[string]` | Framing headers |
| `TreeHttp` | `hexDigits` | `string` | Hex digits |
| `TreeHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `TreeHttp` | `keepAlive` | `boolean` | Keep the connection |
| `TreeHttp` | `lengthPattern` | `string` | Content length |
| `TreeHttp` | `maxBody` | `number` | Largest body |
| `TreeHttp` | `maxHead` | `number` | Largest head |
| `TreeHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `TreeHttp` | `pool` | `string` | Connection pool |
| `TreeHttp` | `poolUses` | `number` | Calls per pooled socket |
| `TreeHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `TreeHttp` | `recvBytes` | `number` | Read size |
| `TreeHttp` | `serverName` | `string` | Server name |
| `TreeHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `TreeHttp` | `statusLinePattern` | `string` | Status line |
| `TreeHttp` | `stepOwner` | `string` |  |
| `TreeHttp` | `streams` | `[string]` | Streams |
| `TreeHttp` | `targetPattern` | `string` | Target |
| `TreeHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `TreeHttp` | `tokenPattern` | `string` | Token |
| `TreeHttp` | `valuePattern` | `string` | Header value |
| `FileRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `FileRequest` | `bytesType` | `string` | Bytes content type |
| `FileRequest` | `formEncoding` | `string` | Form encoding |
| `FileRequest` | `formType` | `string` | Form content type |
| `FileRequest` | `hostEnv` | `string` | Host variable |
| `FileRequest` | `jsonType` | `string` | JSON content type |
| `FileRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `FileRequest` | `nextMarkers` | `[string]` | Next markers |
| `FileRequest` | `paginations` | `[string]` | Paginations |
| `FileRequest` | `portEnv` | `string` | Port variable |
| `FileRequest` | `queryEncoding` | `string` | Query encoding |
| `FileRequest` | `textType` | `string` | Text content type |
| `FileRequest` | `timeoutMs` | `number` | Request timeout |
| `FileRequest` | `tlsEnv` | `string` | TLS variable |
| `FileRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `FileRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `FileHttp` | `alpn` | `[string]` | ALPN |
| `FileHttp` | `bodyMethods` | `[string]` | Body methods |
| `FileHttp` | `chunkSizePattern` | `string` | Chunk size |
| `FileHttp` | `credential` | `secret` | Credential |
| `FileHttp` | `credentialEncode` | `string` | Credential encode |
| `FileHttp` | `credentialHeader` | `string` | Credential header |
| `FileHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `FileHttp` | `credentialIn` | `string` | Credential placement |
| `FileHttp` | `credentialName` | `string` | Credential name |
| `FileHttp` | `credentialOptional` | `boolean` | Credential optional |
| `FileHttp` | `credentialPrefix` | `string` | Credential prefix |
| `FileHttp` | `credentialScope` | `string` | Credential scope |
| `FileHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `FileHttp` | `framingHeaders` | `[string]` | Framing headers |
| `FileHttp` | `hexDigits` | `string` | Hex digits |
| `FileHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `FileHttp` | `keepAlive` | `boolean` | Keep the connection |
| `FileHttp` | `lengthPattern` | `string` | Content length |
| `FileHttp` | `maxBody` | `number` | Largest body |
| `FileHttp` | `maxHead` | `number` | Largest head |
| `FileHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `FileHttp` | `pool` | `string` | Connection pool |
| `FileHttp` | `poolUses` | `number` | Calls per pooled socket |
| `FileHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `FileHttp` | `recvBytes` | `number` | Read size |
| `FileHttp` | `serverName` | `string` | Server name |
| `FileHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `FileHttp` | `statusLinePattern` | `string` | Status line |
| `FileHttp` | `stepOwner` | `string` |  |
| `FileHttp` | `streams` | `[string]` | Streams |
| `FileHttp` | `targetPattern` | `string` | Target |
| `FileHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `FileHttp` | `tokenPattern` | `string` | Token |
| `FileHttp` | `valuePattern` | `string` | Header value |

### `std-guest-denial-probe`

a page that asks for a file it holds no grant to read, so a guest session must report one denied operation: the path is computed from the entity, so only the kernel can refuse it. It is the control of the reads-only sweep: a sweep that opens this page and reports no denial cannot be trusted when it reports none elsewhere.

```clojure
uses GuestDenialProbe from "std/behaviors/std-guest-denial-probe"
```

Entity: `GuestDenialProbeRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GuestDenialProbe` | `PROBE_READ`, `PROBE_REFUSED` | none |

### `std-guest-read-plan`

works out, from resolved programs alone, which pages of the installed behaviors can be opened without changing anything. READ_PLAN_PAGES { program } answers READ_PLAN_PAGED: a page is read-only when nothing reachable from the INIT, $MOUNT and tick effects of its traits is an operator of the writeHeads knob. Reachable means following every emit and every emit route by event name, through trait listens, over every transition of that event in any state: the walk over-approximates, so a page it clears cannot reach a write and a page it refuses may only reach one behind a click. A behavior is closed when its startup or the page it opens on can reach a write, since a guest runs those before any route is chosen. A page with access authenticated is listed apart as needing sign-in and never opened: an anonymous guest is refused it. READ_PLAN_START lists the behaviors of the paths, exposure and level knobs, less the skipTopics knob, resolves them one at a time, and answers READ_PLAN_READY { targets, coverage }, where coverage names everything left out and why. A call-service always counts as a write: a program does not declare which service actions only read.

```clojure
uses GuestReadPlan from "std/behaviors/std-guest-read-plan"
```

Entity: `GuestReadPlanRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GuestReadPlan` | `READ_PLAN_START`, `READ_PLAN_LISTED`, `READ_PLAN_LIST_FAILED`, `READ_PLAN_NEXT`, `READ_PLAN_RESOLVED`, `READ_PLAN_UNRESOLVED`, `READ_PLAN_PAGES`, `READ_PLAN_PAGED` | `READ_PLAN_NEXT`, `READ_PLAN_PAGES`, `READ_PLAN_PAGED`, `READ_PLAN_READY`, `READ_PLAN_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GuestReadPlan` | `exposure` | `[string]` | Catalog exposure |
| `GuestReadPlan` | `level` | `string` | Catalog level |
| `GuestReadPlan` | `paths` | `[string]` | Catalog paths |
| `GuestReadPlan` | `skipTopics` | `[string]` | Catalog topics left out |
| `GuestReadPlan` | `writeHeads` | `[string]` | Operators that count as a write |

### `std-guest-session`

runs a program picked at run time as a guest session on the kernel, and paints it. GuestSession (server) takes GUEST_OPEN { program, route? } (a resolved program value, closing any guest already open; a non-empty route is opened in the guest with program/navigate as soon as it is open), composes the personas into it (program/compose) and plans its whole mock dataset once with std-mock-seed (DATASET_PLAN), then opens the program with program/open and those rows, so a mock guest is opened with its dataset and seeds nothing page by page; it keeps the latest paint of every trait per slot (embedded children included) and emits GUEST_PAINTS { guest, paints } and GUEST_MOVED { guest, moves } (the transitions its traits took); a failed open is GUEST_ERROR { message }, a failed step is GUEST_NOTICE { message }, and GUEST_FAIL { message } lets the host that could not obtain a program say so the same way. GUEST_NAVIGATE { guest, route } opens that route in the guest with program/navigate. GUEST_SEND { guest, address, event, payload } (from the stage, or from a composer through GuestOpener STAGE_SEND) steps the guest with program/dispatch when guest is the open one and is ignored for any other; GUEST_RESET closes it. GUEST_CLEARED { guest } tells the painter that guest is gone, and the painter clears only the guest it shows, so a late clear of an earlier guest never wipes the next. GuestStage (client) keeps the paint, shows one guest-view for the configured slot holding the paint of every page-root trait in paint order (never an embedded child's; its source is the first root), and hands it every paint of the guest so an embedded @trait.X resolves to the guest's trait (a skeleton until the guest has painted, an alert when it failed) and turns a control of the guest it shows into GUEST_SEND. The host composes the traits under these names, supplies the program value, and embeds GuestStage inside its own chrome with @trait.GuestStage. Knob runs (server by default, on GuestSession and GuestLocal, keep them equal): with runs client, meant only for mock integrations, GuestSession ignores GUEST_OPEN and GuestLocal (client) opens the guest inside the viewer's browser kernel with program/open local, steps it with program/dispatch, navigates it with program/navigate and closes it with program/close, each carrying local, and emits the same GUEST_PAINTS, GUEST_MOVED, GUEST_ERROR, GUEST_NOTICE and GUEST_CLEARED GuestStage paints. program/compose runs only on the server, so under runs client the caller must pass an already composed program with GUEST_OPEN; the planned rows ride GUEST_LOCAL_OP rows to program/open. A local guest keeps its rows in its own in-memory store; persisting them to IndexedDB across reloads is not built. A split guest's host-run dispatches and pushed emits for its viewer (the dispatches of a GUEST_TICKED: a dispatch for this viewer, a push to this viewer as origin, or a push to the peers of another viewer) reach the stage as GUEST_DISPATCHED, and the view folds them into the viewer's kernel as host-run dispatches and pushes.

```clojure
uses GuestSession from "std/behaviors/std-guest-session"
```

Entity: `GuestRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GuestPersonas` | `PERSONA_INFO` | `PERSONA_INFO_READ` |
| `GuestPlan` | `CORPUS_IS`, `WALK_START`, `WALK_ROW`, `SEED_STREAM`, `SEED_ROW`, `SAMPLE_BATCH`, `SAMPLE_ROWS`, `ROWS_NEXT`, `ROW_WALKED`, `RESTAMP_INPUT`, `DATASET_INPUT`, `DATASET_PLAN`, `DATASET_START`, `DS_OWNS_ENV`, `DS_OWNS_ENV_FAILED`, `DS_PATH_READ`, `DS_PROGRAM_FAILED`, `DS_PROGRAM_READ`, `DS_REGS_READY`, `DS_STORE`, `DS_LINKS`, `DS_STAMP`, `DS_RESTAMPED`, `DS_OLINK`, `AC_ASK`, `AC_ANSWER`, `AC_FAILED`, `AC_DONE`, `DS_PROJS`, `DS_PROJECTED`, `DS_WRITE_BEGIN`, `DS_WRITER`, `DS_WRITE_NEXT`, `DS_CHUNK_MOUNTED`, `DS_CHUNK_DONE`, `SEED_PERSONAS_ASK`, `DATASET_DONE`, `DATASET_FAILED`, `DS_WRITE_CHUNK`, `DS_CHUNK_WRITTEN`, `DS_CHUNK_REFUSED`, `DS_RESUME`, `DS_RESUME_MOUNTED`, `DS_RESUMED`, `DS_WRITE_FAILED`, `DS_WRITTEN`, `DERIVE_OWNERS` | `WALKED`, `ROWS_DONE`, `ROWS_BATCH_DONE`, `ROW_WALKED`, `SEED_ROW_DONE`, `STREAM_SEEDED`, `RESTAMP_DONE`, `SEED_PERSONAS`, `DATASET_DONE`, `OWNERS_DERIVED`, `OWNERS_FAILED`, `DS_STAMP`, `DS_OLINK`, `DS_PROJS`, `DS_PROJECTED`, `DS_WRITTEN`, `DS_RESTAMPED`, `DS_WRITE_FAILED`, `DS_WRITE_NEXT`, `DS_CHUNK_WRITTEN`, `DS_CHUNK_REFUSED`, `DS_WRITER`, `DS_REGS_READY`, `DS_WRITE_BEGIN`, `AC_ASK`, `AC_ANSWER`, `AC_FAILED`, `AC_DONE`, `ACCESS_CHECK_FAILED`, `DATASET_PLANNED`, `DATASET_FAILED`, `CORPUS_ASK`, `ROWS_NEXT`, `DS_STORE`, `WALK_ROW`, `DS_OWNS_ENV`, `DS_OWNS_ENV_FAILED`, `DS_PROGRAM_READ`, `DS_PROGRAM_FAILED`, `DS_LINKS` |
| `GuestPlanStream` | `CORPUS_ASK`, `SEED`, `DRAW_INT`, `DRAW_BOOL`, `DRAW_WORDS`, `DRAW_EMAIL`, `DRAW_URL`, `DRAW_PHONE`, `DRAW_UUID`, `DRAW_PAST_DATE`, `DRAW_STRADDLING_DATE` | `CORPUS_IS`, `MOCK_DRAWN` |
| `GuestKernel` | `KERNEL_LOAD`, `KERNEL_ATTACH`, `KERNEL_MOUNT_SEEDS`, `KERNEL_MOUNT`, `KERNEL_DISPATCH`, `KERNEL_TICK`, `KERNEL_LEG`, `KERNEL_FRAMES_READ`, `KERNEL_SESSION_END`, `KERNEL_COMPLETE`, `KERNEL_SCHEDULE`, `KERNEL_READ`, `KERNEL_GUEST`, `KERNEL_OWNERS`, `KERNEL_ROWS`, `KERNEL_FACTS`, `KERNEL_CHECK`, `KERNEL_OPEN_FAILED`, `KERNEL_SCHEDULE_NEXT`, `KERNEL_PARK`, `KERNEL_ENDS_DUE`, `KERNEL_RUN`, `KERNEL_NEXT`, `KERNEL_SETTLED`, `KERNEL_SETTLE_FAILED`, `KERNEL_STEP_REFUSED`, `KERNEL_SUBMITTED`, `KERNEL_STEPPED` | `KERNEL_ROWS`, `KERNEL_FACTS`, `KERNEL_OPEN_ASK`, `KERNEL_SETTLE_ASK`, `KERNEL_RUN`, `KERNEL_NEXT`, `KERNEL_STEPPED`, `KERNEL_SUBMITTED`, `KERNEL_STEP_REFUSED`, `KERNEL_READ`, `KERNEL_CHECK`, `KERNEL_GUEST`, `KERNEL_FRAMES`, `KERNEL_OPENED`, `KERNEL_FAILED`, `KERNEL_SCHEDULE_NEXT`, `KERNEL_PARK`, `KERNEL_QUEUED`, `KERNEL_SCHEDULED`, `KERNEL_SESSION_END`, `KERNEL_ENDS_DUE`, `KERNEL_SESSION_ENDING`, `KERNEL_SESSION_ENDED`, `KERNEL_DISPATCHED` |
| `GuestKernelSettler` | `KERNEL_SETTLE_ASK`, `KERNEL_SETTLER_SETTLED`, `KERNEL_SETTLER_REFUSED` | `KERNEL_SETTLER_DONE`, `KERNEL_SETTLER_FAILED` |
| `GuestSession` | `GUEST_OPEN`, `GUEST_FAIL`, `GUEST_RESET`, `GUEST_REACH`, `GUEST_OPENED`, `GUEST_FAILED`, `GUEST_TICKED`, `GUEST_TICKS_FAILED`, `GUEST_CLOSED`, `GUEST_CLOSE_FAILED`, `GUEST_PREPARE`, `GUEST_PLANNED`, `GUEST_PLAN_FAILED`, `GUEST_PERSONA_INFO_READ`, `GUEST_PERSONAS_RESOLVED`, `GUEST_COMPOSED`, `GUEST_LIVE_DIR_READY`, `GUEST_LIVE_CHECKED`, `GUEST_LIVE_TARGET`, `GUEST_LIVE_LINKED`, `GUEST_PERSONAS_ASK`, `GUEST_NAVIGATE`, `GUEST_SEND`, `GUEST_LEG`, `GUEST_LAZY`, `GUEST_INPUT_SEND`, `GUEST_PERSONA_PICK`, `GUEST_NAVIGATED`, `GUEST_FOLLOWED`, `GUEST_NAVIGATE_FAILED`, `GUEST_STEPPED`, `GUEST_STEP_FAILED`, `GUEST_KERNEL_PICK`, `GUEST_INTEGRATIONS_PICK`, `GUEST_PICK_READ`, `GUEST_PICK_FAILED`, `GUEST_TRACE_ASK`, `GUEST_TRACE_READ`, `GUEST_TRACE_FAILED`, `GUEST_TRACE_REVEAL`, `GUEST_REVEAL_READ`, `GUEST_REVEAL_FAILED`, `GUEST_REVEAL_ANSWERED`, `GUEST_REVEAL_DENIED`, `GUEST_KERNEL_CLIENT_READ`, `GUEST_PERSONAS_STEPPED`, `GUEST_PERSONAS_FAILED`, `GUEST_PERSONA_ACTED`, `GUEST_CLIENT_HELD`, `GUEST_LEG_AGAIN`, `GUEST_VIEWER_SIGNED`, `GUEST_LEG_ANSWERED`, `GUEST_KERNEL_WORK`, `GUEST_KERNEL_NEXT`, `GUEST_KERNEL_BEGUN`, `GUEST_KERNEL_PROGRAM_READ`, `GUEST_KERNEL_PROGRAM_UNREAD`, `GUEST_KERNEL_ABANDONED`, `GUEST_KERNEL_ABANDON_FAILED`, `GUEST_KERNEL_OPENED`, `GUEST_KERNEL_RAN`, `GUEST_KERNEL_BOOTED`, `GUEST_LEG_FINISHED`, `GUEST_KERNEL_FAILURE`, `GUEST_LEG_FAILED`, `GUEST_LAZY_ANSWERED`, `GUEST_LAZY_FAILED`, `GUEST_ASK_RETURN`, `GUEST_ASK_REFUSE`, `GUEST_CREDENTIAL`, `GUEST_VIEWER_CREDENTIAL_ANSWERED`, `GUEST_VIEWER_SETTLE`, `GUEST_CREDENTIAL_ANSWERED`, `GUEST_CREDENTIAL_FAILED` | `GUEST_KERNEL_ATTACH`, `GUEST_KERNEL_WORK`, `GUEST_KERNEL_NEXT`, `GUEST_KERNEL_FAILURE`, `GUEST_KERNEL_BEGUN`, `GUEST_KERNEL_BOOTED`, `GUEST_LEG_FINISHED`, `GUEST_STEPPED`, `GUEST_PERSONAS_STEPPED`, `GUEST_FAIL`, `GUEST_PLAN`, `GUEST_PERSONA_ACTED`, `GUEST_VIEWER_CREDENTIAL_ANSWERED`, `GUEST_CREDENTIAL_ANSWERED`, `GUEST_VIEWER_SIGNED`, `GUEST_STEP_FAILED`, `GUEST_PERSONAS_FAILED`, `GUEST_CREDENTIAL_FAILED`, `GUEST_KERNEL_LEG`, `GUEST_KERNEL_MOUNT_SEEDS`, `GUEST_LOCAL_OP`, `GUEST_CLIENT`, `GUEST_LEG_DONE`, `GUEST_LAZY_DONE`, `GUEST_DISPATCHED`, `GUEST_VIEW_RESET`, `GUEST_VIEWER`, `GUEST_VIEWER_SETTLE`, `GUEST_LEG_AGAIN`, `GUEST_PAINTS`, `GUEST_HOST_ASKS`, `GUEST_ERROR`, `GUEST_READY`, `GUEST_MOVED`, `GUEST_ROUTED`, `GUEST_LOST`, `GUEST_SIGN_IN`, `GUEST_NOTICE`, `GUEST_CLEARED`, `GUEST_THEME`, `GUEST_PERSONAS`, `GUEST_INTEGRATIONS`, `GUEST_TRACE`, `GUEST_TRACE_REVEALED`, `GUEST_REOPEN`, `GUEST_OPENED`, `GUEST_FAILED`, `GUEST_TICKED`, `GUEST_TICKS_FAILED`, `GUEST_CREDENTIAL`, `GUEST_NAVIGATED`, `GUEST_FOLLOWED`, `GUEST_NAVIGATE_FAILED`, `GUEST_CLOSED`, `GUEST_CLOSE_FAILED`, `GUEST_PREPARE`, `GUEST_PERSONA_INFO_ASK`, `GUEST_PERSONAS_ASK`, `GUEST_PERSONAS_RESOLVED`, `GUEST_PLANNED`, `GUEST_PLAN_FAILED`, `GUEST_LIVE_DIR_READY`, `GUEST_LIVE_CHECKED`, `GUEST_LIVE_TARGET`, `GUEST_LIVE_LINKED`, `GUEST_PICK_READ`, `GUEST_PICK_FAILED`, `GUEST_KERNEL_CLIENT_READ`, `GUEST_COMPOSED`, `GUEST_TRACE_READ`, `GUEST_TRACE_FAILED`, `GUEST_REVEAL_READ`, `GUEST_REVEAL_FAILED`, `GUEST_REVEAL_ANSWERED`, `GUEST_REVEAL_DENIED` |
| `GuestOpener` | `STAGE_OPEN`, `START_ROUTE`, `STAGE_SHOW`, `STAGE_CLOSE`, `STAGE_SEND`, `STAGE_RESOLVED`, `STAGE_RESOLVE_FAILED` | `GUEST_OPEN`, `GUEST_FAIL`, `GUEST_RESET`, `GUEST_SEND`, `GUEST_REACH`, `STAGE_RESOLVED`, `STAGE_RESOLVE_FAILED` |
| `GuestStage` | `GUEST_PAINTS`, `GUEST_ERROR`, `GUEST_SIGN_IN`, `GUEST_SESSION_MISSING`, `GUEST_SIGN_IN_CHOSEN`, `GUEST_GOOGLE_IN`, `GUEST_GOOGLE_FAILED`, `GUEST_NOTICE`, `GUEST_PERSONAS`, `GUEST_INTEGRATIONS`, `GUEST_INTEGRATIONS_CHOSEN`, `GUEST_KERNEL_CHOSEN`, `GUEST_DEPLOY_CHOSEN`, `GUEST_DEPLOY_ANSWERED`, `GUEST_PERSONA_CHOSEN`, `GUEST_TRACE_TOGGLED`, `GUEST_TRACE_CLOSED`, `GUEST_TRACE`, `GUEST_TRACE_REVEAL_CHOSEN`, `GUEST_TRACE_REVEALED`, `GUEST_THEME`, `GUEST_THEME_OVERRIDE`, `GUEST_CLEARED`, `GUEST_INPUT_PICKED`, `GUEST_INPUT_TYPED`, `GUEST_INPUT_SENT`, `GUEST_HOST_ASKS`, `GUEST_ASK_ANSWERED`, `GUEST_ASK_FAILED`, `GUEST_CLIENT`, `GUEST_LEG_SENT`, `GUEST_LEG_DONE`, `GUEST_LAZY_SENT`, `GUEST_LAZY_DONE`, `GUEST_LAZY_TAKEN`, `GUEST_DISPATCHED`, `GUEST_VIEW_RESET`, `GUEST_VIEWER`, `GUEST_VIEW_SIGN_IN`, `GUEST_VIEW_MOVED`, `GUEST_LEG_TAKEN`, `GUEST_DISPATCHES_TAKEN`, `GUEST_CONTROL`, `GUEST_ROUTE`, `GUEST_SHOWN` | `GUEST_SHOWN`, `GUEST_CLIENT_HELD`, `GUEST_SEND`, `GUEST_ASK_RETURN`, `GUEST_ASK_REFUSE`, `GUEST_NAVIGATE`, `GUEST_LEG`, `GUEST_LAZY`, `GUEST_VIEW_MOVES`, `GUEST_PERSONA_PICK`, `GUEST_INTEGRATIONS_PICK`, `GUEST_DEPLOY`, `GUEST_KERNEL_PICK`, `GUEST_TRACE_ASK`, `GUEST_CREDENTIAL`, `GUEST_INPUT_SEND`, `GUEST_TRACE_REVEAL` |
| `GuestLocal` | `GUEST_LOCAL_OP` | `GUEST_OPENED`, `GUEST_FAILED`, `GUEST_STEPPED`, `GUEST_STEP_FAILED`, `GUEST_PERSONAS_STEPPED`, `GUEST_PERSONAS_FAILED`, `GUEST_PERSONA_ACTED`, `GUEST_NAVIGATED`, `GUEST_FOLLOWED`, `GUEST_NAVIGATE_FAILED`, `GUEST_CLOSED`, `GUEST_CLOSE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GuestPlan` | `base` | `instant` | Relative-date base |
| `GuestPlan` | `count` | `number` | Rows per entity |
| `GuestPlan` | `defaultPersona` | `string` | Default persona |
| `GuestPlan` | `epoch` | `instant` | Epoch |
| `GuestPlan` | `restampOnPersona` | `boolean` | Restamp on persona switch |
| `GuestPlan` | `seed` | `number` | Sampler seed |
| `GuestPlan` | `seedOrbital` | `string` | Seeding orbital |
| `GuestPlan` | `seedTargets` | `[entity]` | Seed targets |
| `GuestPlan` | `seedTrait` | `string` | Seeding trait |
| `GuestPlan` | `stepOwner` | `string` |  |
| `GuestPlan` | `stepsPerDispatch` | `number` | Steps per dispatch |
| `GuestPlan` | `writeChunk` | `number` | Rows per write |
| `GuestPlanStream` | `epoch` | `instant` | Clock default |
| `GuestPlanStream` | `stepOwner` | `string` |  |
| `GuestPlanStream` | `words` | `[string]` | Word corpus |
| `GuestKernel` | `askBound` | `number` | Held asks |
| `GuestKernel` | `browserHalf` | `boolean` | Browser half |
| `GuestKernel` | `hostedGuests` | `boolean` | Hosted guests |
| `GuestKernel` | `mailBound` | `number` | Mail per owner |
| `GuestKernel` | `postponedBound` | `number` | Postponed per instance |
| `GuestKernel` | `stepFacts` | `boolean` | Step facts |
| `GuestSession` | `followNavigations` | `boolean` | Follow the guest's own navigation |
| `GuestSession` | `guestEnv` | `[string]` | Guest environment |
| `GuestSession` | `integrationsRefused` | `string` | Real integrations refused |
| `GuestSession` | `liveAudience` | `string` | Audience a live guest accepts sign-ins for (OIDC_AUDIENCE) |
| `GuestSession` | `liveAuthProvider` | `string` | Sign-in provider a live guest verifies its viewers against (AUTH_PROVIDER) |
| `GuestSession` | `liveRoot` | `string` | Live guest folders |
| `GuestSession` | `mockDevIssuer` | `string` | Development issuer a mocked guest signs its personas in through |
| `GuestSession` | `mockSignIn` | `string` | How a mocked guest denied a page signs in |
| `GuestSession` | `program` | `boolean` | Program port |
| `GuestSession` | `revealRefused` | `string` | Reveal refused |
| `GuestSession` | `runs` | `string` | Where a mock guest runs |
| `GuestSession` | `signInNeeded` | `string` | Notice when a mocked guest is denied a page |
| `GuestSession` | `signInReason` | `string` | Prefix of the reason a guest gives for refusing a credential |
| `GuestSession` | `signInRefused` | `string` | Notice when a guest refuses a signed-in credential |
| `GuestSession` | `split` | `boolean` | Run client traits in the viewer |
| `GuestSession` | `trustGuestGrants` | `boolean` | Keep the grants the guest's program declares |
| `GuestStage` | `className` | `string` | Class name |
| `GuestStage` | `deployButton` | `boolean` | Deploy button |
| `GuestStage` | `deployLabel` | `string` | Deploy label |
| `GuestStage` | `deployedLabel` | `string` | Deployed link label |
| `GuestStage` | `errorTitle` | `string` | Error title |
| `GuestStage` | `integrationsLabel` | `string` | Integrations label |
| `GuestStage` | `integrationsSwitch` | `boolean` | Integrations switch |
| `GuestStage` | `kernelLabel` | `string` | Kernel label |
| `GuestStage` | `kernelSwitch` | `boolean` | Kernel switch |
| `GuestStage` | `pending` | `string` | Placeholder |
| `GuestStage` | `pendingRows` | `number` | Placeholder rows |
| `GuestStage` | `personasLabel` | `string` | Personas label |
| `GuestStage` | `reportMoves` | `boolean` | Report moves |
| `GuestStage` | `signInLabel` | `string` | Sign-in button |
| `GuestStage` | `signInMessage` | `string` | Sign-in message |
| `GuestStage` | `signInTitle` | `string` | Sign-in title |
| `GuestStage` | `slot` | `string` | Guest slot |
| `GuestStage` | `traceButton` | `boolean` | Trace button |
| `GuestStage` | `traceLabel` | `string` | Trace label |
| `GuestStage` | `traceOwnMemory` | `string` | Own memory |
| `GuestStage` | `traceTitle` | `string` | Trace title |
| `GuestStage` | `unpaintedNothing` | `string` | Nothing painted |
| `GuestStage` | `unpaintedOthers` | `string` | Other slots painted |
| `GuestStage` | `unpaintedTitle` | `string` | Unpainted title |

### `std-key-chord`

key-chord matching for keyboard routing. KEY_CHORD spells Control+Alt+Shift+Meta+key; KEY_MAP_CODE spells Mod+Shift+Alt+code; RESOLVE_KEY_MAP finds the event a keyMap declares for a key event (a modified entry wins over the bare code, a bare entry still fires under undeclared modifiers, an editable target never routes); IS_EDITABLE says whether an element swallows keystrokes; MERGE_CAPTURE unions capture tables (keys union per target, mode any wins, distinct modes sorted and joined with a bar); ROUTE_KEY routes one keydown to the focused editor or the shell and says whether the key is captured, and skips a composition keydown.

```clojure
uses KeyChord from "std/behaviors/std-key-chord"
```

Entity: `KeyChordRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `KeyChord` | `KEY_CHORD`, `KEY_MAP_CODE`, `RESOLVE_KEY_MAP`, `IS_EDITABLE`, `MERGE_CAPTURE`, `ROUTE_KEY` | `KEY_RESULT` |

### `std-launchpad-orb`

the launchpad's Orb view: this machine as one orb with the programs around it as stars, redrawn each time ORB_STATE { machine, stars } arrives. The machine is the centre node, labelled with its own label (the host puts its CPU and memory there); a running or starting star sits on the first ring and its size grows with its weight in bytes (minSize plus scale times the square root of the megabytes, held between minSize and maxSize); its colour is the one the colours knob names for its kind (the host's mock and production), or the freshColor knob while it is starting, and a kind the knob does not name takes the graph's own palette; a stopped star hangs on the outer ring from a hub node labelled by the hubLabel knob, dimmed to stoppedColor at minSize. Clicking a star selects it (and, with the openOnClick knob, also opens or reopens it) and shows its actions: Open and Close for an open or starting one (ORB_OPEN { id }, ORB_STOP { id }), Reopen for a stopped one (ORB_RELAUNCH { id }); clicking the machine or the hub clears the selection, and a state that no longer holds the selected star clears it too. The layout is the graph view's radial one, so the rings are fixed by depth from the machine. The look comes from the theme's own tokens.

```clojure
uses LaunchpadOrb from "std/behaviors/std-launchpad-orb"
```

Entity: `OrbRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SystemOrb` | `ORB_SHOWN`, `ORB_STATE`, `NODE_CLICK`, `STAR_OPEN`, `STAR_STOP`, `STAR_RELAUNCH` | `ORB_SHOWN`, `ORB_OPEN`, `ORB_STOP`, `ORB_RELAUNCH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SystemOrb` | `colors` | `Map<string,string>` | Colour of each kind |
| `SystemOrb` | `freshColor` | `string` | Starting colour |
| `SystemOrb` | `graphHeight` | `number` | Orb height |
| `SystemOrb` | `hint` | `string` | Hint |
| `SystemOrb` | `hubLabel` | `string` | Outer ring label |
| `SystemOrb` | `machineColor` | `string` | Machine colour |
| `SystemOrb` | `machineSize` | `number` | Machine size |
| `SystemOrb` | `maxSize` | `number` | Largest star |
| `SystemOrb` | `minSize` | `number` | Smallest star |
| `SystemOrb` | `openOnClick` | `boolean` | Open on click |
| `SystemOrb` | `scale` | `number` | Growth per square-root megabyte |
| `SystemOrb` | `stoppedColor` | `string` | Stopped colour |
| `SystemOrb` | `title` | `string` | Title |

### `std-launchpad-recents`

the behaviors launched from the launchpad, remembered per machine in ~/.almadar/launchpad/recents.json. RECENTS_LOAD reads the file: a file that does not exist (os/read-file's not-found failure, and only that one) is an empty list, a file that is not a list of entries or any other failure answers RECENTS_FAILED { error }, and a good list answers RECENTS_LOADED { items }. RECENT_ADD { behavior, label, kind, command } puts the behavior first, drops its earlier entry, creates ~/.almadar/launchpad and writes the whole list back; an add that arrives before the file was read (a fresh store, or one a reload reset) is held and the file is read first, so the held adds go on top of what the file holds and the file is never written from a list that was not read; RECENTS_CHANGED { items } answers the list after the write succeeded and RECENTS_FAILED when the directory or the file could not be written (the list in memory is still the new one, so the row stays for the session). Entries are kept in full: nothing is dropped but the earlier entry of the same behavior.

```clojure
uses LaunchpadRecents from "std/behaviors/std-launchpad-recents"
```

Entity: `RecentsRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RecentsStore` | `RECENTS_LOAD`, `RECENTS_READ`, `RECENTS_READ_FAILED`, `RECENT_ADD`, `RECENTS_DIR`, `RECENTS_WRITTEN`, `RECENTS_WRITE_FAILED` | `RECENTS_LOADED`, `RECENTS_CHANGED`, `RECENTS_FAILED`, `RECENTS_READ`, `RECENTS_READ_FAILED`, `RECENTS_DIR`, `RECENTS_WRITTEN`, `RECENTS_WRITE_FAILED` |

### `std-launchpad-updates`

the launchpad's view of the update record orb's update notice keeps in ~/.orb/.update-check.json ({ checkedAt, available [[name, installed, newest, store]], urgent [[store, applied|failed, text]] }) and the button that runs the update. UPDATES_LOAD reads the record: the record is read through std-orb-update-record, its one owner: a file that does not exist is no update (UPDATES_LOADED with nothing), a file that is not a record in that shape (another writer's, garbled) answers UPDATES_UNCHECKED, any other read failure answers UPDATES_FAILED { error }, and a good record answers UPDATES_LOADED { available, urgent } (urgent is empty when the record has none). The banner draws UPDATES_UNCHECKED as an info alert titled No update check yet, saying the record is not readable and the next due update check writes it again, never as a failed update. UPDATES_RUN { store } runs `orb update --global` for the global store and `orb update` for any other store through std-cli (the orb on PATH) and, when the run ends, answers UPDATES_RAN { store } on exit 0 or UPDATES_RUN_FAILED { store, error } (the child's stderr, or its exit code, or why orb could not start), then reads the record again either way; The banner (UpdatesBanner) reads the record at INIT and on UPDATES_REFRESH and draws, as core patterns, an info alert with an Update button per store that has available updates, a success alert per applied urgent row (advisory text and the restart text), an error alert per failed urgent row (the vulnerable version is still installed) with a Retry button, a success alert after a finished run that says the launchpad restarts if a service manager runs it, each applied alert with a Restart button (UPDATES_RESTART_PRESSED, listened as UPDATES_RESTART, the store reads os/pid and sends os/kill TERM to its own pid, so the process exits and its service manager starts it again on the new orb), and an error alert for a failed run or a failed read; no record draws nothing. A run asked while another is in flight answers UPDATES_RUN_FAILED at once.

```clojure
uses LaunchpadUpdates from "std/behaviors/std-launchpad-updates"
```

Entity: `UpdatesRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `UpdatesStore` | `UPDATES_LOAD`, `UPDATES_READ`, `UPDATES_READ_ABSENT`, `UPDATES_READ_UNREADABLE`, `UPDATES_READ_FAILED`, `UPDATES_RUN`, `UPDATES_CLI_DONE`, `UPDATES_RESTART`, `UPDATES_PID`, `UPDATES_CLI_FAILED` | `UPDATES_LOADED`, `UPDATES_UNCHECKED`, `UPDATES_FAILED`, `UPDATES_RECORD_READ`, `UPDATES_RAN`, `UPDATES_RUN_FAILED`, `UPDATES_CLI_RUN`, `UPDATES_RESTARTING`, `UPDATES_RESTART_FAILED`, `UPDATES_LOAD` |
| `UpdatesCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `UpdateRecord` | `UPDATE_RECORD_READ`, `UPDATE_RECORD_BYTES`, `UPDATE_RECORD_READ_FAILED`, `UPDATE_RECORD_WRITE`, `UPDATE_RECORD_DIR` | `UPDATE_RECORD_LOADED`, `UPDATE_RECORD_ABSENT`, `UPDATE_RECORD_UNREADABLE`, `UPDATE_RECORD_FAILED`, `UPDATE_RECORD_WRITTEN`, `UPDATE_RECORD_WRITE_FAILED`, `UPDATE_RECORD_BYTES`, `UPDATE_RECORD_READ_FAILED`, `UPDATE_RECORD_DIR` |
| `UpdatesBanner` | `UPDATES_SHOWN`, `UPDATES_LOADED`, `UPDATES_UNCHECKED`, `UPDATES_FAILED`, `UPDATES_RAN`, `UPDATES_RUN_FAILED`, `UPDATE_PRESSED`, `RESTART_PRESSED`, `UPDATES_REFRESH` | `UPDATES_SHOWN`, `UPDATES_LOAD`, `UPDATES_RUN`, `UPDATES_RESTART` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `UpdatesCli` | `binaryOutput` | `boolean` | Binary output |
| `UpdatesCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `UpdatesCli` | `cwd` | `string` | Working directory |
| `UpdatesCli` | `env` | `Map<string,string>` | Environment |
| `UpdatesCli` | `lines` | `boolean` | Line events |
| `UpdatesCli` | `passEnv` | `[string]` | Host variables passed through |
| `UpdatesCli` | `priority` | `string` | Scheduling priority |
| `UpdatesCli` | `stdio` | `string` | Standard streams |
| `UpdatesCli` | `stepOwner` | `string` |  |

### `std-log-levels`

the logging console's level arithmetic as data. LOG_TOGGLE turns a namespace group on (INFO, DEBUG with detail) or off (WARN) by setting its key:* level, its exact name when a logger has it, and clearing every explicit level beneath it so the choice holds for all of them. LOG_DETAIL moves the shown explicit levels between INFO and DEBUG. LOG_SHOWN counts the namespaces logging at INFO or more detailed. Reading and applying the live levels is the host's.

```clojure
uses LogLevels from "std/behaviors/std-log-levels"
```

Entity: `LogLevelsRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LogLevels` | `LOG_TOGGLE`, `LOG_DETAIL`, `LOG_SHOWN` | `LOG_CHANGES`, `LOG_SHOWN_COUNT` |

### `std-lolo-review`

reviews the .lolo file open in an editor one transition at a time, and flags the transitions that need attention. Only a path ending in fileSuffix is reviewed; any other file gets no flags and no popover. After an edit and analyzeMs of quiet it asks for the file's transitions (TRANSITIONS_OF, std-lolo-transitions), who last changed each line (GIT_STEP blame of the unsaved text, std-git) and each transition's nearest transitions in the catalog (TV_NEAREST, std-transition-vectors, whose index of the installed packages named by indexPackages it asks for once with TV_INDEX_PACKAGES), and paints DECORATE source review: review-recent over a transition with a line not committed or committed within recentHours, review over one whose most similar catalog transition scores below driftThreshold (its shape departs from every known one). When the cursor or the pointer rests dwellMs on a transition, or REVIEW_NOW asks, it shows a POPOVER over that transition at once with its edit recency and nearest catalog transitions, then asks the model (LLM_GENERATE, std-llm) to judge it against the rules in config — each a one-line rule with the EXEC or CLAUDE.md rule it comes from — and adds the answer while the popover stays open; the answer is kept per transition and file version (pointer|version). Leaving the transition closes the popover and cancels a pending answer (LLM_CANCEL). The composer routes each request to its atom and each answer back.

```clojure
uses LoloReview from "std/behaviors/std-lolo-review"
```

Entity: `LoloReview` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoloReview` | `BUFFER_EDITED`, `TRANSITIONS`, `TRANSITIONS_FAILED`, `GIT_DONE`, `GIT_FAILED`, `TV_PEERS`, `TV_PROGRESS`, `TV_READY`, `TV_REFUSED`, `FLAG`, `CURSOR_MOVED`, `EDITOR_HOVER`, `REVIEW_NOW`, `REVIEW_AT`, `ASK`, `LLM_GENERATE_RESULT`, `LLM_FAILED`, `LLM_CANCELLED`, `CANCEL_ASK`, `CLOSE`, `SHOW` | `TRANSITIONS_OF`, `GIT_STEP`, `TV_INDEX_PACKAGES`, `TV_NEAREST`, `LLM_GENERATE`, `LLM_CANCEL`, `DECORATE`, `CLEAR_DECORATIONS`, `POPOVER`, `CLOSE_POPOVER`, `FLAG`, `SHOW`, `CLOSE`, `CANCEL_ASK`, `ASK`, `REVIEW_AT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoloReview` | `analyzeMs` | `number` | Quiet time before analysis |
| `LoloReview` | `driftThreshold` | `number` | Drift threshold |
| `LoloReview` | `dwellMs` | `number` | Dwell time |
| `LoloReview` | `fileSuffix` | `string` | Reviewed files |
| `LoloReview` | `indexPackages` | `[string]` | Indexed packages |
| `LoloReview` | `maxTokens` | `number` | Answer length budget |
| `LoloReview` | `model` | `string` | Review model |
| `LoloReview` | `recentHours` | `number` | Recent edit window |
| `LoloReview` | `rules` | `[LrRule]` | Review rules |
| `LoloReview` | `temperature` | `number` | Temperature |

### `std-lolo-transitions`

the transitions a .lolo text declares, with where they sit in it. TRANSITIONS_OF { key, path, text } reads the text with program/read inspect (the kernel's own parse, lowering and source map; the text may be unsaved) and answers TRANSITIONS { key, path, items }: one item per transition written in this file (anchors of imported files are left out), in source-map order, each { pointer, trait, event, from, to, fromRow, fromCol, toRow, source } with zero-based rows from the arm's line to the end of its effects and source those lines of the text as written. A text that cannot be read answers TRANSITIONS_FAILED { key, path, error }. One read at a time: a request while reading waits, and only the latest waiting request runs next.

```clojure
uses LoloTransitions from "std/behaviors/std-lolo-transitions"
```

Entity: `TransitionsRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoloTransitions` | `TRANSITIONS_OF`, `LT_INSPECTED`, `LT_FAILED` | `TRANSITIONS`, `TRANSITIONS_FAILED` |

### `std-machine`

a program's state machine as data. MACHINE_READ carries a resolved program (the .orb IR program/read answers once its imports are inlined) and MACHINE_ANSWERED returns one row per transition of every inline trait, orbital by orbital in declaration order. Transitions sharing a (from, event) are one group: with no guard anywhere in the group there is one row per distinct target and guarded is false; with any guard there is one row per arm and guarded says whether that arm carries its own. A transition whose from is a list of states joins the group of each listed state, in the listed order, and a trait with no transitions has no rows. Each row carries the payload slots its event declares (name, type, required, optional values and entity). The walk is bounded array maps in one event, no cascade. MACHINE_FACTS_READ carries the same resolved program and MACHINE_FACTS returns its delivery facts: routes, one per listens entry of every inline trait in declaration order (orbital, trait, at the entry's position among the trait's listens, trigger as the triggers field or else the event, event, sourceKind any for a wildcard or no source, trait for a trait-name source, orbital for Orbital.Trait, sourceOrbital which for a trait-name source is the listener's own orbital and empty for any, sourceTrait, and keyed, guarded, mapped for the per key, when guard and with mapping); and mounts, one per page of every orbital in declaration order (orbital, page, path and protocol defaulting to empty, listed as the trait refs of the page in order, and embedded as the traits of the same orbital named by an @trait.Name string in a listed trait's config or state machine, naming a trait of any orbital of the program other than itself, followed transitively breadth first, each once in the order first met and never repeating a listed trait; ticks and listens are not read, as the kernel's route mount reads them); and hosts, one per trait that something embeds, in trait-name order, with its chain of embedding traits innermost first, as the kernel's seed bubble reads it (EXEC-SEED-3): a trait's direct host is the first trait in name order whose traitEmbedIds names its id, else the first in name order naming it by an @trait.Name string in its config or state machine, and the chain follows direct hosts until one repeats. A program without orbitals answers MACHINE_FACTS_UNREAD.

```clojure
uses Machine from "std/behaviors/std-machine"
```

Entity: `MachineRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Machine` | `MACHINE_READ`, `MACHINE_FACTS_READ` | `MACHINE_ANSWERED`, `MACHINE_FACTS`, `MACHINE_FACTS_UNREAD`, `MACHINE_UNREAD` |

### `std-mock-answer`

the mock call-service answer for a response shape, no randomness and no clock. MOCK_VALUE { key, type } answers one flat value by type (a type ending in [] gives [], number 42, boolean true, object {}, anything else the string mock_<key>). MOCK_ANSWER { action, shape } answers a whole action: an empty shape gives {success: true, _mock: true, _action}, otherwise each field by its descriptor, folded with tree/fold: a descriptor is a record { type, items?, properties?, mapValue? } (a registry type string t is { type: t }); one with no items, properties or mapValue answers as MOCK_VALUE; an array type (array or ending in []) gives a one-element array of its items under the key <key>Item, or [] without items; properties give an object of each property; mapValue gives {sample: <mapValue>}; any other described field gives {}. The answer is JSON text with sorted keys, as json/stringify writes it. The services-registry lookup stays with the caller.

```clojure
uses MockAnswer from "std/behaviors/std-mock-answer"
```

Entity: `MockAnswerRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MockAnswerer` | `MOCK_VALUE`, `MOCK_ANSWER` | `MOCK_ANSWERED` |

### `std-mock-random`

the seeded mock-data stream. One 32-bit linear congruential generator (state' = (state * 1664525 + 1013904223) mod 2^32, draw = state / 2^32) held on the entity; SEED resets it, every DRAW_* event advances it by a fixed number of draws and answers one value (integer, boolean, words, email, url, phone, uuid, a past date, a date straddling now). The same seed yields the same values on every host, matching the stream @almadar/core/mock seeds.

```clojure
uses MockRandom from "std/behaviors/std-mock-random"
```

Entity: `MockStream` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MockRandom` | `CORPUS_ASK`, `SEED`, `DRAW_INT`, `DRAW_BOOL`, `DRAW_WORDS`, `DRAW_EMAIL`, `DRAW_URL`, `DRAW_PHONE`, `DRAW_UUID`, `DRAW_PAST_DATE`, `DRAW_STRADDLING_DATE` | `CORPUS_IS`, `MOCK_DRAWN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MockRandom` | `epoch` | `instant` | Clock default |
| `MockRandom` | `words` | `[string]` | Word corpus |

### `std-mock-seed`

mock rows from declared fields, as pure expressions over a stack machine. WALK_START samples one field by walking its declared field tree (arrays, objects, tuples, unions), WALK_ROW and SAMPLE_ROWS sample rows, SEED_ROW seeds a store row with its Name Id n id and created and updated stamps drawn from the stream, and DATASET_INPUT seeds an already-resolved program with explicit owner pairs and optional locale while DATASET_START reads a source program: it reads the program, derives the store order, owner columns, relation links and projected fields, seeds the identity store first, owner-stamps the viewer, backfills later registrants of a store and links relations, then writes the rows in writer chunks: each chunk is a program/dispatch to its own DS_WRITE_CHUNK as its writer, so the app's own policies admit or refuse every row and a refusal fails the seed. Every row is written as the asking viewer, so an owner is stamped or linked only where the viewer itself may create the row with that owner: an entity whose create policy reads the owner column (a timer whose create needs its person to be the viewer) gets only the viewer's own rows, and one whose create policy reads no owner column keeps its spread over the roster. The index strategy derives a value from the row ordinal alone; the seeded strategy threads one linear congruential generator state (the std-mock-random stream) through the walk, so the draw order is the walk order. Gates in order: an intrinsic field is always omitted (it is runtime view state, never a stored column), a default is honored where it is a claim about every row, a declared mock is rotated by row or typed, a projected field is a placeholder, a vocabulary rotates one-based, then the type. An optional scalar relation whose declared mock is blank stays unset in every row (no link is made for it), while a required one, one with no mock, or one with a non-empty mock is linked as before. An entity whose authored instances is an explicit empty list seeds no rows, the declared opt-out for live per-person state; no instances declared is sampled as usual, and an empty list for the asked locale still samples.

```clojure
uses MockSeed from "std/behaviors/std-mock-seed"
```

Entity: `MockCell` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MockStream` | `CORPUS_ASK`, `SEED`, `DRAW_INT`, `DRAW_BOOL`, `DRAW_WORDS`, `DRAW_EMAIL`, `DRAW_URL`, `DRAW_PHONE`, `DRAW_UUID`, `DRAW_PAST_DATE`, `DRAW_STRADDLING_DATE` | `CORPUS_IS`, `MOCK_DRAWN` |
| `MockSeed` | `CORPUS_IS`, `WALK_START`, `WALK_ROW`, `SEED_STREAM`, `SEED_ROW`, `SAMPLE_BATCH`, `SAMPLE_ROWS`, `ROWS_NEXT`, `ROW_WALKED`, `RESTAMP_INPUT`, `DATASET_INPUT`, `DATASET_PLAN`, `DATASET_START`, `DS_OWNS_ENV`, `DS_OWNS_ENV_FAILED`, `DS_PATH_READ`, `DS_PROGRAM_FAILED`, `DS_PROGRAM_READ`, `DS_REGS_READY`, `DS_STORE`, `DS_LINKS`, `DS_STAMP`, `DS_RESTAMPED`, `DS_OLINK`, `AC_ASK`, `AC_ANSWER`, `AC_FAILED`, `AC_DONE`, `DS_PROJS`, `DS_PROJECTED`, `DS_WRITE_BEGIN`, `DS_WRITER`, `DS_WRITE_NEXT`, `DS_CHUNK_MOUNTED`, `DS_CHUNK_DONE`, `SEED_PERSONAS_ASK`, `DATASET_DONE`, `DATASET_FAILED`, `DS_WRITE_CHUNK`, `DS_CHUNK_WRITTEN`, `DS_CHUNK_REFUSED`, `DS_RESUME`, `DS_RESUME_MOUNTED`, `DS_RESUMED`, `DS_WRITE_FAILED`, `DS_WRITTEN`, `DERIVE_OWNERS` | `WALKED`, `ROWS_DONE`, `ROWS_BATCH_DONE`, `ROW_WALKED`, `SEED_ROW_DONE`, `STREAM_SEEDED`, `RESTAMP_DONE`, `SEED_PERSONAS`, `DATASET_DONE`, `OWNERS_DERIVED`, `OWNERS_FAILED`, `DS_STAMP`, `DS_OLINK`, `DS_PROJS`, `DS_PROJECTED`, `DS_WRITTEN`, `DS_RESTAMPED`, `DS_WRITE_FAILED`, `DS_WRITE_NEXT`, `DS_CHUNK_WRITTEN`, `DS_CHUNK_REFUSED`, `DS_WRITER`, `DS_REGS_READY`, `DS_WRITE_BEGIN`, `AC_ASK`, `AC_ANSWER`, `AC_FAILED`, `AC_DONE`, `ACCESS_CHECK_FAILED`, `DATASET_PLANNED`, `DATASET_FAILED`, `CORPUS_ASK`, `ROWS_NEXT`, `DS_STORE`, `WALK_ROW`, `DS_OWNS_ENV`, `DS_OWNS_ENV_FAILED`, `DS_PROGRAM_READ`, `DS_PROGRAM_FAILED`, `DS_LINKS` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MockStream` | `epoch` | `instant` | Clock default |
| `MockStream` | `stepOwner` | `string` |  |
| `MockStream` | `words` | `[string]` | Word corpus |
| `MockSeed` | `base` | `instant` | Relative-date base |
| `MockSeed` | `count` | `number` | Rows per entity |
| `MockSeed` | `defaultPersona` | `string` | Default persona |
| `MockSeed` | `epoch` | `instant` | Epoch |
| `MockSeed` | `restampOnPersona` | `boolean` | Restamp on persona switch |
| `MockSeed` | `seed` | `number` | Sampler seed |
| `MockSeed` | `seedOrbital` | `string` | Seeding orbital |
| `MockSeed` | `seedTargets` | `[entity]` | Seed targets |
| `MockSeed` | `seedTrait` | `string` | Seeding trait |
| `MockSeed` | `stepOwner` | `string` |  |
| `MockSeed` | `stepsPerDispatch` | `number` | Steps per dispatch |
| `MockSeed` | `writeChunk` | `number` | Rows per write |

### `std-motion`

the theme's motion shapes and element entry resolved once for the native shells. PARSE_TRANSFORM reads a CSS transform list (none, translateX/Y/Z, translate, uniform scale, and the calc(<n>px * var(--motion-enter-slide-sign)) inline sign on the x axis) into one scale, translate and inline-signed shape, composing left to right as CSS does, and refuses anything outside that vocabulary; CSS_TIME_MS reads a plain CSS time (450ms, 0.3s) in milliseconds; RESOLVE_MOTION resolves a theme's motion tokens against the base: a refused or absent shape keeps the base, the entry defaults to fade and the stagger to 40 ms.

```clojure
uses Motion from "std/behaviors/std-motion"
```

Entity: `MotionRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Motion` | `PARSE_TRANSFORM`, `TF_STEP`, `TF_PARSED`, `TF_APPLY`, `TF_TRANSLATE`, `TF_Z`, `TF_SCALE`, `CSS_TIME_MS`, `RESOLVE_MOTION`, `RESOLVE_NEXT`, `TRANSFORM_RESULT` | `TRANSFORM_RESULT`, `CSS_TIME_RESULT`, `MOTION_RESOLVED`, `TF_STEP`, `TF_PARSED`, `TF_APPLY`, `TF_TRANSLATE`, `TF_Z`, `TF_SCALE`, `RESOLVE_NEXT` |

### `std-orb-stats`

what the orb running this program reports about itself. ORB_STATS_ASK reads the kernel's counters with program/inputs { stats: true } (registeredSchemas, registeredTraits, activeInstances, cachedEntities, and heldBytes: the bytes of value data its rows, frames, open guests and arenas hold, EXEC-COST-2) and answers ORB_KERNEL_READ { registeredSchemas, registeredTraits, activeInstances, cachedEntities, heldBytes }; every ask also reads the uptime of the orb process: os/pid gives the host process id, the composed std-process-sample reads that process's start time, and the time since it started is answered as ORB_UPTIME_READ { uptimeMs }, so the figure is the process's, not the session's or the first ask's; the first ask also runs `orb --version` through std-cli (the orb on PATH) and answers ORB_VERSION_READ { version } with the output trimmed; the version is read once per mount, and every later ask answers ORB_VERSION_READ again with it, so a client that joined later still gets it. A kernel read that the host refuses, a version run that exits non-zero or cannot start, a pid the host cannot give, a reading the host refuses, or a process the host lists no process for or will not measure (code missing or unmeasured), answers ORB_STATS_FAILED { stat, code, error } (stat kernel, version or process-uptime) and the other stats are still answered. Subject-agnostic: it knows nothing of who asks.

```clojure
uses OrbStats from "std/behaviors/std-orb-stats"
```

Entity: `OrbStatsRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `OrbStatsReader` | `ORB_STATS_ASK`, `ORB_INPUTS`, `ORB_INPUTS_FAILED`, `ORB_PID`, `ORB_PID_FAILED`, `ORB_PROCESS_READ`, `ORB_PROCESS_FAILED`, `ORB_VERSION_DONE`, `ORB_VERSION_FAILED` | `ORB_KERNEL_READ`, `ORB_UPTIME_READ`, `ORB_VERSION_READ`, `ORB_STATS_FAILED`, `ORB_VERSION_RUN`, `ORB_PROCESS_SAMPLE`, `ORB_INPUTS`, `ORB_INPUTS_FAILED` |
| `OrbVersionRunner` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `OrbProcessSample` | `PROCESS_SAMPLE`, `PROCESS_LISTED`, `PROCESS_LIST_FAILED` | `PROCESS_SAMPLED`, `PROCESS_SAMPLE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `OrbStatsReader` | `stepOwner` | `string` |  |
| `OrbVersionRunner` | `binaryOutput` | `boolean` | Binary output |
| `OrbVersionRunner` | `commands` | `[std-cli::CliCommand]` | Commands |
| `OrbVersionRunner` | `cwd` | `string` | Working directory |
| `OrbVersionRunner` | `env` | `Map<string,string>` | Environment |
| `OrbVersionRunner` | `lines` | `boolean` | Line events |
| `OrbVersionRunner` | `passEnv` | `[string]` | Host variables passed through |
| `OrbVersionRunner` | `priority` | `string` | Scheduling priority |
| `OrbVersionRunner` | `stdio` | `string` | Standard streams |
| `OrbVersionRunner` | `stepOwner` | `string` |  |

### `std-page-trace`

follows the asking session's running page through the kernel's trace (EXEC-DIST-14). PAGE_TRACE_OPEN { key } reads the mounted orbital (program/self { mounted: true }), answers PAGE_TRACE_READY { key, tree } with it, and opens one trace subscription for the traits that step in the browser and one for those that step on the server (a trace of both sites together is refused), each under its own key (<key>-browser, <key>-server) and leaving out the observer traits, so the tracer never traces its own work. Each dispatch that moved a traced trait arrives as PAGE_TRACED { key, dispatch }, in dispatch order. The cost knob asks each subscription for cost (EXEC-COST-1): each outcome and authored effect of a traced dispatch then carries cost { startNs, ns, allocs, allocBytes }. The steps knob asks each subscription for steps (EXEC-DIST-14): each traced dispatch then carries steps, every seed it began as { entityId?, request }, request being the program/step request that replays it { orbital, trait, from, event, payload, now }; a tick is no step. PAGE_TRACE_CLOSE cancels both subscriptions; PAGE_TRACE_OPEN while one is open re-reads the page under the new key. A page that cannot be read, or a subscription the host refuses, answers PAGE_TRACE_FAILED { key, error } and closes. Subject-agnostic: it knows nothing of the page it follows.

```clojure
uses PageTrace from "std/behaviors/std-page-trace"
```

Entity: `PageTraceRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PageTrace` | `PAGE_TRACE_OPEN`, `PAGE_TRACE_CLOSE`, `PAGE_MOUNTED`, `PAGE_MOUNT_FAILED`, `PAGE_TRACE_ITEM`, `PAGE_TRACE_STREAM_FAILED` | `PAGE_TRACE_READY`, `PAGE_TRACED`, `PAGE_TRACE_FAILED`, `PAGE_MOUNTED`, `PAGE_MOUNT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PageTrace` | `cost` | `boolean` | Measure each traced dispatch |
| `PageTrace` | `steps` | `boolean` | Record each traced dispatch as replay steps |

### `std-perf-report`

writes where the running page spends its time to the server log, window by window, while the host measures it. The host sends PERF_HOST { windowMs, rows } once per window only when a person opened the page in its measuring mode (the web shell: ?perf=1, or ?perf=steps for the per-step table); each row is one host phase it timed (a kernel call, a decode, a scene write, a canvas frame or render, a frame gap, a tap until its paint) with its count, total, median, 95th percentile and maximum in ms. Host timing alone (?perf=1) sends PERF_REPORTED with no steps and traces nothing, so the kernel times are the page's own. With steps (?perf=steps) the first PERF_HOST opens a trace of the page with cost (std-page-trace, cost on: EXEC-COST-1); every traced dispatch is folded into std-trace-cost. Each PERF_HOST then asks the folded table and, with it, sends PERF_REPORTED { window, windowMs, host, steps, unmeasured } to the server trait, which keeps it as a PerfWindow row (perf_windows) and writes it as one info line `perf.report <json>` to the program log; the row is the step's server work, so the step runs on the server where the log is kept, and the table is emptied for the next window. A page opened without the measuring mode receives no PERF_HOST, so nothing is traced, folded or sent. Subject-agnostic: it knows nothing of the page it measures.

```clojure
uses PerfReport from "std/behaviors/std-perf-report"
```

Entity: `PerfReportRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PerfReport` | `PERF_HOST`, `PERF_TRACED`, `PERF_COST`, `PERF_TRACE_FAILED` | `PERF_TRACE_OPEN`, `PERF_FOLD`, `PERF_COST_ASK`, `PERF_COST_RESET`, `PERF_REPORTED` |
| `PerfLog` | `PERF_WRITE`, `PERF_SAVED`, `PERF_SAVE_FAILED` | `PERF_NOT_KEPT` |
| `PerfReportPageTrace` | `PAGE_TRACE_OPEN`, `PAGE_TRACE_CLOSE`, `PAGE_MOUNTED`, `PAGE_MOUNT_FAILED`, `PAGE_TRACE_ITEM`, `PAGE_TRACE_STREAM_FAILED` | `PAGE_TRACE_READY`, `PAGE_TRACED`, `PAGE_TRACE_FAILED`, `PAGE_MOUNTED`, `PAGE_MOUNT_FAILED` |
| `PerfReportCost` | `COST_FOLD`, `COST_TABLE_ASK`, `COST_RESET` | `COST_TABLE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PerfReportPageTrace` | `cost` | `boolean` | Measure each traced dispatch |
| `PerfReportPageTrace` | `steps` | `boolean` | Record each traced dispatch as replay steps |

### `std-render-report`

the Layer 2 client render report and the declared answer for a pattern a renderer does not implement. RENDER_VERDICT counts the offenders and lists each distinct one, sorted; RENDER_HEADLINE reads PASS or FAIL with checks passed, slots rendered, the trait scope and the stubbed count; UNSUPPORTED_MESSAGE names the pattern, the renderer and its version; UNSUPPORTED_PATTERNS lists the registry patterns a renderer's coverage list lacks, sorted once.

```clojure
uses RenderReport from "std/behaviors/std-render-report"
```

Entity: `RenderReportRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RenderReporter` | `RENDER_VERDICT`, `RENDER_HEADLINE`, `UNSUPPORTED_MESSAGE`, `UNSUPPORTED_PATTERNS` | `REPORT_RESULT` |

### `std-review-pins`

comments pinned on a live view, and actions on them. ReviewPinsBoard wraps the trait its contentTrait knob names in the annotated-media pattern's content mode, so the view stays usable. A bar always sits at the view's bottom right: Comment (with the subject's comment count) and List; Comment turns the cursor into the inspector, and one click drops a pin there (x and y as percentages of the view, plus what the inspector picked under it: targetTrait, targetPattern and targetText; ROUTE_SEEN { page } or the opened program's traits, REVIEW_PROGRAM, name what it may outline) and opens a nonmodal card at the pin with the text box, Cancel, Save and every compose action of the actions knob the viewer's role may use. Every comment of the page the view shows is drawn as a numbered pin with a checkbox (shift-click also selects) and a chip with its state; selecting turns the bar into k selected, Clear and every selection action. List opens a side drawer with the bar, every comment of the subject on every route (resolved ones only when shown) and, for an open comment, its replies, a reply box, resolve or reopen, and the actions its state offers; a comment on another route sends the guest there (GUEST_NAVIGATE { guest, route }). An action is asked with PIN_ACTION { action, pins, replies, traits } (a compose action once its pin is written and read back), and the composer answers PIN_STATES { states } ({ pin, status, label, detail, actions }). ReviewPinStateStore, a program-wide trait, writes each state onto its pin (actionStatus, actionLabel, actionDetail, actionOffers), so every viewer reads the same chips and open-pin actions, and answers PINS_BY_STATUS_ASKED { statuses } with PINS_BY_STATUS { pins }, the pins whose stored state has one of them (a composer whose work did not survive a restart uses it to settle those pins); while any state has a status in the board's liveStatuses knob, ReviewPinsRefresh (on the page beside the board) asks it to re-read the pins every 10 seconds. The board knows no action of its own: what an action does is the composer's. A pin is one ReviewPin row (subject, route, x, y, kind, text, target, author, open or resolved); a reply is a row whose parentId names its pin. The atom states no access policy of its own: the composing program declares who may read and write ReviewPin rows.

```clojure
uses ReviewPins from "std/behaviors/std-review-pins"
```

Entity: `ReviewPin` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ReviewPinsBoard` | `REVIEW_REFUSED`, `REVIEWS_SHOW`, `REVIEW_PROGRAM`, `REVIEW_OPEN`, `ROUTE_SEEN`, `PINS_READ`, `PINS_READ_FAILED`, `PIN_POPOVER`, `POPOVER_CLOSE`, `PIN_PICK`, `BOARD_ACTION`, `RESOLVED_TOGGLE`, `PANEL_CLOSE`, `PIN_PLACE`, `DRAFT_KIND`, `DRAFT_BODY`, `DRAFT_CANCEL`, `DRAFT_SAVE`, `DRAFT_ACTION`, `PIN_WRITTEN`, `PIN_WRITE_FAILED`, `PIN_SELECT`, `PIN_CLOSE`, `REPLY_BODY`, `REPLY_SAVE`, `REPLY_WRITTEN`, `PINS_SELECTED`, `SELECTION_CLEAR`, `SELECTION_ACTION`, `PIN_ACTION_ASK`, `PINS_REFRESH`, `PIN_STATES`, `PIN_STATUS`, `STATUS_WRITTEN`, `PINS_PAINT` | `PINS_LIVE`, `PINS_PAINT`, `PINS_READ`, `PINS_READ_FAILED`, `PIN_WRITTEN`, `REPLY_WRITTEN`, `STATUS_WRITTEN`, `PIN_WRITE_FAILED`, `PIN_LEFT`, `GUEST_NAVIGATE`, `PIN_ACTION` |
| `ReviewPinsRefresh` | `PINS_LIVE` | `PINS_REFRESH` |
| `ReviewPinStateStore` | `PIN_STATES`, `STATES_STORED`, `STATES_NOT_STORED`, `PINS_BY_STATUS_ASKED`, `PINS_IN_STATUS`, `PINS_STATUS_UNREAD` | `STATES_STORED`, `STATES_NOT_STORED`, `PINS_IN_STATUS`, `PINS_STATUS_UNREAD`, `PINS_BY_STATUS` |
| `ReviewLinkPins` | `LINK_PINS_ASK`, `LINK_PIN_ADD`, `LINK_PIN_WRITTEN`, `LINK_PINS_READ`, `LINK_PINS_UNREAD`, `LINK_PIN_NOT_WRITTEN` | `LINK_PINS`, `LINK_PIN_REFUSED`, `LINK_PINS_READ`, `LINK_PINS_UNREAD`, `LINK_PIN_WRITTEN`, `LINK_PIN_NOT_WRITTEN` |
| `ReviewStaffPins` | `STAFF_PINS_ASK`, `STAFF_PIN_ADD`, `STAFF_PIN_RESOLVE`, `STAFF_PIN_REOPEN`, `STAFF_PIN_WRITTEN`, `STAFF_PINS_READ`, `STAFF_PINS_UNREAD`, `STAFF_PIN_NOT_WRITTEN` | `LINK_PINS`, `STAFF_PIN_REFUSED`, `STAFF_PINS_READ`, `STAFF_PINS_UNREAD`, `STAFF_PIN_WRITTEN`, `STAFF_PIN_NOT_WRITTEN` |
| `ReviewOpener` | `REOPEN`, `TREE_LISTED` | `REVIEW_OPEN`, `LOAD_BEHAVIOR`, `LOAD_PROGRAM_FILE`, `GUEST_START_ROUTE`, `REVIEW_REFUSED` |
| `ReviewProgramFile` | `LOAD_PROGRAM_FILE`, `PROGRAM_ENV_READ`, `PROGRAM_ENV_UNREAD`, `PROGRAM_FILE_READ`, `PROGRAM_FILE_FAILED` | `REVIEW_PROGRAM`, `REVIEW_REFUSED` |
| `ReviewIndex` | `REVIEW_GO` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ReviewPinsBoard` | `actions` | `[ReviewPinAction]` | Actions on comments |
| `ReviewPinsBoard` | `backLabel` | `string` |  |
| `ReviewPinsBoard` | `bodyLabel` | `string` |  |
| `ReviewPinsBoard` | `bodyPlaceholder` | `string` |  |
| `ReviewPinsBoard` | `cancelLabel` | `string` |  |
| `ReviewPinsBoard` | `clearLabel` | `string` |  |
| `ReviewPinsBoard` | `contentTrait` | `trait` | Reviewed view |
| `ReviewPinsBoard` | `emptyListText` | `string` |  |
| `ReviewPinsBoard` | `emptyText` | `string` |  |
| `ReviewPinsBoard` | `feedbackLabel` | `string` |  |
| `ReviewPinsBoard` | `hideResolvedLabel` | `string` |  |
| `ReviewPinsBoard` | `indexLabel` | `string` |  |
| `ReviewPinsBoard` | `inspectAction` | `string` | Inspect action id |
| `ReviewPinsBoard` | `kindLabel` | `string` |  |
| `ReviewPinsBoard` | `listAction` | `string` | Comments list action id |
| `ReviewPinsBoard` | `liveStatuses` | `[string]` | Statuses that are still moving |
| `ReviewPinsBoard` | `newPinTitle` | `string` |  |
| `ReviewPinsBoard` | `openLabel` | `string` |  |
| `ReviewPinsBoard` | `panelTitle` | `string` |  |
| `ReviewPinsBoard` | `pinLimit` | `number` | Most pins read |
| `ReviewPinsBoard` | `pinsAction` | `string` | Show or hide pins action id |
| `ReviewPinsBoard` | `questionLabel` | `string` |  |
| `ReviewPinsBoard` | `reopenLabel` | `string` |  |
| `ReviewPinsBoard` | `replyLabel` | `string` |  |
| `ReviewPinsBoard` | `replyPlaceholder` | `string` |  |
| `ReviewPinsBoard` | `resolveLabel` | `string` |  |
| `ReviewPinsBoard` | `resolvedLabel` | `string` |  |
| `ReviewPinsBoard` | `saveLabel` | `string` |  |
| `ReviewPinsBoard` | `selectLabel` | `string` |  |
| `ReviewPinsBoard` | `selectedLabel` | `string` |  |
| `ReviewPinsBoard` | `showResolvedLabel` | `string` |  |
| `ReviewPinsBoard` | `stepOwner` | `string` |  |
| `ReviewPinsBoard` | `targetLabel` | `string` | Picked target label |
| `ReviewPinsBoard` | `title` | `string` | Title |
| `ReviewPinsBoard` | `viewLabel` | `string` |  |
| `ReviewPinStateStore` | `statusLimit` | `number` | Pins read by status |
| `ReviewLinkPins` | `pinLimit` | `number` | Pins read |
| `ReviewLinkPins` | `refusedText` | `string` |  |
| `ReviewLinkPins` | `unreadText` | `string` |  |
| `ReviewLinkPins` | `unwrittenText` | `string` |  |
| `ReviewStaffPins` | `pinLimit` | `number` | Pins read |
| `ReviewStaffPins` | `refusedText` | `string` |  |
| `ReviewStaffPins` | `stepOwner` | `string` |  |
| `ReviewStaffPins` | `unreadText` | `string` |  |
| `ReviewStaffPins` | `unwrittenText` | `string` |  |
| `ReviewOpener` | `missingTitle` | `string` |  |
| `ReviewOpener` | `reviews` | `[ReviewLink]` | Review links |
| `ReviewOpener` | `unknownTitle` | `string` |  |
| `ReviewProgramFile` | `appsDir` | `string` | Apps folder |
| `ReviewProgramFile` | `integrations` | `string` | Integrations |
| `ReviewIndex` | `reviews` | `[ReviewLink]` | Review links |
| `ReviewIndex` | `title` | `string` |  |

### `std-seed-fingerprint`

the stale-seed detector as data. FINGERPRINT hashes (SHA-256, lowercase hex) the compact JSON of the generator version and, per named field, the name, type, intrinsic flag, default and relation target the mock seed generator consumes, so any change to what a seed was built from changes the digest. The generatorVersion knob is bumped whenever the generator's output for the same declaration changes. Storing the digest on the seeded collection and comparing on read is the host's.

```clojure
uses SeedFingerprint from "std/behaviors/std-seed-fingerprint"
```

Entity: `FingerprintRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SeedFingerprint` | `FINGERPRINT` | `FINGERPRINTED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SeedFingerprint` | `generatorVersion` | `number` | Generator version |

### `std-trace-cost`

folds the measured cost of steps (EXEC-COST-1) into a table per trait and event and per effect operator, from any source: a traced dispatch's outcomes (std-page-trace with cost) or a program/step's played outcomes. COST_FOLD { site, outcomes } adds each outcome that carries cost { startNs, ns, allocs, allocBytes } to its row (site, trait, event): the count, the total and maximum time, every time measured (kept whole, so a percentile is read from the full sorted list), and the allocations and bytes; each of its effects { op, cost } is added to the row (site, trait, event, op) the same way. An outcome without cost (a dispatch measured by no meter, or a step that did not fire) is counted as unmeasured, never as zero. COST_TABLE_ASK { key } answers COST_TABLE { key, steps, effects, unmeasured }: the step rows by total time, highest first, each with its median and 95th percentile by nearest rank (the value at position ceil(q × count) of the sorted times); the effect rows the same way. COST_RESET empties the table. Subject-agnostic: it knows nothing of the program measured.

```clojure
uses TraceCost from "std/behaviors/std-trace-cost"
```

Entity: `TraceCostTable` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TraceCost` | `COST_FOLD`, `COST_TABLE_ASK`, `COST_RESET` | `COST_TABLE` |

### `std-verify-affordance`

the kernel's judge_click (orbital-core verify/flows.rs) as data. AFFORDANCE_REQUEST carries a planned AffordanceStep and the ClickObservation {found, answered} a host saw clicking it; AFFORDANCE_ANSWERED returns the verdict {status, reason}: not found is inconclusive/not-driven, answered passes/reached, unanswered is a dead affordance (fail/arm-not-fired) unless the step's guard precondition is not shown to hold (kind 'unreachable', or proof 'unproven'), which is inconclusive/arm-not-fired. Not ported: plan_affordance and plan_click_paths (they read the whole schema through the Rust planner), and the Established precondition with unplanned fields.

```clojure
uses VerifyAffordance from "std/behaviors/std-verify-affordance"
```

Entity: `AffordanceRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Affordance` | `AFFORDANCE_REQUEST` | `AFFORDANCE_ANSWERED` |

### `std-verify-credit`

the kernel's credit_failure_routes (orbital-core verify/plan_wire.rs) as data. CREDIT_REQUEST carries the planned steps as the credit pass sees them, each with the hops its own dispatch fired, and optionally fired: the hops the whole run fired, sent once (a walk that fires every hop into one shared list sends it there rather than copying it onto every step); CREDIT_ANSWERED returns a Credit {index, stateBefore, stateAfter} for each failure-route step (reply 'failure') that a dispatch already fired as a hop with the same trait, from and event, the arm matching when the step names one; the first matching hop credits, the steps' own hops in step order before the run-wide ones. Not ported: plan_init_credits (it reads the whole schema through the Rust planner).

```clojure
uses VerifyCredit from "std/behaviors/std-verify-credit"
```

Entity: `CreditRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Credit` | `CREDIT_REQUEST` | `CREDIT_ANSWERED` |

### `std-verify-expect`

the kernel's StepWire::expectation (orbital-core verify/plan_wire.rs, verifyExpect) as data. EXPECT_REQUEST carries one planned step; EXPECT_ANSWERED returns the Expectation it must meet: trait, from, event, toStates, guarded, solved, payloadCase always, and arm, reply, guardCase, guardSteerable, acceptStates (non-empty only), preconditionGap only when the step has them. preconditionGap is the Rust Precondition::gap: established with unplannedFields is multiple-preconditions-unplanned, an unproven proof gives its reason, unreachable is unreachable.

```clojure
uses VerifyExpect from "std/behaviors/std-verify-expect"
```

Entity: `ExpectRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Expect` | `EXPECT_REQUEST` | `EXPECT_ANSWERED` |

### `std-verify-judge`

the kernel's verdict logic (orbital-core verify/observers.rs) as data. JUDGE_REQUEST carries the items to judge, each a PlannedStep (std-verify-plan), the PlayedResult program/step answered for it and its rendered nodes, plus the resolved program, and is judged in one event (array/map), so a walk of any size is one hop; JUDGE_ANSWERED returns one result per item in request order: step_completed (failed with the played result's failure, such as a dispatch the kernel refused), then the verdicts as the Rust Verdict {name, passed, detail} plus the classes not yet ported with their Rust reason. effects_fired mirrors the Rust rule: every effect of the played arm that failed is an offender, detail 'N offender(s): trait:event type(target) failed: error', and a step the planner left unplanned is not evidence. The routed-http exemption: a failed effect carrying a routed event (the declared emit.failure the program routed it to) is handled, not an offender. proposition_held reads the @ensures the kernel judged on the played arm (PlayedResult.ensures, each held, broken with counterexample bindings, or inconclusive with its reason): broken ones are offenders (detail trait:from--event-->to @ensures <json>), inconclusive is never a failure; the answer's proposition is broken, else the first inconclusive, else held. entity_data_bound (optional rendered nodes) is the render-probe binding verdict, with read-gated empty lists in accessScopedEmpty. renderer_supported fails a dynamic, unsupported or stubbed node using the same render-probe flags. Ported-not-yet, listed in unported and never passed: proposition_held when the played result carries no ensures, and rendered checks when no nodes are supplied.

```clojure
uses VerifyJudge from "std/behaviors/std-verify-judge"
```

Entity: `JudgeRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Judge` | `JUDGE_REQUEST` | `JUDGE_ANSWERED` |

### `std-verify-plan`

the kernel's verify planner (orbital-core planner.rs plan_trait) as data. PLAN_REQUEST carries a resolved program (.orb IR) and std-machine rows; PLAN_ANSWERED returns one PlannedStep per row in row order. Planned: the payload of every unguarded row from its declared slots (row-key slot and id slot = the seed row id, values slot = first declared value, entity slot or bound @entity slot = a full sample row of that entity from the composed std-mock-seed (one SAMPLE_BATCH for every pending entity, so a plan costs a fixed number of deliveries however many entities it samples) carrying the seed id (a one-row array for an array slot), number and money 1, date 2026-01-01, datetime, timestamp and instant 2026-01-01T00:00:00Z, a Map slot {}, boolean true, email, url, image, phone, uuid, array [], other string 'verify', a slot of a declared record type (a key of the program's or an orbital's types) is left out when optional; a required one makes the row object-slot-unplanned). Unplanned with the Rust reason code: guard-unsolved (guarded row, the symbolic guard solver is not ported) and object-slot-unplanned (object or [object] slot, its properties are not on the row). Each planned step also carries `entity`: its linked row seeded with the seed id and a full std-mock-seed sample, so a transition played alone runs on a row with the fields an earlier transition would have set. With no viewer the planner samples one row of the program's one identity entity (with that entity's seed id) as the viewer, runs the baseline probes as it and returns it as PLAN_ANSWERED's viewer; with no identity entity the viewer stays anonymous, and several identity entities with no viewer are refused (which roster is the viewer is never picked by order). The walk is bounded array maps in one event, no cascade.

```clojure
uses VerifyPlan from "std/behaviors/std-verify-plan"
```

Entity: `PlanRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MockSeed` | `CORPUS_IS`, `WALK_START`, `WALK_ROW`, `SEED_STREAM`, `SEED_ROW`, `SAMPLE_BATCH`, `SAMPLE_ROWS`, `ROWS_NEXT`, `ROW_WALKED`, `RESTAMP_INPUT`, `DATASET_INPUT`, `DATASET_PLAN`, `DATASET_START`, `DS_OWNS_ENV`, `DS_OWNS_ENV_FAILED`, `DS_PATH_READ`, `DS_PROGRAM_FAILED`, `DS_PROGRAM_READ`, `DS_REGS_READY`, `DS_STORE`, `DS_LINKS`, `DS_STAMP`, `DS_RESTAMPED`, `DS_OLINK`, `AC_ASK`, `AC_ANSWER`, `AC_FAILED`, `AC_DONE`, `DS_PROJS`, `DS_PROJECTED`, `DS_WRITE_BEGIN`, `DS_WRITER`, `DS_WRITE_NEXT`, `DS_CHUNK_MOUNTED`, `DS_CHUNK_DONE`, `SEED_PERSONAS_ASK`, `DATASET_DONE`, `DATASET_FAILED`, `DS_WRITE_CHUNK`, `DS_CHUNK_WRITTEN`, `DS_CHUNK_REFUSED`, `DS_RESUME`, `DS_RESUME_MOUNTED`, `DS_RESUMED`, `DS_WRITE_FAILED`, `DS_WRITTEN`, `DERIVE_OWNERS` | `WALKED`, `ROWS_DONE`, `ROWS_BATCH_DONE`, `ROW_WALKED`, `SEED_ROW_DONE`, `STREAM_SEEDED`, `RESTAMP_DONE`, `SEED_PERSONAS`, `DATASET_DONE`, `OWNERS_DERIVED`, `OWNERS_FAILED`, `DS_STAMP`, `DS_OLINK`, `DS_PROJS`, `DS_PROJECTED`, `DS_WRITTEN`, `DS_RESTAMPED`, `DS_WRITE_FAILED`, `DS_WRITE_NEXT`, `DS_CHUNK_WRITTEN`, `DS_CHUNK_REFUSED`, `DS_WRITER`, `DS_REGS_READY`, `DS_WRITE_BEGIN`, `AC_ASK`, `AC_ANSWER`, `AC_FAILED`, `AC_DONE`, `ACCESS_CHECK_FAILED`, `DATASET_PLANNED`, `DATASET_FAILED`, `CORPUS_ASK`, `ROWS_NEXT`, `DS_STORE`, `WALK_ROW`, `DS_OWNS_ENV`, `DS_OWNS_ENV_FAILED`, `DS_PROGRAM_READ`, `DS_PROGRAM_FAILED`, `DS_LINKS` |
| `MockStream` | `CORPUS_ASK`, `SEED`, `DRAW_INT`, `DRAW_BOOL`, `DRAW_WORDS`, `DRAW_EMAIL`, `DRAW_URL`, `DRAW_PHONE`, `DRAW_UUID`, `DRAW_PAST_DATE`, `DRAW_STRADDLING_DATE` | `CORPUS_IS`, `MOCK_DRAWN` |
| `Plan` | `PLAN_REQUEST`, `PLAN_READ`, `PLAN_ROWS`, `PLAN_PLANNED`, `PLAN_COMPUTED`, `ROWS_BATCH_DONE`, `PLAN_STEPPED`, `PLAN_FAILED` | `PLAN_READ`, `PLAN_ROWS`, `PLAN_PLANNED`, `PLAN_COMPUTED`, `PLAN_STEPPED`, `PLAN_FAILED`, `SAMPLE_BATCH`, `PLAN_REFUSED`, `PLAN_ANSWERED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MockSeed` | `base` | `instant` | Relative-date base |
| `MockSeed` | `count` | `number` | Rows per entity |
| `MockSeed` | `defaultPersona` | `string` | Default persona |
| `MockSeed` | `epoch` | `instant` | Epoch |
| `MockSeed` | `restampOnPersona` | `boolean` | Restamp on persona switch |
| `MockSeed` | `seed` | `number` | Sampler seed |
| `MockSeed` | `seedOrbital` | `string` | Seeding orbital |
| `MockSeed` | `seedTargets` | `[entity]` | Seed targets |
| `MockSeed` | `seedTrait` | `string` | Seeding trait |
| `MockSeed` | `stepOwner` | `string` |  |
| `MockSeed` | `stepsPerDispatch` | `number` | Steps per dispatch |
| `MockSeed` | `writeChunk` | `number` | Rows per write |
| `MockStream` | `epoch` | `instant` | Clock default |
| `MockStream` | `stepOwner` | `string` |  |
| `MockStream` | `words` | `[string]` | Word corpus |

### `std-verify-transient-probe`

the structural half of the kernel's plan_transient_probe (orbital-core verify/flows.rs, verifyTransientProbe) as data. TRANSIENT_REQUEST carries the query {trait, from, event, to} and the trait's transitions {from, event, to, effects}; TRANSIENT_ANSWERED returns {outcome}: not-transient (the event is no declared emit.failure of a persist, fetch or call-service effect, or no effect-emitted event advances the machine out of from), finding (no persist declares the event as its failure: finding no-entering-persist) or entering, the transition that enters the failing persist with its entity, operation, the transient closure as acceptStates and the coverage key. Not ported: the denying viewer role (an entity policy analysis), the planned payload and the setup preamble (they read the whole schema through the Rust planner), so the host finishes an entering outcome; and effects nested inside if/do bodies (the walk is over each transition's top-level effects).

```clojure
uses VerifyTransientProbe from "std/behaviors/std-verify-transient-probe"
```

Entity: `TransientRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TransientProbe` | `TRANSIENT_REQUEST` | `TRANSIENT_ANSWERED` |

---

← [Operations](../../reference/behaviors/ops.md) · [Machine learning](../../reference/behaviors/ml.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/dev)
