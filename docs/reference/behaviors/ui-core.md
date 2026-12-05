<!-- Generated from the Orb site docs (/docs/reference/behaviors/ui-core) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# UI core

291 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-app-layout`

dashboard-layout chrome (sidebar nav + top bar with search + topBarActions + notifications) wrapping a single contentTrait slot, with an optional headerTrait in the top bar. Use for list-style apps (CMS / helpdesk / CRM) and account/settings pages: the chrome stays stable while the consumer's content trait renders the data, and the consumer can add domain icons (cart / profile / help) via topBarActions. Bind once per orbital — the consumer rebinds linkedEntity via `XAppLayout = AppShell.traits.AppLayout -> XEntity` so multiple orbitals in one file each get their own chrome without colliding on a shared atom entity.

```clojure
uses AppLayout from "std/behaviors/std-app-layout"
```

Entity: `AppLayoutData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AppLayout` | `LAYOUT_MOUNTED`, `AppLayoutStateLoaded`, `UNREAD_COUNTED`, `AppLayoutStateLoadFailed`, `SEARCH_PICKED`, `NOTIFY_PICKED`, `SIGN_OUT` | `SIGNED_OUT`, `LAYOUT_SEARCH`, `NOTIFY_CLICK`, `AppLayoutStateLoaded`, `AppLayoutStateLoadFailed` |
| `UnreadCounter` | `RECOUNT`, `UnreadRowsLoaded`, `UnreadLoadFailed` | `UNREAD_COUNTED`, `UNREAD_COUNT_FAILED`, `UnreadRowsLoaded`, `UnreadLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AppLayout` | `accessDeniedDescription` | `string` | Access-denied message |
| `AppLayout` | `accessDeniedTitle` | `string` | Access-denied title |
| `AppLayout` | `allowedRoles` | `[string]` | Who may open this page? |
| `AppLayout` | `appName` | `string` | What should this app be called? |
| `AppLayout` | `contentClassName` | `string` | Content wrapper class |
| `AppLayout` | `contentTrait` | `trait` | Content trait |
| `AppLayout` | `countUnread` | `boolean` | Count the viewer's unread notifications? |
| `AppLayout` | `currentPath` | `string` | Current path |
| `AppLayout` | `fullBleed` | `boolean` | Should pages fill the whole area? |
| `AppLayout` | `headerTrait` | `trait` | Header trait |
| `AppLayout` | `headerTraits` | `[trait]` | More controls for the top bar |
| `AppLayout` | `languages` | `[AppLanguage]` | Languages |
| `AppLayout` | `layoutMode` | `string` | Where should navigation be placed? |
| `AppLayout` | `layoutPattern` | `pattern` | Layout pattern |
| `AppLayout` | `logoSrc` | `string` | Logo image |
| `AppLayout` | `maxRows` | `number` | Most rows per load |
| `AppLayout` | `navItems` | `[NavItem]` | Which sections appear in the sidebar? |
| `AppLayout` | `notificationClickEvent` | `event` | Notification click event |
| `AppLayout` | `notifications` | `[NotificationSpec]` | What notifications should appear? |
| `AppLayout` | `notificationsPath` | `string` | Where does the bell take you? |
| `AppLayout` | `searchEvent` | `event` | Search event |
| `AppLayout` | `searchPath` | `string` | Search page path |
| `AppLayout` | `showNotifications` | `boolean` | Show the notifications bell? |
| `AppLayout` | `showSearch` | `boolean` | Show the search box? |
| `AppLayout` | `showThemeToggle` | `boolean` | Show the light/dark toggle? |
| `AppLayout` | `sidebarTrait` | `trait` | Sidebar trait |
| `AppLayout` | `stickyHeader` | `boolean` | Should the top bar stay put while scrolling? |
| `AppLayout` | `theme` | `string` | Theme |
| `AppLayout` | `topBarActions` | `[ItemAction]` | What shortcuts go in the top bar? |
| `AppLayout` | `userMenuItems` | `[ItemAction]` | What goes in the account menu? |
| `AppLayout` | `viewerAvatar` | `string` | Signed-in avatar |
| `AppLayout` | `viewerEmail` | `string` | Signed-in email |
| `AppLayout` | `viewerName` | `string` | Who is signed in |
| `AppLayout` | `viewerRole` | `string` | Viewer's role |
| `UnreadCounter` | `enabled` | `boolean` | Count unread notifications? |
| `UnreadCounter` | `maxUnread` | `number` | Most unread rows counted |

### `std-app-search`

reusable global search: wraps a host content view and, on a SEARCH trigger, fetches the linked entity filtered by @config.searchField and renders the matching results, then CLEAR_SEARCH returns to the host view. Rebind to any entity; point @config.idleContent at the normal view and wire a trigger (e.g. AppLayout SEARCH) into SEARCH.

```clojure
uses AppSearch from "std/behaviors/std-app-search"
```

Entity: `AppSearchTarget` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AppSearchIdleHint` | none | none |
| `AppSearch` | `AppSearchLoadFailed`, `APP_SEARCH`, `AppSearchRelatedLoaded`, `AppSearchLoaded`, `AppSearchFailed`, `REFETCH_PAGE`, `CLEAR_SEARCH` | `AppSearchLoadFailed`, `AppSearchLoaded`, `AppSearchFailed`, `AppSearchRelatedLoaded` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AppSearch` | `idleContent` | `trait` | Idle content |
| `AppSearch` | `pageSize` | `number` | Results per page |
| `AppSearch` | `relatedEntity` | `entity` | Related entity |
| `AppSearch` | `relatedMaxRows` | `number` | Related rows matched per search |
| `AppSearch` | `relatedSearchField` | `field` | Related search field |
| `AppSearch` | `resultActions` | `[AppSearchActionSpec]` | Result row actions |
| `AppSearch` | `resultFields` | `[AppSearchFieldSpec]` | Result columns |
| `AppSearch` | `resultsTitle` | `string` | Results title |
| `AppSearch` | `searchField` | `field` | Search field |
| `AppSearch` | `searchRelation` | `field` | Search through relation |
| `AppSearch` | `viewerRole` | `string` | Viewer's role |

### `std-behavior-catalog`

two traits: BehaviorCatalogData lists, searches, selects and emits (no UI), BehaviorCatalog is the cards view that draws from the data trait's CATALOG_SHOWN and sends the person's actions back through CATALOG_SEARCH, CATALOG_PICK, CATALOG_TOGGLE, CATALOG_DESCRIBE and CATALOG_RETRY (a page that only needs the data composes just BehaviorCatalogData). Browse the installed behaviors under the `scope` registry folders (`behavior/catalog`), search them by meaning (a plain listing carries no vectors and a host never attaches them, so a search refuses with a toast naming that unless the rows it lists carry a description vector, which only std-catalog-vectors attaches; a search lists the current topic's registry folder, or the whole scope, embeds the query with std-llm (LLM_EMBED) and ranks by cosine similarity to each behavior's description; results under `minScore` drop out), open one's knobs and events (`behavior/describe`), and pick one: PICKED { behavior, trait, value } carries the behavior name, its first trait as a value ready to bind, and the whole behavior as a value ready to embed or store. With `pick: toggle` each card carries an on/off switch instead: TOGGLED { behavior, checked, topic, value } per change, and SELECTION { behaviors } seeds which are on. After listing it emits CATALOG_TOPICS { topics } (each package and topic once, with its count), and SCOPE { paths } replaces the scope knob's registry folders at run time (the catalog lists them again; a SCOPE naming exactly the folders it already lists, in the same order, and carrying no fingerprints or the same ones, is ignored and reads nothing; fingerprints are one opaque string per folder that changes when the folder's files do), With prefetch, listing (the start, CATALOG_LOAD or a SCOPE) lists every behavior once and announces the whole tree as CATALOG_TREE, so opening a topic reads nothing. TOPIC { package, topic } narrows the rows and search results to that topic (an empty topic lists everything). Pick for block libraries, plugin pickers, plugin on/off settings and any page that lets users choose a building block.

```clojure
uses BehaviorCatalog from "std/behaviors/std-behavior-catalog"
```

Entity: `BehaviorCatalogView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BehaviorCatalogLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `CatEmbedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `CAT_EMBED_WAITED`, `TIMER_DUE`, `KEYED_DUE` |
| `CatEmbedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `CatEmbedRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CatEmbedRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CatEmbedHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `CatEmbedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `BehaviorCatalogData` | `SCOPE`, `CATALOG_LOAD`, `SELECTION`, `SEARCH`, `DESCRIBE`, `TOPIC`, `LISTED`, `LIST_FAILED`, `PICK`, `TOGGLE`, `SEARCH_LISTED`, `SEARCH_LIST_FAILED`, `EMBEDDED`, `SEARCH_FAILED`, `DESCRIBED`, `DESCRIBE_FAILED`, `RETRY` | `PICKED`, `TOGGLED`, `CATALOG_SHOWN`, `CATALOG_SETTLED`, `CATALOG_TREE`, `CATALOG_TOPICS`, `LISTED`, `LIST_FAILED`, `SEARCH_LISTED`, `SEARCH_LIST_FAILED`, `LLM_EMBED`, `DESCRIBED`, `DESCRIBE_FAILED` |
| `BehaviorCatalog` | `DRAW`, `SEARCH`, `PICK`, `TOGGLE`, `DESCRIBE`, `RETRY` | `DRAW`, `CATALOG_SEARCH`, `CATALOG_PICK`, `CATALOG_TOGGLE`, `CATALOG_DESCRIBE`, `CATALOG_RETRY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BehaviorCatalogLlm` | `basePath` | `string` | Chat base path |
| `BehaviorCatalogLlm` | `cache` | `boolean` | Response cache |
| `BehaviorCatalogLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `BehaviorCatalogLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `BehaviorCatalogLlm` | `embedBasePath` | `string` | Embeddings base path |
| `BehaviorCatalogLlm` | `embedModel` | `string` | Embedding model |
| `BehaviorCatalogLlm` | `embedProvider` | `string` | Embedding provider |
| `BehaviorCatalogLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `BehaviorCatalogLlm` | `firstToolChoice` | `string` | First tool call |
| `BehaviorCatalogLlm` | `model` | `string` | Default chat model |
| `BehaviorCatalogLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `BehaviorCatalogLlm` | `provider` | `string` | Chat provider |
| `BehaviorCatalogLlm` | `providerOrder` | `[string]` | Provider order |
| `BehaviorCatalogLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `BehaviorCatalogLlm` | `providerSort` | `string` | Provider sort |
| `BehaviorCatalogLlm` | `reasoning` | `string` | Reasoning switch |
| `BehaviorCatalogLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `BehaviorCatalogLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `BehaviorCatalogLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `CatEmbedWait` | `delayMs` | `number` | Delay (ms) |
| `CatEmbedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `CatEmbedRequest` | `bytesType` | `string` | Bytes content type |
| `CatEmbedRequest` | `formEncoding` | `string` | Form encoding |
| `CatEmbedRequest` | `formType` | `string` | Form content type |
| `CatEmbedRequest` | `hostEnv` | `string` | Host variable |
| `CatEmbedRequest` | `jsonType` | `string` | JSON content type |
| `CatEmbedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `CatEmbedRequest` | `nextMarkers` | `[string]` | Next markers |
| `CatEmbedRequest` | `paginations` | `[string]` | Paginations |
| `CatEmbedRequest` | `queryEncoding` | `string` | Query encoding |
| `CatEmbedRequest` | `textType` | `string` | Text content type |
| `CatEmbedRequest` | `timeoutMs` | `number` | Request timeout |
| `CatEmbedRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `CatEmbedRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `CatEmbedHttp` | `alpn` | `[string]` | ALPN |
| `CatEmbedHttp` | `bodyMethods` | `[string]` | Body methods |
| `CatEmbedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CatEmbedHttp` | `credential` | `secret` | Credential |
| `CatEmbedHttp` | `credentialEncode` | `string` | Credential encode |
| `CatEmbedHttp` | `credentialHeader` | `string` | Credential header |
| `CatEmbedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CatEmbedHttp` | `credentialIn` | `string` | Credential placement |
| `CatEmbedHttp` | `credentialName` | `string` | Credential name |
| `CatEmbedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CatEmbedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CatEmbedHttp` | `credentialScope` | `string` | Credential scope |
| `CatEmbedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CatEmbedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CatEmbedHttp` | `hexDigits` | `string` | Hex digits |
| `CatEmbedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CatEmbedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CatEmbedHttp` | `lengthPattern` | `string` | Content length |
| `CatEmbedHttp` | `maxBody` | `number` | Largest body |
| `CatEmbedHttp` | `maxHead` | `number` | Largest head |
| `CatEmbedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CatEmbedHttp` | `pool` | `string` | Connection pool |
| `CatEmbedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CatEmbedHttp` | `port` | `number` | Port |
| `CatEmbedHttp` | `recvBytes` | `number` | Read size |
| `CatEmbedHttp` | `serverName` | `string` | Server name |
| `CatEmbedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CatEmbedHttp` | `statusLinePattern` | `string` | Status line |
| `CatEmbedHttp` | `streams` | `[string]` | Streams |
| `CatEmbedHttp` | `targetPattern` | `string` | Target |
| `CatEmbedHttp` | `tls` | `boolean` | TLS |
| `CatEmbedHttp` | `tokenPattern` | `string` | Token |
| `CatEmbedHttp` | `valuePattern` | `string` | Header value |
| `BehaviorCatalogData` | `loadOnInit` | `boolean` | List on start |
| `BehaviorCatalogData` | `minScore` | `number` | Minimum match |
| `BehaviorCatalogData` | `prefetch` | `boolean` | Prefetch the whole tree |
| `BehaviorCatalogData` | `scope` | `[string]` | Where to look |
| `BehaviorCatalogData` | `startPackage` | `string` | Starting package |
| `BehaviorCatalogData` | `startTopic` | `string` | Starting topic |
| `BehaviorCatalog` | `describeLabel` | `string` | Details button label |
| `BehaviorCatalog` | `emptyDescription` | `string` | Empty explanation |
| `BehaviorCatalog` | `emptyIcon` | `string` | Empty icon |
| `BehaviorCatalog` | `emptyLabel` | `string` | Empty message |
| `BehaviorCatalog` | `look` | `string` | How are behaviors shown? |
| `BehaviorCatalog` | `maxChips` | `number` | How many chips? |
| `BehaviorCatalog` | `pick` | `string` | How is a behavior chosen? |
| `BehaviorCatalog` | `pickLabel` | `string` | Pick button label |
| `BehaviorCatalog` | `searchPlaceholder` | `string` | Search placeholder |
| `BehaviorCatalog` | `toggleLabel` | `string` | Switch label |

### `std-behavior-tour`

plays a real behavior through a scripted sequence so people can watch it work: a guided demo on a website, or a step-by-step tutorial. The composing program embeds the running behavior in the `demo` slot and lists `events` (the event each step sends) and `captions` (what is shown while it plays; only ever rendered, so they may be translated). The composed std-learn-transport owns Play / Pause / Step / Reset and the clock; on every step the tour emits TOUR_STEP { index, event } and shows that step's caption, and the program routes TOUR_STEP to the behavior's own events with a filtered listen (`Tour.TOUR_STEP -> MOVE when (= ?event "MOVE")`). Reset emits TOUR_RESET. `loop` quietly resets the demo after the last step (TOUR_RESET, intro caption) and plays again. `playWhenVisible` starts it the first time it scrolls into view (never under reduced motion), and `compact` keeps only Play / Pause and Reset, and `demoTheme` shows the demo in its own theme so it stands apart from the page. `presentation: "image"` shows a captured `poster` of the demo instead of running it (a light page stays fast on phones); `orb verify --compiled --screenshot-frames` captures that poster from the live demo before its first step. Pick to demonstrate or teach a behavior.

```clojure
uses BehaviorTour from "std/behaviors/std-behavior-tour"
```

Entity: `TourScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TourTransport` | `MODE_SELECTED`, `STEP`, `TOGGLE_RUN`, `RESET`, `SPEED_SET` | `LEARN_STEP`, `LEARN_RESET`, `LEARN_UPDATED` |
| `TourEmptyDemo` | none | none |
| `BehaviorTour` | `LEARN_STEP`, `TOUR_VISIBLE`, `TOUR_HIDDEN`, `TOUR_SHOWN`, `LEARN_RESET` | `TOUR_PLAY`, `TOUR_STEP`, `TOUR_RESET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TourTransport` | `autoRun` | `boolean` | Auto Run |
| `TourTransport` | `compact` | `boolean` | Compact controls |
| `TourTransport` | `doneLabel` | `string` | Done label |
| `TourTransport` | `matchMode` | `string` | Match Mode |
| `TourTransport` | `ofWord` | `string` | Of word |
| `TourTransport` | `pauseLabel` | `string` | Pause label |
| `TourTransport` | `pausedLabel` | `string` | Paused label |
| `TourTransport` | `playLabel` | `string` | Play label |
| `TourTransport` | `resetLabel` | `string` | Reset label |
| `TourTransport` | `runWhenVisible` | `boolean` | Play when visible |
| `TourTransport` | `runningLabel` | `string` | Running label |
| `TourTransport` | `speedLabel` | `string` | Speed label |
| `TourTransport` | `stepIntervalMs` | `number` | Step Interval (ms) |
| `TourTransport` | `stepLabel` | `string` | Step label |
| `TourTransport` | `stepWord` | `string` | Step word |
| `TourTransport` | `summary` | `string` | Concept |
| `TourTransport` | `title` | `string` | Title |
| `TourTransport` | `totalSteps` | `int` | Total Steps |
| `BehaviorTour` | `autoPlay` | `boolean` | Play on load |
| `BehaviorTour` | `captions` | `[string]` | Step captions |
| `BehaviorTour` | `compact` | `boolean` | Compact controls |
| `BehaviorTour` | `controlsAt` | `string` | Controls position |
| `BehaviorTour` | `demo` | `trait` | Demo |
| `BehaviorTour` | `demoTheme` | `string` | Demo theme |
| `BehaviorTour` | `desktopFrame` | `boolean` | Desktop frame |
| `BehaviorTour` | `doneLabel` | `string` | Done label |
| `BehaviorTour` | `events` | `[string]` | Step events |
| `BehaviorTour` | `introCaption` | `string` | Intro caption |
| `BehaviorTour` | `loop` | `boolean` | Loop |
| `BehaviorTour` | `ofWord` | `string` | Of word |
| `BehaviorTour` | `pauseLabel` | `string` | Pause label |
| `BehaviorTour` | `pausedLabel` | `string` | Paused label |
| `BehaviorTour` | `playLabel` | `string` | Play label |
| `BehaviorTour` | `playWhenVisible` | `boolean` | Play when visible |
| `BehaviorTour` | `poster` | `string` | Poster |
| `BehaviorTour` | `posterAlt` | `string` | Poster description |
| `BehaviorTour` | `posterAspect` | `string` | Poster aspect |
| `BehaviorTour` | `posterDark` | `string` | Dark poster |
| `BehaviorTour` | `presentation` | `string` | Presentation |
| `BehaviorTour` | `resetLabel` | `string` | Reset label |
| `BehaviorTour` | `runningLabel` | `string` | Running label |
| `BehaviorTour` | `speedLabel` | `string` | Speed label |
| `BehaviorTour` | `stepIntervalMs` | `number` | Step interval |
| `BehaviorTour` | `stepLabel` | `string` | Step label |
| `BehaviorTour` | `stepWord` | `string` | Step word |
| `BehaviorTour` | `summary` | `string` | Summary |
| `BehaviorTour` | `title` | `string` | Title |
| `BehaviorTour` | `tourContent` | `render-ui` | Tour layout |

### `std-billable-hour`

generic billable-hour timesheet primitive for legal, agency, and consulting domains. Lists entries in `browsing`; opens entry detail in `viewing_single` with Invoice / Write Off actions.

```clojure
uses BillableHour from "std/behaviors/std-billable-hour"
```

Entity: `BillableHour` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BillableHourTimesheet` | `BillableHourLoaded`, `BillableHourLoadFailed`, `REFETCH_PAGE`, `OPEN_HOURS`, `WRITE_OFF_HOURS`, `CLOSE_VIEW`, `INVOICE_HOURS` | `OPEN_HOURS`, `CLOSE_VIEW`, `INVOICE_HOURS`, `WRITE_OFF_HOURS`, `BillableHourLoaded`, `BillableHourLoadFailed` |
| `BillableHourTimesheetInlineButtonRender1` | none | `INVOICE_HOURS` |
| `BillableHourTimesheetInlineRoleGate2` | none | none |
| `BillableHourTimesheetInlineButtonRender3` | none | `WRITE_OFF_HOURS` |
| `BillableHourTimesheetInlineRoleGate4` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BillableHourTimesheet` | `columns` | `[ColumnSpec]` | Table columns |
| `BillableHourTimesheet` | `invoiceRoles` | `[string]` | Roles that can invoice |
| `BillableHourTimesheet` | `itemActions` | `[ItemAction]` | Row actions |
| `BillableHourTimesheet` | `pageSize` | `number` | How many time entry rows to fetch per page? |
| `BillableHourTimesheet` | `showHeader` | `boolean` | Show the list's own title row? |
| `BillableHourTimesheet` | `statLook` | `string` | Stat display look |
| `BillableHourTimesheet` | `tableLook` | `string` | Table look |
| `BillableHourTimesheet` | `title` | `string` | Section title |
| `BillableHourTimesheet` | `viewerRole` | `string` | Viewer's role |
| `BillableHourTimesheet` | `writeOffRoles` | `[string]` | Roles that can write off |
| `BillableHourTimesheetInlineButtonRender1` | `action` | `event` | Action |
| `BillableHourTimesheetInlineButtonRender1` | `actionPayload` | `InvoiceHoursPayload` | Action Payload |
| `BillableHourTimesheetInlineButtonRender1` | `ariaBusy` | `boolean` | Aria-busy |
| `BillableHourTimesheetInlineButtonRender1` | `ariaCurrent` | `string` | Aria-current |
| `BillableHourTimesheetInlineButtonRender1` | `ariaDescribedby` | `string` | Aria-describedby |
| `BillableHourTimesheetInlineButtonRender1` | `ariaExpanded` | `boolean` | Aria-expanded |
| `BillableHourTimesheetInlineButtonRender1` | `ariaHidden` | `boolean` | Aria-hidden |
| `BillableHourTimesheetInlineButtonRender1` | `ariaLabel` | `string` | Aria-label |
| `BillableHourTimesheetInlineButtonRender1` | `ariaLabelledby` | `string` | Aria-labelledby |
| `BillableHourTimesheetInlineButtonRender1` | `ariaLive` | `string` | Aria-live |
| `BillableHourTimesheetInlineButtonRender1` | `ariaPressed` | `string` | Aria-pressed |
| `BillableHourTimesheetInlineButtonRender1` | `ariaSelected` | `boolean` | Aria-selected |
| `BillableHourTimesheetInlineButtonRender1` | `className` | `string` | Class Name |
| `BillableHourTimesheetInlineButtonRender1` | `dir` | `string` | Dir |
| `BillableHourTimesheetInlineButtonRender1` | `disabled` | `boolean` | Disabled |
| `BillableHourTimesheetInlineButtonRender1` | `enter` | `string` | Enter |
| `BillableHourTimesheetInlineButtonRender1` | `enterDelay` | `number` | Enter Delay |
| `BillableHourTimesheetInlineButtonRender1` | `href` | `string` | Href |
| `BillableHourTimesheetInlineButtonRender1` | `htmlType` | `string` | HTML Type |
| `BillableHourTimesheetInlineButtonRender1` | `icon` | `icon` | Icon |
| `BillableHourTimesheetInlineButtonRender1` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `BillableHourTimesheetInlineButtonRender1` | `iconRight` | `icon` | Icon Right |
| `BillableHourTimesheetInlineButtonRender1` | `isLoading` | `boolean` | Is Loading |
| `BillableHourTimesheetInlineButtonRender1` | `label` | `string` | Label |
| `BillableHourTimesheetInlineButtonRender1` | `lang` | `string` | Lang |
| `BillableHourTimesheetInlineButtonRender1` | `leftIcon` | `icon` | Left Icon |
| `BillableHourTimesheetInlineButtonRender1` | `rightIcon` | `icon` | Right Icon |
| `BillableHourTimesheetInlineButtonRender1` | `role` | `string` | Role |
| `BillableHourTimesheetInlineButtonRender1` | `size` | `string` | Size |
| `BillableHourTimesheetInlineButtonRender1` | `skeleton` | `string` | Skeleton |
| `BillableHourTimesheetInlineButtonRender1` | `tabIndex` | `number` | Tab Index |
| `BillableHourTimesheetInlineButtonRender1` | `variant` | `string` | Variant |
| `BillableHourTimesheetInlineRoleGate2` | `content` | `trait` | Gated content |
| `BillableHourTimesheetInlineRoleGate2` | `roles` | `[string]` | Visible to roles |
| `BillableHourTimesheetInlineRoleGate2` | `viewerRole` | `string` | Viewer's role |
| `BillableHourTimesheetInlineButtonRender3` | `action` | `event` | Action |
| `BillableHourTimesheetInlineButtonRender3` | `actionPayload` | `WriteOffHoursPayload` | Action Payload |
| `BillableHourTimesheetInlineButtonRender3` | `ariaBusy` | `boolean` | Aria-busy |
| `BillableHourTimesheetInlineButtonRender3` | `ariaCurrent` | `string` | Aria-current |
| `BillableHourTimesheetInlineButtonRender3` | `ariaDescribedby` | `string` | Aria-describedby |
| `BillableHourTimesheetInlineButtonRender3` | `ariaExpanded` | `boolean` | Aria-expanded |
| `BillableHourTimesheetInlineButtonRender3` | `ariaHidden` | `boolean` | Aria-hidden |
| `BillableHourTimesheetInlineButtonRender3` | `ariaLabel` | `string` | Aria-label |
| `BillableHourTimesheetInlineButtonRender3` | `ariaLabelledby` | `string` | Aria-labelledby |
| `BillableHourTimesheetInlineButtonRender3` | `ariaLive` | `string` | Aria-live |
| `BillableHourTimesheetInlineButtonRender3` | `ariaPressed` | `string` | Aria-pressed |
| `BillableHourTimesheetInlineButtonRender3` | `ariaSelected` | `boolean` | Aria-selected |
| `BillableHourTimesheetInlineButtonRender3` | `className` | `string` | Class Name |
| `BillableHourTimesheetInlineButtonRender3` | `dir` | `string` | Dir |
| `BillableHourTimesheetInlineButtonRender3` | `disabled` | `boolean` | Disabled |
| `BillableHourTimesheetInlineButtonRender3` | `enter` | `string` | Enter |
| `BillableHourTimesheetInlineButtonRender3` | `enterDelay` | `number` | Enter Delay |
| `BillableHourTimesheetInlineButtonRender3` | `href` | `string` | Href |
| `BillableHourTimesheetInlineButtonRender3` | `htmlType` | `string` | HTML Type |
| `BillableHourTimesheetInlineButtonRender3` | `icon` | `icon` | Icon |
| `BillableHourTimesheetInlineButtonRender3` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `BillableHourTimesheetInlineButtonRender3` | `iconRight` | `icon` | Icon Right |
| `BillableHourTimesheetInlineButtonRender3` | `isLoading` | `boolean` | Is Loading |
| `BillableHourTimesheetInlineButtonRender3` | `label` | `string` | Label |
| `BillableHourTimesheetInlineButtonRender3` | `lang` | `string` | Lang |
| `BillableHourTimesheetInlineButtonRender3` | `leftIcon` | `icon` | Left Icon |
| `BillableHourTimesheetInlineButtonRender3` | `rightIcon` | `icon` | Right Icon |
| `BillableHourTimesheetInlineButtonRender3` | `role` | `string` | Role |
| `BillableHourTimesheetInlineButtonRender3` | `size` | `string` | Size |
| `BillableHourTimesheetInlineButtonRender3` | `skeleton` | `string` | Skeleton |
| `BillableHourTimesheetInlineButtonRender3` | `tabIndex` | `number` | Tab Index |
| `BillableHourTimesheetInlineButtonRender3` | `variant` | `string` | Variant |
| `BillableHourTimesheetInlineRoleGate4` | `content` | `trait` | Gated content |
| `BillableHourTimesheetInlineRoleGate4` | `roles` | `[string]` | Visible to roles |
| `BillableHourTimesheetInlineRoleGate4` | `viewerRole` | `string` | Viewer's role |

### `std-board`

generic N-column board primitive. `config.columns` is an array of column definitions ({ key, label, icon, variant }); the trait `array/map`s them on `BoardItemsLoaded` into `@entity.boards` where each board carries its filtered items + a count. The render is a `data-grid` over `@entity.boards` (one card per column) whose `renderItem` lambda nests a `data-list` over `@col.items` (the cards in that stage). N is config-driven — pass any number of columns; the outer `data-grid`'s `cols` is bound to `@config.gridCols` so the grid wraps if you exceed it. Topology = loading / viewing_board / viewing_card / adding / error — distinct from the cookie-cutter `loading/browsing/viewing_single/error` CRUD shape. App-level atoms (e.g. std-pipeline) compose std-board via `uses` and add a sibling persistor + extended source entity. `config.boardLook` switches the board body between the default N-column grid ('columns') and a Trello-style wide-column kanban ('kanban-classic'). `viewing_board` listens for REFETCH_QUERY/REFETCH_FILTER/REFETCH_PAGE (the std-search/std-filter/std-pagination wiring targets, no render on refetch — @entity.boards is bound reactively) and can optionally render its own search box (config.bodySearch, default false) and filter bar (config.filters, default []); no pagination control is rendered — a board's columns are not a paged list.

```clojure
uses Board from "std/behaviors/std-board"
```

Entity: `BoardView` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BoardItemBoard` | `BoardItemsLoaded`, `BoardItemsLoadFailed`, `BoardItemsSaved`, `BoardItemDeleted`, `BoardItemsSaveFailed`, `OPEN_CARD`, `ADD_CARD`, `MOVE_CARD`, `REORDER_CARD`, `REORDER_POSITION`, `REFETCH_QUERY`, `BoardItemsRelatedLoaded`, `REFETCH_FILTER`, `REFETCH_PAGE`, `BoardItemsPageLoaded`, `CLOSE_CARD`, `MOVE_PICKED`, `DELETE_CARD`, `SAVE_CARD`, `CANCEL_ADD` | `BoardItemsRelatedLoaded`, `OPEN_CARD`, `CLOSE_CARD`, `ADD_CARD`, `CANCEL_ADD`, `SAVE_CARD`, `MOVE_CARD`, `REORDER_CARD`, `DELETE_CARD`, `EDIT_CARD`, `QUICK_EDIT_CARD`, `BoardItemsLoaded`, `BoardItemsPageLoaded`, `BoardItemsLoadFailed`, `BoardItemsSaved`, `BoardItemDeleted`, `BoardItemsSaveFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BoardItemBoard` | `addForm` | `string` | Which form adds a card? |
| `BoardItemBoard` | `addLabel` | `string` | Add button label |
| `BoardItemBoard` | `addPlacement` | `string` | Add button placement |
| `BoardItemBoard` | `boardLook` | `string` | Board look |
| `BoardItemBoard` | `bodyContent` | `render-ui` | Body content tree |
| `BoardItemBoard` | `bodySearch` | `boolean` | Show the board's own search box? |
| `BoardItemBoard` | `cardActions` | `[ItemAction]` | Card panel action list |
| `BoardItemBoard` | `cardActionsContent` | `render-ui` | Card panel actions |
| `BoardItemBoard` | `cardDescriptionBinding` | `string` | Card description binding |
| `BoardItemBoard` | `cardEnter` | `string` | Card entrance |
| `BoardItemBoard` | `cardIdBinding` | `string` | Card id binding |
| `BoardItemBoard` | `cardLook` | `string` | Card look |
| `BoardItemBoard` | `cardNotesBinding` | `string` | Card notes binding |
| `BoardItemBoard` | `cardQuickEdit` | `boolean` | Show an Edit button on each card? |
| `BoardItemBoard` | `cardStageBinding` | `string` | Card stage binding |
| `BoardItemBoard` | `cardStageVariantBinding` | `string` | Card stage badge colour binding |
| `BoardItemBoard` | `cardTitleBinding` | `string` | Card title binding |
| `BoardItemBoard` | `columnLabels` | `[string]` | Column labels |
| `BoardItemBoard` | `columns` | `[BoardColumnSpec]` | Columns |
| `BoardItemBoard` | `draggable` | `boolean` | Drag cards |
| `BoardItemBoard` | `filterBarLook` | `string` | Filter bar look |
| `BoardItemBoard` | `filters` | `[FilterSpec]` | Which filters should appear above the board? |
| `BoardItemBoard` | `formFields` | `[field]` | New-card fields |
| `BoardItemBoard` | `gridCols` | `number` | Grid columns |
| `BoardItemBoard` | `groupByField` | `field` | Group-by field |
| `BoardItemBoard` | `include` | `[string]` | Which relation fields to hydrate? |
| `BoardItemBoard` | `kanbanClassicBodyContent` | `render-ui` | Kanban classic body content tree |
| `BoardItemBoard` | `matchField` | `field` | Only show cards whose field has one value? |
| `BoardItemBoard` | `matchValue` | `string` | The value matchField must equal |
| `BoardItemBoard` | `maxRows` | `number` | Board card cap |
| `BoardItemBoard` | `openEvent` | `event` | What does a card's Open button do? |
| `BoardItemBoard` | `pageSize` | `number` | Fetch page size |
| `BoardItemBoard` | `parentField` | `field` | Which field ties these rows to the page's record? |
| `BoardItemBoard` | `relatedEntity` | `entity` | Related entity |
| `BoardItemBoard` | `relatedMaxRows` | `number` | Related rows matched per search |
| `BoardItemBoard` | `relatedSearchField` | `field` | Related search field |
| `BoardItemBoard` | `scopeField` | `field` | Only show cards owned by the signed-in user? |
| `BoardItemBoard` | `searchField` | `field` | Which column does the search box match against? |
| `BoardItemBoard` | `searchPlaceholder` | `string` | Search box placeholder text |
| `BoardItemBoard` | `searchRelation` | `field` | Search through relation |
| `BoardItemBoard` | `showHeader` | `boolean` | Show the board's own title row? |
| `BoardItemBoard` | `title` | `string` | Board title |
| `BoardItemBoard` | `toolbarActions` | `[ItemAction]` | Buttons beside the Add button |
| `BoardItemBoard` | `viewerRole` | `string` | Viewer's role |

### `std-book-reader`

reads a multi-chapter book one chapter at a time. Opens on a cover (cover image, title, subtitle, author, a start button and the table of contents); reading shows a contents rail with the current chapter marked, the chapter title and progress, the chapter text (markdown) and previous/next buttons. Supports right-to-left books. Emits CHAPTER_OPENED on every chapter change. Pick for handbooks, manifestos, course readers and long-form guides.

```clojure
uses BookReader from "std/behaviors/std-book-reader"
```

Entity: `BookReaderView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BookReaderRead` | `START_READING`, `OPEN_CHAPTER`, `NEXT_CHAPTER`, `PREV_CHAPTER`, `BACK_TO_COVER` | `CHAPTER_OPENED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BookReaderRead` | `author` | `string` | Author |
| `BookReaderRead` | `chapters` | `[BookChapter]` | Chapters |
| `BookReaderRead` | `contentsLabel` | `string` | Contents heading |
| `BookReaderRead` | `coverContent` | `render-ui` | Cover body |
| `BookReaderRead` | `coverImage` | `string` | Cover image |
| `BookReaderRead` | `coverLabel` | `string` | Back-to-cover label |
| `BookReaderRead` | `direction` | `string` | Text direction |
| `BookReaderRead` | `nextLabel` | `string` | Next button label |
| `BookReaderRead` | `opensAt` | `string` | Opens at |
| `BookReaderRead` | `previousLabel` | `string` | Previous button label |
| `BookReaderRead` | `readingContent` | `render-ui` | Reading body |
| `BookReaderRead` | `startLabel` | `string` | Start button label |
| `BookReaderRead` | `subtitle` | `string` | Subtitle |
| `BookReaderRead` | `title` | `string` | Title |

### `std-browse`

std-browse as a Function — single primitive: data-grid. Owns the fetch + REFETCH (query/filter/page) state machine. Consumers configure fields/imageField/itemActions/cols/gap/variant; the atom renders the grid. Each `fields[]` entry accepts `{ name, label, variant }` plus optional `referenceEntity` + `displayField` to render a foreign-key column as the joined entity's display value (data-grid resolves @list[referenceEntity] at render time when both keys are present). `browseLook` (table default / dense / feed / gallery / master-detail / triage) selects one of six render bodies; dense/feed/gallery were folded in from std-browse-dense/-feed/-gallery (Phase 5.B); master-detail (split record view driven by the guarded VIEW/CLOSE self-transitions) and triage (inbox rows) were folded in 2026-07-26. Consumers retarget by setting browseLook.

```clojure
uses Browse from "std/behaviors/std-browse"
```

Entity: `BrowseItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MasterListView` | `DataListLoadFailed`, `DataListLoaded` | `VIEW`, `DataListLoadFailed`, `DataListLoaded` |
| `BrowseItemBrowse` | `BrowseItemLoaded`, `BrowseItemLoadFailed`, `REFETCH_QUERY`, `BrowseItemRelatedLoaded`, `REFETCH_FILTER`, `REFETCH_PAGE`, `VIEW`, `CLOSE` | `BrowseItemRelatedLoaded`, `BrowseItemLoaded`, `BrowseItemLoadFailed`, `VIEW`, `EDIT`, `DELETE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MasterListView` | `accepts` | `string` | Accepts |
| `MasterListView` | `ariaBusy` | `boolean` | Aria-busy |
| `MasterListView` | `ariaCurrent` | `string` | Aria-current |
| `MasterListView` | `ariaDescribedby` | `string` | Aria-describedby |
| `MasterListView` | `ariaExpanded` | `boolean` | Aria-expanded |
| `MasterListView` | `ariaHidden` | `boolean` | Aria-hidden |
| `MasterListView` | `ariaLabel` | `string` | Aria-label |
| `MasterListView` | `ariaLabelledby` | `string` | Aria-labelledby |
| `MasterListView` | `ariaLive` | `string` | Aria-live |
| `MasterListView` | `ariaPressed` | `string` | Aria-pressed |
| `MasterListView` | `ariaSelected` | `boolean` | Aria-selected |
| `MasterListView` | `className` | `string` | Class Name |
| `MasterListView` | `columns` | `[ui-data-list::DataListColumnsItem]` | Columns |
| `MasterListView` | `currentUser` | `string` | Current User |
| `MasterListView` | `dir` | `string` | Dir |
| `MasterListView` | `dndItemIdField` | `string` | Dnd Item Id Field |
| `MasterListView` | `dndRoot` | `boolean` | Dnd Root |
| `MasterListView` | `dragGroup` | `string` | Drag Group |
| `MasterListView` | `dropEvent` | `string` | Drop Event |
| `MasterListView` | `emptyAction` | `ui-data-list::DataListEmptyAction` | Empty Action |
| `MasterListView` | `emptyDescription` | `string` | Empty Description |
| `MasterListView` | `emptyIcon` | `icon` | Empty Icon |
| `MasterListView` | `emptyMessage` | `string` | Empty Message |
| `MasterListView` | `emptyTitle` | `string` | Empty Title |
| `MasterListView` | `enter` | `string` | Enter |
| `MasterListView` | `enterDelay` | `number` | Enter Delay |
| `MasterListView` | `error` | `ui-data-list::DataListError` | Error |
| `MasterListView` | `fields` | `[ui-data-list::DataListFieldsItem]` | Fields |
| `MasterListView` | `gap` | `string` | Gap |
| `MasterListView` | `groupBy` | `string` | Group By |
| `MasterListView` | `groupFormat` | `string` | Group Format |
| `MasterListView` | `hasMore` | `boolean` | Has More |
| `MasterListView` | `infiniteScroll` | `boolean` | Infinite Scroll |
| `MasterListView` | `isLoading` | `boolean` | Is Loading |
| `MasterListView` | `itemActions` | `[ui-data-list::DataListItemActionsItem]` | Item Actions |
| `MasterListView` | `itemClickEvent` | `event` | Item Click Event |
| `MasterListView` | `itemEnter` | `string` | Item Enter |
| `MasterListView` | `lang` | `string` | Lang |
| `MasterListView` | `loadMoreEvent` | `event` | Load More Event |
| `MasterListView` | `longPressEvent` | `event` | Long Press Event |
| `MasterListView` | `look` | `string` | Look |
| `MasterListView` | `maxInlineActions` | `number` | Max Inline Actions |
| `MasterListView` | `maxRows` | `number` | Most rows per load |
| `MasterListView` | `pageSize` | `number` | Page Size |
| `MasterListView` | `positionEvent` | `string` | Position Event |
| `MasterListView` | `relationsData` | `Map<string,[ui-data-list::DataListRelationsDataValueItem]>` | Relations Data |
| `MasterListView` | `reorderEvent` | `event` | Reorder Event |
| `MasterListView` | `reorderable` | `boolean` | Reorderable |
| `MasterListView` | `role` | `string` | Role |
| `MasterListView` | `selfFetch` | `boolean` | Fetch its own rows on mount? |
| `MasterListView` | `senderField` | `string` | Sender Field |
| `MasterListView` | `senderLabelField` | `string` | Sender Label Field |
| `MasterListView` | `skeleton` | `string` | Skeleton |
| `MasterListView` | `sortBy` | `string` | Sort By |
| `MasterListView` | `sortDirection` | `string` | Sort Direction |
| `MasterListView` | `sortable` | `boolean` | Sortable |
| `MasterListView` | `surface` | `string` | Surface |
| `MasterListView` | `swipeLeftActions` | `[ui-data-list::DataListSwipeLeftActionsItem]` | Swipe Left Actions |
| `MasterListView` | `swipeLeftEvent` | `event` | Swipe Left Event |
| `MasterListView` | `swipeRightActions` | `[ui-data-list::DataListSwipeRightActionsItem]` | Swipe Right Actions |
| `MasterListView` | `swipeRightEvent` | `event` | Swipe Right Event |
| `MasterListView` | `tabIndex` | `number` | Tab Index |
| `MasterListView` | `variant` | `string` | Variant |
| `MasterListView` | `viewerRole` | `string` | Viewer's role |
| `BrowseItemBrowse` | `bodyContent` | `render-ui` | Body content tree |
| `BrowseItemBrowse` | `bodySearch` | `boolean` | Show the list's own search box? |
| `BrowseItemBrowse` | `browseLook` | `string` | Browse look |
| `BrowseItemBrowse` | `cols` | `number` | How many columns in the grid? |
| `BrowseItemBrowse` | `columns` | `[ColumnSpec]` | Table columns |
| `BrowseItemBrowse` | `denseBodyContent` | `render-ui` | Dense look body |
| `BrowseItemBrowse` | `detailActions` | `[BrowseDetailAction]` | Master-detail record pane actions |
| `BrowseItemBrowse` | `detailCloseEvent` | `event` | Which pane action closes the record? |
| `BrowseItemBrowse` | `detailFields` | `[BrowseFieldSpec]` | Which fields appear in the master-detail record pane? |
| `BrowseItemBrowse` | `displayPageSize` | `number` | How many rows to show at once? |
| `BrowseItemBrowse` | `emptyDescription` | `string` | Empty-state description |
| `BrowseItemBrowse` | `emptyIcon` | `icon` | Empty-state icon |
| `BrowseItemBrowse` | `emptyTitle` | `string` | Empty-state title |
| `BrowseItemBrowse` | `feedBodyContent` | `render-ui` | Feed look body |
| `BrowseItemBrowse` | `feedSurface` | `string` | How are feed items separated? |
| `BrowseItemBrowse` | `fields` | `[BrowseFieldSpec]` | Which fields should appear as columns? |
| `BrowseItemBrowse` | `filterBarLook` | `string` | Filter bar look |
| `BrowseItemBrowse` | `filters` | `[FilterSpec]` | Which filters should appear above the list? |
| `BrowseItemBrowse` | `galleryBodyContent` | `render-ui` | Gallery look body |
| `BrowseItemBrowse` | `gap` | `string` | Spacing between rows |
| `BrowseItemBrowse` | `imageField` | `field` | Which field holds the row image? |
| `BrowseItemBrowse` | `include` | `[string]` | Which relation fields to hydrate? |
| `BrowseItemBrowse` | `initialFilterField` | `field` | Which field does the first load filter on? |
| `BrowseItemBrowse` | `initialFilterValue` | `string` | What value does the first load filter for? |
| `BrowseItemBrowse` | `itemActions` | `[ItemAction]` | What actions can users take on each row? |
| `BrowseItemBrowse` | `itemClickEvent` | `event` | Which event does clicking a row fire? |
| `BrowseItemBrowse` | `itemEnter` | `string` | Row entrance |
| `BrowseItemBrowse` | `masterDetailBodyContent` | `render-ui` | Master-detail look body (no selection) |
| `BrowseItemBrowse` | `masterDetailRecordBodyContent` | `render-ui` | Master-detail look body (record open) |
| `BrowseItemBrowse` | `maxInlineActions` | `number` | How many row actions to show before collapsing? |
| `BrowseItemBrowse` | `maxRows` | `number` | Most rows per load |
| `BrowseItemBrowse` | `orderBy` | `string` | Which field orders the list? |
| `BrowseItemBrowse` | `pageSize` | `number` | How many rows to fetch per page? |
| `BrowseItemBrowse` | `parentField` | `field` | Which field ties these rows to the page's record? |
| `BrowseItemBrowse` | `relatedEntity` | `entity` | Related entity |
| `BrowseItemBrowse` | `relatedSearchField` | `field` | Related search field |
| `BrowseItemBrowse` | `scopeField` | `field` | Only show records owned by the signed-in user? |
| `BrowseItemBrowse` | `searchField` | `field` | Which column does the search box match against? |
| `BrowseItemBrowse` | `searchPlaceholder` | `string` | Search box placeholder text |
| `BrowseItemBrowse` | `searchRelation` | `field` | Search through relation |
| `BrowseItemBrowse` | `selectable` | `boolean` | Show row selection checkboxes? |
| `BrowseItemBrowse` | `singlePagePager` | `string` | Show the pager when there is only one page? |
| `BrowseItemBrowse` | `surface` | `string` | Paint a surface behind the list? |
| `BrowseItemBrowse` | `triageBodyContent` | `render-ui` | Triage look body |
| `BrowseItemBrowse` | `viewerRole` | `string` | Viewer's role |

### `std-calendar`

std-calendar as a Function — owns the fetch + SELECT_DAY state machine; default bodyContent renders the month-grid + upcoming-events tree. `config.calendarLook` switches the body between the default month-grid ('month'), a day-grouped agenda list ('agenda-list'), and a 7-column week timeline ('week-timeline') while inheriting the same trait, state machine, emits, and listens.

```clojure
uses Calendar from "std/behaviors/std-calendar"
```

Entity: `CalendarEvent` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CalendarEventCalendar` | `CalendarEventRelatedLoaded`, `CalendarEventLoaded`, `CalendarEventLoadFailed`, `SELECT_DAY`, `CALENDAR_PREV_WEEK`, `CALENDAR_NEXT_WEEK`, `REFETCH_QUERY`, `REFETCH_FILTER`, `RETRY` | `CalendarEventRelatedLoaded`, `CalendarEventLoaded`, `CalendarEventLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CalendarEventCalendar` | `agendaGroupBy` | `string` | Agenda group-by field |
| `CalendarEventCalendar` | `agendaItemActions` | `[ItemAction]` | Agenda item actions |
| `CalendarEventCalendar` | `agendaListBodyContent` | `render-ui` | Agenda list body content tree |
| `CalendarEventCalendar` | `badgeBinding` | `string` | Badge binding |
| `CalendarEventCalendar` | `bodyContent` | `render-ui` | Body content tree |
| `CalendarEventCalendar` | `bodySearch` | `boolean` | Show the calendar's own search box? |
| `CalendarEventCalendar` | `calendarLook` | `string` | Calendar look |
| `CalendarEventCalendar` | `descriptionBinding` | `string` | Description binding |
| `CalendarEventCalendar` | `fields` | `[CalendarFieldSpec]` | Upcoming-events columns |
| `CalendarEventCalendar` | `filterBarLook` | `string` | Filter bar look |
| `CalendarEventCalendar` | `filters` | `[FilterSpec]` | Which filters should appear above the calendar? |
| `CalendarEventCalendar` | `include` | `[string]` | Which relation fields to hydrate? |
| `CalendarEventCalendar` | `maxRows` | `number` | Calendar event cap |
| `CalendarEventCalendar` | `onEventClick` | `event` | On Event Click |
| `CalendarEventCalendar` | `parentField` | `field` | Which field ties these rows to the page's record? |
| `CalendarEventCalendar` | `relatedEntity` | `entity` | Related entity |
| `CalendarEventCalendar` | `relatedMaxRows` | `number` | Related rows matched per search |
| `CalendarEventCalendar` | `relatedSearchField` | `field` | Related search field |
| `CalendarEventCalendar` | `scopeField` | `field` | Only show entries owned by the signed-in user? |
| `CalendarEventCalendar` | `searchField` | `field` | Which column does the search box match against? |
| `CalendarEventCalendar` | `searchPlaceholder` | `string` | Search box placeholder text |
| `CalendarEventCalendar` | `searchRelation` | `field` | Search through relation |
| `CalendarEventCalendar` | `startField` | `field` | Start field |
| `CalendarEventCalendar` | `tableLook` | `string` | Table look |
| `CalendarEventCalendar` | `timeBinding` | `string` | Time binding |
| `CalendarEventCalendar` | `title` | `string` | Title |
| `CalendarEventCalendar` | `titleBinding` | `string` | Title binding |
| `CalendarEventCalendar` | `viewerRole` | `string` | Viewer's role |
| `CalendarEventCalendar` | `weekTimelineBodyContent` | `render-ui` | Week timeline body content tree |

### `std-canvas-theme`

the drawing axes a native canvas paints with, resolved from the merged theme tokens (twin of orbital-core canvas_theme.rs, pinned by 124 Chromium fixtures). CANVAS_THEME_RESOLVE reads the color, typography, radii and type-scale tokens plus the diagram, geometry and surface strings (an absent token is the empty string) and emits CANVAS_THEME_RESULT: the 22 tones, the 8 series, the ground and surfaces as the rgb() or rgba() text Chromium computes, strokes, dash and dot lists, fill, marker, label, text sizes and corner. A missing series color rotates the primary hue in oklch by 45 degrees per step; hex, rgb() and rgba() tokens parse, any other form stays unresolved.

```clojure
uses CanvasTheme from "std/behaviors/std-canvas-theme"
```

Entity: `CanvasThemeRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CtMerge` | `THEME_KEYS`, `THEME_RESOLVE`, `THEME_MERGE`, `THEME_CSS_VARS`, `THEME_CARRY` | `THEME_KEYS_RESULT`, `THEME_RESOLVED`, `THEME_MERGED`, `THEME_CSS_VARS_RESULT`, `THEME_CARRIED` |
| `CanvasTheme` | `CANVAS_THEME_PRESET`, `THEME_MERGED`, `CANVAS_THEME_RESOLVE` | `THEME_MERGE`, `CANVAS_THEME_RESOLVE`, `CANVAS_THEME_RESULT` |

### `std-card-grid`

a titled grid of content cards from a config list. Each card can carry an image (screenshots, portfolio, case studies), a portrait (team members), an icon, a badge, a title, a description and a link. `look` picks media cards, centered profile cards, or plain text cards. Pick for showcases, team pages, case studies, service catalogs and testimonials.

```clojure
uses CardGrid from "std/behaviors/std-card-grid"
```

Entity: `CardGridView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CardGridRender` | `CARD_OPEN` | `CARD_OPENED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CardGridRender` | `alignment` | `string` | Heading alignment |
| `CardGridRender` | `columns` | `number` | Max columns |
| `CardGridRender` | `edgeBottom` | `string` | Bottom edge |
| `CardGridRender` | `edgeColor` | `string` | Edge fill |
| `CardGridRender` | `edgeTop` | `string` | Top edge |
| `CardGridRender` | `heading` | `string` | Heading |
| `CardGridRender` | `items` | `[CardItem]` | Cards |
| `CardGridRender` | `lede` | `string` | Supporting text |
| `CardGridRender` | `look` | `string` | Card look |
| `CardGridRender` | `reveal` | `string` | Reveal |
| `CardGridRender` | `surface` | `string` | Surface |
| `CardGridRender` | `texture` | `boolean` | Texture |

### `std-chat-workspace`

a team-chat workspace laid out like Slack, for any conversation data; every trait reads only its own entity, so a consumer rebinds each one onto its own message, membership, person and channel entities (the field names here are the contract) and wires the emits to its persistor. WorkspaceShell lays out the columns: the rail (ChannelRail over PeopleRail), the open conversation (ConversationHeader, MessageFeed, MessageComposer) and the side panels (ThreadPanel, MembersPanel, PeoplePicker), which open beside the conversation and never cover it; on a phone the rail and the conversation take turns, with a back button in the header. ChannelRail lists the viewer's channel memberships under Channels with a New channel button (CHANNEL_PICKED opens one, NEW_CHANNEL_REQUESTED asks the consumer for a create form) and hands the direct messages' unread counts to PeopleRail, which lists everyone else under Direct messages; clicking a person emits PERSON_PICKED, for std-conversation's DirectMessageOpener, with no menu in between. ConversationHeader shows the name, topic, Private and Archived badges, the member count (opens the members) and Pinned. MessageFeed lists the conversation's messages (not thread replies) through the data-list feed variant: grouped per author, day dividers, hover actions (Reply in thread, Pin, plus the consumer's extraActions) and an N replies line that opens the thread. MessageComposer writes a message (Message #name) with an emoji picker and the consumer's tools as icon buttons and emits SEND_MESSAGE { data } for std-conversation's MessagePersistor. ThreadPanel shows the thread (first message, replies, a reply box that sends with threadRootId) or the pinned messages; MembersPanel the members with Add people; PeoplePicker the roster to add from (MEMBER_PICKED, for MemberAdder). REFRESH reloads after a write.

```clojure
uses ChatWorkspace from "std/behaviors/std-chat-workspace"
```

Entity: `WorkspaceMessage` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WorkspaceShell` | `CONVERSATION_OPEN`, `CONVERSATION_CLOSE` | `CONVERSATION_OPENED`, `CONVERSATION_CLOSED` |
| `ChannelRail` | `RELOAD`, `RailMembershipsLoaded`, `RailLoadFailed`, `CHANNEL_ROW`, `NEW_CHANNEL`, `MARK_OPEN` | `CHANNEL_PICKED`, `DIRECT_UNREAD`, `MY_CHANNELS`, `NEW_CHANNEL_REQUESTED`, `RailLoadFailed` |
| `ChannelBrowser` | `BrowseChannelsLoaded`, `JOINED`, `JOIN_ROW`, `BrowseLoadFailed` | `CHANNEL_JOIN`, `BrowseLoadFailed` |
| `PeopleRail` | `RailPeopleLoaded`, `UNREAD`, `PeopleLoadFailed`, `PERSON_ROW`, `OPENED` | `PERSON_PICKED`, `PeopleLoadFailed` |
| `ConversationHeader` | `CONVERSATION_SHOWN`, `HeaderChannelLoaded`, `PAINT`, `HeaderLoadFailed`, `MEMBERS_COUNTED` | `HEADER_BACK`, `MEMBERS_OPEN`, `PINNED_OPEN`, `PAINT`, `SEARCH_OPEN`, `HeaderLoadFailed` |
| `MessageFeed` | `SHOW`, `REFRESH`, `FeedLoaded`, `FeedLoadFailed` | `THREAD_OPEN`, `PIN_TOGGLE`, `FeedLoadFailed` |
| `MessageComposer` | `OPENED`, `TOOL_PRESSED`, `DRAFT_CHANGED`, `SUGGEST`, `PAINT`, `TAGS_LOADED`, `TAG_SUGGESTION_PICKED`, `EMOJI_PICKED`, `APPEND`, `ATTACHED`, `DETACH`, `SEND` | `SEND_MESSAGE`, `TOOL_USED`, `TAG_PICKED`, `SUGGEST`, `PAINT` |
| `TagSource` | `TagRowsLoaded`, `TagLoadFailed` | `TAGS_LOADED` |
| `ThreadPanel` | `SWITCHED`, `THREAD_SHOW`, `PINNED_SHOW`, `PANEL_CLOSE`, `ThreadRowsLoaded`, `REPLY_DRAFT`, `REPLY_SEND`, `REFRESH`, `PanelLoadFailed`, `PinnedRowsLoaded` | `SEND_MESSAGE`, `PANEL_CLOSE`, `PanelLoadFailed` |
| `MembersPanel` | `MEMBERS_SHOW`, `HIDE`, `PanelMembersLoaded`, `ADD_PEOPLE_PRESSED`, `MEMBER_ROW`, `REFRESH`, `MembersLoadFailed` | `ADD_PEOPLE`, `MEMBER_OPENED`, `MembersLoadFailed` |
| `MemberCounter` | `COUNT`, `RECOUNT`, `CountMembersLoaded`, `CountLoadFailed` | `MEMBERS_COUNTED`, `CountLoadFailed` |
| `SearchPanel` | `SEARCH_SHOW`, `SWITCHED`, `QUERY_CHANGED`, `SEARCH_RUN`, `SearchRowsLoaded`, `RESULT_OPEN`, `SEARCH_CLOSE`, `HIDE`, `SearchLoadFailed` | `SEARCH_RESULT_PICKED`, `SearchLoadFailed` |
| `PeoplePicker` | `PICK`, `HIDE`, `PickPeopleLoaded`, `PERSON_ADD`, `PickLoadFailed` | `MEMBER_PICKED`, `PickLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WorkspaceShell` | `channelBrowserTrait` | `trait` | Channels to join |
| `WorkspaceShell` | `channelRailTrait` | `trait` | Channels list |
| `WorkspaceShell` | `composerTrait` | `trait` | Composer |
| `WorkspaceShell` | `feedTrait` | `trait` | Message feed |
| `WorkspaceShell` | `headerTrait` | `trait` | Conversation header |
| `WorkspaceShell` | `membersPanelTrait` | `trait` | Members panel |
| `WorkspaceShell` | `peoplePickerTrait` | `trait` | Add people panel |
| `WorkspaceShell` | `peopleRailTrait` | `trait` | Direct messages list |
| `WorkspaceShell` | `pickDescription` | `string` | Text shown before a conversation is open |
| `WorkspaceShell` | `pickTitle` | `string` | Title shown before a conversation is open |
| `WorkspaceShell` | `searchPanelTrait` | `trait` | Message search panel |
| `WorkspaceShell` | `threadPanelTrait` | `trait` | Thread and pinned panel |
| `ChannelRail` | `channelsTitle` | `string` | Title over the channels |
| `ChannelRail` | `defaultChannel` | `string` | Channel opened on entry |
| `ChannelRail` | `maxRows` | `number` | Most rows per load |
| `ChannelRail` | `newChannelLabel` | `string` | Label of the new-channel button |
| `ChannelRail` | `noChannels` | `string` | Shown when the viewer belongs to no channel |
| `ChannelBrowser` | `maxRows` | `number` | Most channels listed |
| `PeopleRail` | `directTitle` | `string` | Title over the people |
| `PeopleRail` | `maxRows` | `number` | Most rows per load |
| `PeopleRail` | `noPeople` | `string` | Shown when nobody else is in the roster |
| `ConversationHeader` | `archivedLabel` | `string` |  |
| `ConversationHeader` | `backLabel` | `string` |  |
| `ConversationHeader` | `membersLabel` | `string` |  |
| `ConversationHeader` | `pinnedLabel` | `string` |  |
| `ConversationHeader` | `privateLabel` | `string` |  |
| `ConversationHeader` | `searchLabel` | `string` |  |
| `MessageFeed` | `emptyDescription` | `string` |  |
| `MessageFeed` | `emptyTitle` | `string` |  |
| `MessageFeed` | `extraActions` | `[FeedAction]` | More actions on each message |
| `MessageFeed` | `maxMessages` | `number` | Most messages shown |
| `MessageFeed` | `pinLabel` | `string` |  |
| `MessageFeed` | `replyLabel` | `string` |  |
| `MessageComposer` | `attachmentLabel` | `string` |  |
| `MessageComposer` | `detachLabel` | `string` |  |
| `MessageComposer` | `emojiLabel` | `string` |  |
| `MessageComposer` | `maxSuggestions` | `number` | How many records the @ list shows |
| `MessageComposer` | `placeholder` | `string` | Composer placeholder |
| `MessageComposer` | `sendLabel` | `string` |  |
| `MessageComposer` | `tools` | `[ChatTool]` | Composer tools |
| `TagSource` | `badge` | `string` | Tag shown beside each suggestion |
| `TagSource` | `enabled` | `boolean` | Offer these records after @? |
| `TagSource` | `hrefPrefix` | `string` | Where a record of this kind opens |
| `TagSource` | `kind` | `string` | Kind of record |
| `TagSource` | `labelField` | `string` | Field that names a record |
| `TagSource` | `maxRows` | `number` |  |
| `ThreadPanel` | `closeLabel` | `string` |  |
| `ThreadPanel` | `maxRows` | `number` |  |
| `ThreadPanel` | `noPinned` | `string` |  |
| `ThreadPanel` | `pinnedTitle` | `string` |  |
| `ThreadPanel` | `replyPlaceholder` | `string` |  |
| `ThreadPanel` | `sendLabel` | `string` |  |
| `ThreadPanel` | `threadTitle` | `string` |  |
| `MembersPanel` | `addPeopleLabel` | `string` |  |
| `MembersPanel` | `closeLabel` | `string` |  |
| `MembersPanel` | `maxRows` | `number` |  |
| `MembersPanel` | `membersTitle` | `string` |  |
| `MemberCounter` | `maxRows` | `number` |  |
| `SearchPanel` | `closeLabel` | `string` |  |
| `SearchPanel` | `maxResults` | `number` |  |
| `SearchPanel` | `noResults` | `string` |  |
| `SearchPanel` | `searchPlaceholder` | `string` |  |
| `SearchPanel` | `searchTitle` | `string` |  |
| `SearchPanel` | `startDescription` | `string` |  |
| `SearchPanel` | `startTitle` | `string` |  |
| `PeoplePicker` | `closeLabel` | `string` |  |
| `PeoplePicker` | `maxRows` | `number` |  |
| `PeoplePicker` | `retryLabel` | `string` |  |
| `PeoplePicker` | `title` | `string` |  |

### `std-collection-fetch`

headless collection fetcher. On INIT it fetches every row of the linked entity and emits CollectionItemLoaded for a sibling (stats, list) to consume; a failure emits CollectionItemLoadFailed and notifies with config.failureMessage followed by the error. Renders nothing.

```clojure
uses CollectionFetch from "std/behaviors/std-collection-fetch"
```

Entity: `CollectionItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CollectionItemFetcher` | `CollectionItemLoadFailed` | `CollectionItemLoaded`, `CollectionItemLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CollectionItemFetcher` | `failureMessage` | `string` | Failure message |
| `CollectionItemFetcher` | `maxRows` | `number` | Most rows per load |

### `std-confirmation`

Modal-only confirmation trait: renders ONLY to the `modal` slot. Consumers configure icon/title/alertMessage/confirmLabel at the trait-ref call site via `config: { ... }`. Side effects (persist delete, notify, etc.) belong in a sibling coordinator trait that `listens { ConfirmTrait CONFIRM -> DO_DELETE }`.

```clojure
uses Confirmation from "std/behaviors/std-confirmation"
```

Entity: `ConfirmAction` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ConfirmActionConfirmation` | `ConfirmActionLoadFailed`, `REQUEST`, `CONFIRM`, `CANCEL`, `CLOSE` | `CONFIRM`, `CANCEL`, `ConfirmActionLoadFailed`, `ConfirmActionLoaded` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ConfirmActionConfirmation` | `alertMessage` | `string` | Alert message |
| `ConfirmActionConfirmation` | `confirmLabel` | `string` | Confirm button |
| `ConfirmActionConfirmation` | `icon` | `string` | Icon |
| `ConfirmActionConfirmation` | `maxRows` | `number` | Most rows per load |
| `ConfirmActionConfirmation` | `title` | `string` | Modal title |

### `std-dashboard-grid-embedded`

embeddable sibling of std-dashboard-grid-layout. Renders the same toolbar / filter / 12-tile grid contract WITHOUT wrapping it in dashboard-layout chrome (no sidebar, no appName, no nav). Use inside another app shell that already owns the surrounding chrome.

```clojure
uses DashboardGridEmbedded from "std/behaviors/std-dashboard-grid-embedded"
```

Entity: `DashboardGridEmbeddedData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SimpleGrid1` | none | none |
| `EmptyTile` | none | none |
| `DashboardGridEmbedded` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SimpleGrid1` | `ariaBusy` | `boolean` | Aria-busy |
| `SimpleGrid1` | `ariaCurrent` | `string` | Aria-current |
| `SimpleGrid1` | `ariaDescribedby` | `string` | Aria-describedby |
| `SimpleGrid1` | `ariaExpanded` | `boolean` | Aria-expanded |
| `SimpleGrid1` | `ariaHidden` | `boolean` | Aria-hidden |
| `SimpleGrid1` | `ariaLabel` | `string` | Aria-label |
| `SimpleGrid1` | `ariaLabelledby` | `string` | Aria-labelledby |
| `SimpleGrid1` | `ariaLive` | `string` | Aria-live |
| `SimpleGrid1` | `ariaPressed` | `string` | Aria-pressed |
| `SimpleGrid1` | `ariaSelected` | `boolean` | Aria-selected |
| `SimpleGrid1` | `children` | `node` | Children |
| `SimpleGrid1` | `className` | `string` | Class Name |
| `SimpleGrid1` | `cols` | `number` | Cols |
| `SimpleGrid1` | `dir` | `string` | Dir |
| `SimpleGrid1` | `enter` | `string` | Enter |
| `SimpleGrid1` | `enterDelay` | `number` | Enter Delay |
| `SimpleGrid1` | `gap` | `string` | Gap |
| `SimpleGrid1` | `lang` | `string` | Lang |
| `SimpleGrid1` | `maxCols` | `number` | Max Cols |
| `SimpleGrid1` | `minChildWidth` | `ui-simple-grid::StringOrNumber` | Min Child Width |
| `SimpleGrid1` | `role` | `string` | Role |
| `SimpleGrid1` | `skeleton` | `string` | Skeleton |
| `SimpleGrid1` | `tabIndex` | `number` | Tab Index |
| `DashboardGridEmbedded` | `filter1Trait` | `trait` | Filter slot 1 |
| `DashboardGridEmbedded` | `filter2Trait` | `trait` | Filter slot 2 |
| `DashboardGridEmbedded` | `filter3Trait` | `trait` | Filter slot 3 |
| `DashboardGridEmbedded` | `filter4Trait` | `trait` | Filter slot 4 |
| `DashboardGridEmbedded` | `minTileWidth` | `string` | Tile min width |
| `DashboardGridEmbedded` | `theme` | `string` | Theme |
| `DashboardGridEmbedded` | `tile10Trait` | `trait` | Tile slot 10 |
| `DashboardGridEmbedded` | `tile11Trait` | `trait` | Tile slot 11 |
| `DashboardGridEmbedded` | `tile12Trait` | `trait` | Tile slot 12 |
| `DashboardGridEmbedded` | `tile1Trait` | `trait` | Tile slot 1 |
| `DashboardGridEmbedded` | `tile2Trait` | `trait` | Tile slot 2 |
| `DashboardGridEmbedded` | `tile3Trait` | `trait` | Tile slot 3 |
| `DashboardGridEmbedded` | `tile4Trait` | `trait` | Tile slot 4 |
| `DashboardGridEmbedded` | `tile5Trait` | `trait` | Tile slot 5 |
| `DashboardGridEmbedded` | `tile6Trait` | `trait` | Tile slot 6 |
| `DashboardGridEmbedded` | `tile7Trait` | `trait` | Tile slot 7 |
| `DashboardGridEmbedded` | `tile8Trait` | `trait` | Tile slot 8 |
| `DashboardGridEmbedded` | `tile9Trait` | `trait` | Tile slot 9 |
| `DashboardGridEmbedded` | `toolbar1Trait` | `trait` | Toolbar slot 1 |
| `DashboardGridEmbedded` | `toolbar2Trait` | `trait` | Toolbar slot 2 |
| `DashboardGridEmbedded` | `toolbar3Trait` | `trait` | Toolbar slot 3 |

### `std-date-range`

compact calendar button (Looker / Tableau shape) that opens a popover containing the date-range-picker, after optional preset buttons (config.presets: label + days) that pick the last N days up to today. Owns a DateRange runtime entity; DATE_RANGE_CHANGED { from, to, days? } persists the range and the preset it came from (days, 0 for custom) so cross-trait listeners can route the range into data atoms (Browse REFETCH_FILTER, Stats / Graphs requery).

```clojure
uses DateRange from "std/behaviors/std-date-range"
```

Entity: `DateRange` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DateRangeFilter` | `OPEN_DATE_RANGE`, `DATE_RANGE_PRESET`, `DATE_RANGE_CHANGED` | `DATE_RANGE_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DateRangeFilter` | `buttonLabel` | `string` | Trigger button |
| `DateRangeFilter` | `event` | `event` | Change event |
| `DateRangeFilter` | `fromLabel` | `string` | Start-date label |
| `DateRangeFilter` | `initialDays` | `number` | Initial preset |
| `DateRangeFilter` | `presets` | `[DateRangePreset]` | Preset ranges |
| `DateRangeFilter` | `toLabel` | `string` | End-date label |

### `std-detail-layout`

detail-page chrome band (back button + navigation-stack breadcrumb trail) above a single contentTrait slot. Use as the contentTrait of a detail page's AppShell binding: the band renders `Contracts › Contract details` (phones: `← Back`) from the std-nav-stack trail this orbital composes (the route mounts the session walked, seeded from the declared page-path ancestors on a cold load — the trail is never empty), and the consumer's detail trait renders below it. Back pops the stack; crumb clicks navigate to their level; a list router's `(navigate path payload { crumb: ?row.title })` labels the detail crumb with the real record title. Bind once per detail page — `XDetailLayout = DetailShell.traits.DetailLayout` with `contentTrait: @trait.XDetail`.

```clojure
uses DetailLayout from "std/behaviors/std-detail-layout"
```

Entity: `DetailLayoutData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Trail` | `MOUNTED`, `BACK`, `CRUMB_NAV`, `RELABEL` | `TRAIL` |
| `DetailLayout` | `TRAIL_IS`, `BACK`, `CRUMB_NAV` | `BACK`, `CRUMB_NAV` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DetailLayout` | `backLabel` | `string` | Back button label |
| `DetailLayout` | `contentTrait` | `trait` | Content trait |

### `std-doc-page`

one page of a documentation site: a section sidebar with the current page marked, a breadcrumb, the page title and lede, an "on this page" contents list, the page's own content (a render slot the call site fills, live behaviors included) and previous/next links. Supports right-to-left pages. Pick for docs sites, handbooks, reference manuals and knowledge bases.

```clojure
uses DocPage from "std/behaviors/std-doc-page"
```

Entity: `DocPageView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DocPageRender` | `DOC_PAGE_SHOW`, `DOC_PAGE_PAINT` | `DOC_PAGE_PAINT` |
| `DocPageLoad` | `DOC_PAGE_OPEN`, `DOC_PAGE_FETCHED`, `DOC_NAV_FETCHED`, `DOC_PAGE_FETCH_FAILED` | `DOC_PAGE_SHOW`, `DOC_PAGE_MISSING` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DocPageRender` | `content` | `render-ui` | Content |
| `DocPageRender` | `crumbs` | `[DocCrumb]` | Breadcrumb |
| `DocPageRender` | `direction` | `string` | Direction |
| `DocPageRender` | `examples` | `[DocExample]` | Live examples |
| `DocPageRender` | `explanations` | `[DocExplanation]` | Transition explainers |
| `DocPageRender` | `lede` | `string` | Lede |
| `DocPageRender` | `navItems` | `[DocNavItem]` | Sidebar |
| `DocPageRender` | `next` | `DocLink` | Next page |
| `DocPageRender` | `prev` | `DocLink` | Previous page |
| `DocPageRender` | `sidebarLabel` | `string` | Sidebar label |
| `DocPageRender` | `title` | `string` | Title |
| `DocPageRender` | `toc` | `[DocTocEntry]` | On this page |
| `DocPageRender` | `tocLabel` | `string` | Contents label |

### `std-esign-flow`

the send-for-signature flow: list signature requests, create one (pick document + recipient), resend or cancel, track status. Composes std-file-store + std-esign-request; no document-rendering or code-preview chrome. v1.2 (W5): EnvelopeDispatcher wires sessions to the real `esign` service — SEND_ENVELOPE dispatches a DocuSign envelope (the document rides the event as an UploadDropZone-shaped file payload, since StoredFile rows are metadata-only) and stamps `envelopeId`/`sentAt`/status=sent; the browse grid's per-row "Refresh status" pulls getEnvelopeStatus and maps completed/delivered/declined onto signed/viewed/declined.

```clojure
uses EsignFlow from "std/behaviors/std-esign-flow"
```

Entity: `SignatureSession` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SignatureSessionBrowse` | `SignatureSessionLoaded`, `SignatureSessionLoadFailed`, `REFETCH_PAGE`, `RETRY` | `CREATE`, `RESEND_REQUEST`, `CHECK_ENVELOPE_STATUS`, `SEND_FOR_SIGNATURE`, `REQUEST_DELETE`, `SignatureSessionLoaded`, `SignatureSessionLoadFailed` |
| `SignatureSessionCreate` | `ModalRecordLoadFailed`, `SEED`, `CREATE`, `CLOSE`, `SAVE`, `SAVED`, `SAVE_REJECTED` | `SAVE`, `CLOSE`, `ModalRecordLoadFailed`, `ModalRecordLoaded` |
| `SignatureSessionDelete` | `ConfirmActionLoadFailed`, `DELETE`, `CONFIRM_DELETE`, `CANCEL`, `CLOSE` | `CONFIRM_DELETE`, `CANCEL`, `ConfirmActionLoadFailed`, `ConfirmActionLoaded` |
| `SignatureSessionPersistor` | `DO_CREATE`, `DO_RESEND`, `DO_DELETE`, `SESSION_WRITE_FAILED` | `SESSION_CREATED`, `SESSION_RESENT`, `SESSION_DELETED`, `SESSION_WRITE_FAILED` |
| `EnvelopeSendDialog` | `REQUEST_SEND`, `SEND_ENVELOPE`, `CLOSE` | `SEND_ENVELOPE` |
| `EnvelopeDispatcher` | `SEND_ENVELOPE`, `CHECK_ENVELOPE_STATUS`, `ENVELOPE_STAMPED`, `ENVELOPE_STAMP_FAILED`, `ENVELOPE_SENT`, `ENVELOPE_SEND_FAILED`, `ENVELOPE_STATUS_LOADED`, `ENVELOPE_STATUS_FAILED` | `ESIGN_SEND_ENVELOPE`, `ESIGN_GET_ENVELOPE_STATUS`, `ENVELOPE_STAMPED`, `ENVELOPE_STAMP_FAILED` |
| `EsignGateway` | `ESIGN_SEND_ENVELOPE`, `ESIGN_SEND_ENVELOPE_REPLIED`, `ESIGN_SEND_ENVELOPE_UNREACHED`, `ESIGN_GET_ENVELOPE_STATUS`, `ESIGN_GET_ENVELOPE_STATUS_REPLIED`, `ESIGN_GET_ENVELOPE_STATUS_UNREACHED`, `ESIGN_DOWNLOAD_DOCUMENT`, `ESIGN_DOWNLOAD_DOCUMENT_REPLIED`, `ESIGN_DOWNLOAD_DOCUMENT_UNREACHED` | `ESIGN_HTTP_SEND`, `ESIGN_ENVELOPE_SENT`, `ESIGN_ENVELOPE_STATUS`, `ESIGN_DOCUMENT_DOWNLOADED`, `ESIGN_SEND_ENVELOPE_FAILED`, `ESIGN_GET_ENVELOPE_STATUS_FAILED`, `ESIGN_DOWNLOAD_DOCUMENT_FAILED` |
| `EsignGatewayHttp` | `HC_CLOSED`, `ESGW_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `ESGW_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `ESGW_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `EsignGatewayTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SignatureSessionBrowse` | `itemActions` | `[ItemAction]` | Row actions |
| `SignatureSessionBrowse` | `pageSize` | `number` | How many signature requests to fetch per page? |
| `SignatureSessionBrowse` | `viewerRole` | `string` | Viewer's role |
| `SignatureSessionCreate` | `awaitSave` | `boolean` | Keep the form open until the save is confirmed? |
| `SignatureSessionCreate` | `conditionalFields` | `Map<string,SExpr>` | Which fields show only under a condition? |
| `SignatureSessionCreate` | `detailPattern` | `pattern` | Layout pattern |
| `SignatureSessionCreate` | `detailSlot` | `slot` | Render slot |
| `SignatureSessionCreate` | `fieldOverrides` | `[std-modal::ModalFieldOverride]` | Any per-field display copy overrides? |
| `SignatureSessionCreate` | `fields` | `[string]` | Which fields appear in the form? |
| `SignatureSessionCreate` | `icon` | `string` | Which icon appears in the modal header? |
| `SignatureSessionCreate` | `maxRows` | `number` | Most rows per load |
| `SignatureSessionCreate` | `mode` | `string` | Is this for creating or editing? |
| `SignatureSessionCreate` | `savedMessage` | `string` | What should the confirmation say? |
| `SignatureSessionCreate` | `title` | `string` | What should the modal heading say? |
| `SignatureSessionDelete` | `alertMessage` | `string` | Alert message |
| `SignatureSessionDelete` | `confirmLabel` | `string` | Confirm button |
| `SignatureSessionDelete` | `icon` | `string` | Icon |
| `SignatureSessionDelete` | `maxRows` | `number` | Most rows per load |
| `SignatureSessionDelete` | `title` | `string` | Modal title |
| `EsignGateway` | `basePath` | `string` | Account path |
| `EsignGateway` | `origin` | `url` | DocuSign API origin |
| `EsignGatewayHttp` | `alpn` | `[string]` | ALPN |
| `EsignGatewayHttp` | `bodyMethods` | `[string]` | Body methods |
| `EsignGatewayHttp` | `chunkSizePattern` | `string` | Chunk size |
| `EsignGatewayHttp` | `credential` | `secret` | Credential |
| `EsignGatewayHttp` | `credentialEncode` | `string` | Credential encode |
| `EsignGatewayHttp` | `credentialHeader` | `string` | Credential header |
| `EsignGatewayHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `EsignGatewayHttp` | `credentialIn` | `string` | Credential placement |
| `EsignGatewayHttp` | `credentialName` | `string` | Credential name |
| `EsignGatewayHttp` | `credentialOptional` | `boolean` | Credential optional |
| `EsignGatewayHttp` | `credentialPrefix` | `string` | Credential prefix |
| `EsignGatewayHttp` | `credentialScope` | `string` | Credential scope |
| `EsignGatewayHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `EsignGatewayHttp` | `framingHeaders` | `[string]` | Framing headers |
| `EsignGatewayHttp` | `hexDigits` | `string` | Hex digits |
| `EsignGatewayHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `EsignGatewayHttp` | `keepAlive` | `boolean` | Keep the connection |
| `EsignGatewayHttp` | `lengthPattern` | `string` | Content length |
| `EsignGatewayHttp` | `maxBody` | `number` | Largest body |
| `EsignGatewayHttp` | `maxHead` | `number` | Largest head |
| `EsignGatewayHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `EsignGatewayHttp` | `pool` | `string` | Connection pool |
| `EsignGatewayHttp` | `poolUses` | `number` | Calls per pooled socket |
| `EsignGatewayHttp` | `port` | `number` | Port |
| `EsignGatewayHttp` | `recvBytes` | `number` | Read size |
| `EsignGatewayHttp` | `serverName` | `string` | Server name |
| `EsignGatewayHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `EsignGatewayHttp` | `statusLinePattern` | `string` | Status line |
| `EsignGatewayHttp` | `streams` | `[string]` | Streams |
| `EsignGatewayHttp` | `targetPattern` | `string` | Target |
| `EsignGatewayHttp` | `tls` | `boolean` | TLS |
| `EsignGatewayHttp` | `tokenPattern` | `string` | Token |
| `EsignGatewayHttp` | `valuePattern` | `string` | Header value |
| `EsignGatewayTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `EsignGatewayTimeout` | `timeoutMs` | `number` | Deadline (ms) |

### `std-esign-request`

specialized e-signature request tracker: send a document out for signing and track its status (draft/sent/viewed/signed/declined/expired). Just the request list + send/revoke; signature capture is std-signature-capture's job.

```clojure
uses EsignRequest from "std/behaviors/std-esign-request"
```

Entity: `ESignRequest` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TitleHeading` | none | none |
| `ErrorAlert` | none | none |
| `ESignRequestSigning` | `ESignRequestLoaded`, `ESignRequestLoadFailed`, `REFETCH_PAGE`, `SEND_REQUEST`, `REVOKE_REQUEST` | `SEND_REQUEST`, `REVOKE_REQUEST`, `ESignRequestLoaded`, `ESignRequestLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TitleHeading` | `align` | `string` | Align |
| `TitleHeading` | `ariaBusy` | `boolean` | Aria-busy |
| `TitleHeading` | `ariaCurrent` | `string` | Aria-current |
| `TitleHeading` | `ariaDescribedby` | `string` | Aria-describedby |
| `TitleHeading` | `ariaExpanded` | `boolean` | Aria-expanded |
| `TitleHeading` | `ariaHidden` | `boolean` | Aria-hidden |
| `TitleHeading` | `ariaLabel` | `string` | Aria-label |
| `TitleHeading` | `ariaLabelledby` | `string` | Aria-labelledby |
| `TitleHeading` | `ariaLive` | `string` | Aria-live |
| `TitleHeading` | `ariaPressed` | `string` | Aria-pressed |
| `TitleHeading` | `ariaSelected` | `boolean` | Aria-selected |
| `TitleHeading` | `asProp` | `string` | As |
| `TitleHeading` | `children` | `node` | Children |
| `TitleHeading` | `className` | `string` | Class Name |
| `TitleHeading` | `color` | `string` | Color |
| `TitleHeading` | `content` | `node` | Content |
| `TitleHeading` | `dir` | `string` | Dir |
| `TitleHeading` | `enter` | `string` | Enter |
| `TitleHeading` | `enterDelay` | `number` | Enter Delay |
| `TitleHeading` | `format` | `string` | Format |
| `TitleHeading` | `lang` | `string` | Lang |
| `TitleHeading` | `level` | `number` | Level |
| `TitleHeading` | `overflow` | `string` | Overflow |
| `TitleHeading` | `role` | `string` | Role |
| `TitleHeading` | `size` | `string` | Size |
| `TitleHeading` | `skeleton` | `string` | Skeleton |
| `TitleHeading` | `style` | `Map<string,string>` | Style |
| `TitleHeading` | `tabIndex` | `number` | Tab Index |
| `TitleHeading` | `truncate` | `boolean` | Truncate |
| `TitleHeading` | `variant` | `string` | Variant |
| `TitleHeading` | `weight` | `string` | Weight |
| `ErrorAlert` | `actions` | `node` | Actions |
| `ErrorAlert` | `ariaBusy` | `boolean` | Aria-busy |
| `ErrorAlert` | `ariaCurrent` | `string` | Aria-current |
| `ErrorAlert` | `ariaDescribedby` | `string` | Aria-describedby |
| `ErrorAlert` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ErrorAlert` | `ariaHidden` | `boolean` | Aria-hidden |
| `ErrorAlert` | `ariaLabel` | `string` | Aria-label |
| `ErrorAlert` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ErrorAlert` | `ariaLive` | `string` | Aria-live |
| `ErrorAlert` | `ariaPressed` | `string` | Aria-pressed |
| `ErrorAlert` | `ariaSelected` | `boolean` | Aria-selected |
| `ErrorAlert` | `children` | `node` | Children |
| `ErrorAlert` | `className` | `string` | Class Name |
| `ErrorAlert` | `dir` | `string` | Dir |
| `ErrorAlert` | `dismissEvent` | `event` | Dismiss Event |
| `ErrorAlert` | `dismissible` | `boolean` | Dismissible |
| `ErrorAlert` | `enter` | `string` | Enter |
| `ErrorAlert` | `enterDelay` | `number` | Enter Delay |
| `ErrorAlert` | `icon` | `icon` | Icon |
| `ErrorAlert` | `lang` | `string` | Lang |
| `ErrorAlert` | `message` | `string` | Message |
| `ErrorAlert` | `onClose` | `event` | On Close |
| `ErrorAlert` | `onDismiss` | `event` | On Dismiss |
| `ErrorAlert` | `role` | `string` | Role |
| `ErrorAlert` | `skeleton` | `string` | Skeleton |
| `ErrorAlert` | `tabIndex` | `number` | Tab Index |
| `ErrorAlert` | `title` | `string` | Title |
| `ErrorAlert` | `variant` | `string` | Variant |
| `ESignRequestSigning` | `pageSize` | `number` | How many signature request rows to fetch per page? |
| `ESignRequestSigning` | `tableLook` | `string` | Table look |
| `ESignRequestSigning` | `title` | `string` | Section title |
| `ESignRequestSigning` | `viewerRole` | `string` | Viewer's role |

### `std-event-log`

generic chronological event feed (Stripe activity log / GitHub PR timeline / Linear event feed style). Renders a vertical `timeline` with type-coded dots, a single horizontal chip-bar of kind filters (All + per-kind), reverse-chronological sort, and an inline form for logging events that weren't auto-captured. `config.kindOptions` maps each kind → status/icon/label so consuming molecules/organisms get type-coded visuals without re-implementing topology. Topology = loading / viewing / backfilling / error.

```clojure
uses EventLog from "std/behaviors/std-event-log"
```

Entity: `EventLogView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `EventLogTimeline` | `EventLogLoaded`, `EventLogLoadFailed`, `EventLogSaved`, `EventLogSaveFailed`, `APPLY_FILTER`, `REFETCH_QUERY`, `EventLogRelatedLoaded`, `REFETCH_FILTER`, `REFETCH_PAGE`, `OPEN_BACKFILL`, `SAVE_BACKFILL`, `CANCEL_BACKFILL` | `EventLogRelatedLoaded`, `APPLY_FILTER`, `OPEN_BACKFILL`, `SAVE_BACKFILL`, `CANCEL_BACKFILL`, `EventLogLoaded`, `EventLogLoadFailed`, `EventLogSaved`, `EventLogSaveFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `EventLogTimeline` | `allLabel` | `string` | All label |
| `EventLogTimeline` | `bodySearch` | `boolean` | Show the log's own search box? |
| `EventLogTimeline` | `cardLook` | `string` | Card look |
| `EventLogTimeline` | `dateField` | `field` | Date field |
| `EventLogTimeline` | `descriptionField` | `field` | Description field |
| `EventLogTimeline` | `filterBarLook` | `string` | Filter bar look |
| `EventLogTimeline` | `filters` | `[FilterSpec]` | Which filters should appear above the feed? |
| `EventLogTimeline` | `formFields` | `[field]` | Backfill fields |
| `EventLogTimeline` | `kindField` | `field` | Which column holds each entry's kind? |
| `EventLogTimeline` | `kindLabels` | `[string]` | Kind labels |
| `EventLogTimeline` | `kindOptions` | `[KindOption]` | Event kinds |
| `EventLogTimeline` | `pageSize` | `number` | How many entries per page? |
| `EventLogTimeline` | `relatedEntity` | `entity` | Related entity |
| `EventLogTimeline` | `relatedMaxRows` | `number` | Related rows matched per search |
| `EventLogTimeline` | `relatedSearchField` | `field` | Related search field |
| `EventLogTimeline` | `searchField` | `field` | Which column does the search box match against? |
| `EventLogTimeline` | `searchPlaceholder` | `string` | Search box placeholder text |
| `EventLogTimeline` | `searchRelation` | `field` | Search through relation |
| `EventLogTimeline` | `statusField` | `field` | Status field |
| `EventLogTimeline` | `timelineLook` | `string` | Timeline look |
| `EventLogTimeline` | `title` | `string` | Section title |
| `EventLogTimeline` | `titleField` | `field` | Title field |

### `std-export`

a dropdown format menu (CSV/XLSX/PDF defaults; caller can override via config.formats). Picking an entry fires the internal EXPORT_PICKED (each formats[].event); the menu trait answers by emitting EXPORT_REQUESTED { itemId, label } on the bus — itemId is the picked format id; host or sibling orbital generates the file. A format entry may carry `url`: the menu then downloads that file directly on pick (gesture-driven; EXPORT_REQUESTED still emits) — used for pre-baked artifacts like sprite sheets. tileId is a static per-instance config value, not echoed in the click payload.

```clojure
uses Export from "std/behaviors/std-export"
```

Entity: `ExportPanel` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Menu1` | none | none |
| `ExportMenu` | `EXPORT_PICKED` | `EXPORT_REQUESTED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Menu1` | `ariaBusy` | `boolean` | Aria-busy |
| `Menu1` | `ariaCurrent` | `string` | Aria-current |
| `Menu1` | `ariaDescribedby` | `string` | Aria-describedby |
| `Menu1` | `ariaExpanded` | `boolean` | Aria-expanded |
| `Menu1` | `ariaHidden` | `boolean` | Aria-hidden |
| `Menu1` | `ariaLabel` | `string` | Aria-label |
| `Menu1` | `ariaLabelledby` | `string` | Aria-labelledby |
| `Menu1` | `ariaLive` | `string` | Aria-live |
| `Menu1` | `ariaPressed` | `string` | Aria-pressed |
| `Menu1` | `ariaSelected` | `boolean` | Aria-selected |
| `Menu1` | `className` | `string` | Class Name |
| `Menu1` | `dir` | `string` | Dir |
| `Menu1` | `enter` | `string` | Enter |
| `Menu1` | `enterDelay` | `number` | Enter Delay |
| `Menu1` | `footer` | `node` | Footer |
| `Menu1` | `header` | `node` | Header |
| `Menu1` | `items` | `[ui-menu::MenuItemsItem]` | Items |
| `Menu1` | `lang` | `string` | Lang |
| `Menu1` | `position` | `string` | Position |
| `Menu1` | `role` | `string` | Role |
| `Menu1` | `skeleton` | `string` | Skeleton |
| `Menu1` | `tabIndex` | `number` | Tab Index |
| `Menu1` | `trigger` | `node` | Trigger |
| `Menu1` | `viewerRole` | `string` | Viewer's role |
| `ExportMenu` | `buttonLabel` | `string` | Button label |
| `ExportMenu` | `formats` | `[FormatOption]` | Available formats |

### `std-file-store`

the generic file/page tree primitive. A file-tree + config-driven data table over a hierarchical collection; opens a row in `viewing_single` with config-driven detail actions. Rebindable: pass `fields`/`itemActions`/`detailActions`/`tree` to retarget it at any hierarchical entity (files, wiki pages, note trees). Folds in the former std-page-tree via `reorderable` + a page field/action set.

```clojure
uses FileStore from "std/behaviors/std-file-store"
```

Entity: `StoredFile` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StoredFileStore` | `StoredFileLoaded`, `StoredFileLoadFailed`, `OPEN_FILE`, `REFETCH_PAGE`, `REORDER`, `ARCHIVE_FILE`, `CLOSE_VIEW`, `DOWNLOAD_FILE` | `OPEN_FILE`, `CLOSE_VIEW`, `DOWNLOAD_FILE`, `ARCHIVE_FILE`, `REORDER`, `StoredFileLoaded`, `StoredFileLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StoredFileStore` | `detailActions` | `[ItemAction]` | Detail actions |
| `StoredFileStore` | `fields` | `[FileStoreFieldSpec]` | Columns to show |
| `StoredFileStore` | `headerIcon` | `string` | Header icon |
| `StoredFileStore` | `itemActions` | `[ItemAction]` | Row actions |
| `StoredFileStore` | `itemClickEvent` | `event` | Which event does clicking a row fire? |
| `StoredFileStore` | `pageSize` | `number` | How many files to fetch per page? |
| `StoredFileStore` | `reorderable` | `boolean` | Reorderable rows |
| `StoredFileStore` | `tableLook` | `string` | Table look |
| `StoredFileStore` | `title` | `string` | Section title |
| `StoredFileStore` | `tree` | `[TreeNode]` | Folder tree |
| `StoredFileStore` | `viewerRole` | `string` | Viewer's role |

### `std-filter`

single primitive: filter-group. Owns a FilterTarget runtime entity; every FILTER transition persists field/value so cross-trait listeners can route the latest selection into data atoms.

```clojure
uses Filter from "std/behaviors/std-filter"
```

Entity: `FilterTarget` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FilterTargetFilter` | `FilterTargetLoadFailed`, `FILTER`, `CLEAR_FILTERS` | `FilterTargetLoadFailed`, `FILTER` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FilterTargetFilter` | `event` | `event` | Filter event |
| `FilterTargetFilter` | `filterBarLook` | `string` | Filter bar look |
| `FilterTargetFilter` | `filteredEntity` | `entity` | Filtered entity |
| `FilterTargetFilter` | `filters` | `[FilterBarSpec]` | Filter controls |
| `FilterTargetFilter` | `maxRows` | `number` | Most rows per load |

### `std-form-advanced`

full-typed form-section primitive. Hosts the `editing` state with a configurable `fields` array (each entry mirrors @almadar/ui's `form-section` field schema: `{ name, label, type?, values?, relation?, required? }`). Agents drive shape by overriding `config.fields` per-call-site.

```clojure
uses FormAdvanced from "std/behaviors/std-form-advanced"
```

Entity: `FormEntry` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FormEntryFormAdvanced` | `CANCEL`, `SUBMIT`, `FormEntryLoaded`, `FormEntryLoadFailed`, `RESET`, `FormEntrySaved`, `FormEntrySaveFailed` | `FormEntryLoaded`, `FormEntryLoadFailed`, `FormEntrySaved`, `FormEntrySaveFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FormEntryFormAdvanced` | `cancelLabel` | `string` | Cancel button |
| `FormEntryFormAdvanced` | `fields` | `[FieldSpec]` | Form fields |
| `FormEntryFormAdvanced` | `icon` | `string` | Header icon |
| `FormEntryFormAdvanced` | `maxRows` | `number` | Most rows per load |
| `FormEntryFormAdvanced` | `newEntryLabel` | `string` | New entry button |
| `FormEntryFormAdvanced` | `showCancel` | `boolean` | Show cancel |
| `FormEntryFormAdvanced` | `submitLabel` | `string` | Submit button |
| `FormEntryFormAdvanced` | `successMessage` | `string` | Confirmation message |
| `FormEntryFormAdvanced` | `successTitle` | `string` | Confirmation title |
| `FormEntryFormAdvanced` | `title` | `string` | Form title |

### `std-gallery`

image gallery primitive. Browses GalleryItems in a media-gallery grid; opens a lightbox modal for full-size viewing.

```clojure
uses Gallery from "std/behaviors/std-gallery"
```

Entity: `GalleryItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoadingSpinner` | none | none |
| `LoadingCaption` | none | none |
| `GalleryIcon` | none | none |
| `TitleDivider` | none | none |
| `ErrorAlert` | none | none |
| `ReloadSpinner` | none | none |
| `ReloadCaption` | none | none |
| `RetrySpinner` | none | none |
| `GalleryItemGallery` | `GalleryItemLoaded`, `GalleryItemLoadFailed`, `REFETCH_QUERY`, `GalleryItemRelatedLoaded`, `REFETCH_FILTER`, `REFETCH_PAGE`, `GalleryItemPageLoaded`, `VIEW`, `CLOSE` | `GalleryItemRelatedLoaded`, `VIEW`, `GalleryItemLoaded`, `GalleryItemPageLoaded`, `GalleryItemLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoadingSpinner` | `ariaBusy` | `boolean` | Aria-busy |
| `LoadingSpinner` | `ariaCurrent` | `string` | Aria-current |
| `LoadingSpinner` | `ariaDescribedby` | `string` | Aria-describedby |
| `LoadingSpinner` | `ariaExpanded` | `boolean` | Aria-expanded |
| `LoadingSpinner` | `ariaHidden` | `boolean` | Aria-hidden |
| `LoadingSpinner` | `ariaLabel` | `string` | Aria-label |
| `LoadingSpinner` | `ariaLabelledby` | `string` | Aria-labelledby |
| `LoadingSpinner` | `ariaLive` | `string` | Aria-live |
| `LoadingSpinner` | `ariaPressed` | `string` | Aria-pressed |
| `LoadingSpinner` | `ariaSelected` | `boolean` | Aria-selected |
| `LoadingSpinner` | `className` | `string` | Class Name |
| `LoadingSpinner` | `dir` | `string` | Dir |
| `LoadingSpinner` | `enter` | `string` | Enter |
| `LoadingSpinner` | `enterDelay` | `number` | Enter Delay |
| `LoadingSpinner` | `lang` | `string` | Lang |
| `LoadingSpinner` | `overlay` | `boolean` | Overlay |
| `LoadingSpinner` | `role` | `string` | Role |
| `LoadingSpinner` | `size` | `string` | Size |
| `LoadingSpinner` | `skeleton` | `string` | Skeleton |
| `LoadingSpinner` | `tabIndex` | `number` | Tab Index |
| `LoadingCaption` | `align` | `string` | Align |
| `LoadingCaption` | `ariaBusy` | `boolean` | Aria-busy |
| `LoadingCaption` | `ariaCurrent` | `string` | Aria-current |
| `LoadingCaption` | `ariaDescribedby` | `string` | Aria-describedby |
| `LoadingCaption` | `ariaExpanded` | `boolean` | Aria-expanded |
| `LoadingCaption` | `ariaHidden` | `boolean` | Aria-hidden |
| `LoadingCaption` | `ariaLabel` | `string` | Aria-label |
| `LoadingCaption` | `ariaLabelledby` | `string` | Aria-labelledby |
| `LoadingCaption` | `ariaLive` | `string` | Aria-live |
| `LoadingCaption` | `ariaPressed` | `string` | Aria-pressed |
| `LoadingCaption` | `ariaSelected` | `boolean` | Aria-selected |
| `LoadingCaption` | `asProp` | `string` | As |
| `LoadingCaption` | `children` | `node` | Children |
| `LoadingCaption` | `className` | `string` | Class Name |
| `LoadingCaption` | `color` | `string` | Color |
| `LoadingCaption` | `content` | `node` | Content |
| `LoadingCaption` | `dir` | `string` | Dir |
| `LoadingCaption` | `enter` | `string` | Enter |
| `LoadingCaption` | `enterDelay` | `number` | Enter Delay |
| `LoadingCaption` | `format` | `string` | Format |
| `LoadingCaption` | `lang` | `string` | Lang |
| `LoadingCaption` | `level` | `number` | Level |
| `LoadingCaption` | `overflow` | `string` | Overflow |
| `LoadingCaption` | `role` | `string` | Role |
| `LoadingCaption` | `size` | `string` | Size |
| `LoadingCaption` | `skeleton` | `string` | Skeleton |
| `LoadingCaption` | `style` | `Map<string,string>` | Style |
| `LoadingCaption` | `tabIndex` | `number` | Tab Index |
| `LoadingCaption` | `truncate` | `boolean` | Truncate |
| `LoadingCaption` | `variant` | `string` | Variant |
| `LoadingCaption` | `weight` | `string` | Weight |
| `GalleryIcon` | `animation` | `string` | Animation |
| `GalleryIcon` | `ariaBusy` | `boolean` | Aria-busy |
| `GalleryIcon` | `ariaCurrent` | `string` | Aria-current |
| `GalleryIcon` | `ariaDescribedby` | `string` | Aria-describedby |
| `GalleryIcon` | `ariaExpanded` | `boolean` | Aria-expanded |
| `GalleryIcon` | `ariaHidden` | `boolean` | Aria-hidden |
| `GalleryIcon` | `ariaLabel` | `string` | Aria-label |
| `GalleryIcon` | `ariaLabelledby` | `string` | Aria-labelledby |
| `GalleryIcon` | `ariaLive` | `string` | Aria-live |
| `GalleryIcon` | `ariaPressed` | `string` | Aria-pressed |
| `GalleryIcon` | `ariaSelected` | `boolean` | Aria-selected |
| `GalleryIcon` | `className` | `string` | Class Name |
| `GalleryIcon` | `color` | `string` | Color |
| `GalleryIcon` | `dir` | `string` | Dir |
| `GalleryIcon` | `enter` | `string` | Enter |
| `GalleryIcon` | `enterDelay` | `number` | Enter Delay |
| `GalleryIcon` | `icon` | `icon` | Icon |
| `GalleryIcon` | `lang` | `string` | Lang |
| `GalleryIcon` | `name` | `string` | Name |
| `GalleryIcon` | `role` | `string` | Role |
| `GalleryIcon` | `size` | `string` | Size |
| `GalleryIcon` | `skeleton` | `string` | Skeleton |
| `GalleryIcon` | `strokeWidth` | `number` | Stroke Width |
| `GalleryIcon` | `style` | `Map<string,string>` | Style |
| `GalleryIcon` | `tabIndex` | `number` | Tab Index |
| `TitleDivider` | `ariaBusy` | `boolean` | Aria-busy |
| `TitleDivider` | `ariaCurrent` | `string` | Aria-current |
| `TitleDivider` | `ariaDescribedby` | `string` | Aria-describedby |
| `TitleDivider` | `ariaExpanded` | `boolean` | Aria-expanded |
| `TitleDivider` | `ariaHidden` | `boolean` | Aria-hidden |
| `TitleDivider` | `ariaLabel` | `string` | Aria-label |
| `TitleDivider` | `ariaLabelledby` | `string` | Aria-labelledby |
| `TitleDivider` | `ariaLive` | `string` | Aria-live |
| `TitleDivider` | `ariaPressed` | `string` | Aria-pressed |
| `TitleDivider` | `ariaSelected` | `boolean` | Aria-selected |
| `TitleDivider` | `className` | `string` | Class Name |
| `TitleDivider` | `dir` | `string` | Dir |
| `TitleDivider` | `enter` | `string` | Enter |
| `TitleDivider` | `enterDelay` | `number` | Enter Delay |
| `TitleDivider` | `label` | `string` | Label |
| `TitleDivider` | `lang` | `string` | Lang |
| `TitleDivider` | `orientation` | `string` | Orientation |
| `TitleDivider` | `role` | `string` | Role |
| `TitleDivider` | `skeleton` | `string` | Skeleton |
| `TitleDivider` | `tabIndex` | `number` | Tab Index |
| `TitleDivider` | `variant` | `string` | Variant |
| `ErrorAlert` | `actions` | `node` | Actions |
| `ErrorAlert` | `ariaBusy` | `boolean` | Aria-busy |
| `ErrorAlert` | `ariaCurrent` | `string` | Aria-current |
| `ErrorAlert` | `ariaDescribedby` | `string` | Aria-describedby |
| `ErrorAlert` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ErrorAlert` | `ariaHidden` | `boolean` | Aria-hidden |
| `ErrorAlert` | `ariaLabel` | `string` | Aria-label |
| `ErrorAlert` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ErrorAlert` | `ariaLive` | `string` | Aria-live |
| `ErrorAlert` | `ariaPressed` | `string` | Aria-pressed |
| `ErrorAlert` | `ariaSelected` | `boolean` | Aria-selected |
| `ErrorAlert` | `children` | `node` | Children |
| `ErrorAlert` | `className` | `string` | Class Name |
| `ErrorAlert` | `dir` | `string` | Dir |
| `ErrorAlert` | `dismissEvent` | `event` | Dismiss Event |
| `ErrorAlert` | `dismissible` | `boolean` | Dismissible |
| `ErrorAlert` | `enter` | `string` | Enter |
| `ErrorAlert` | `enterDelay` | `number` | Enter Delay |
| `ErrorAlert` | `icon` | `icon` | Icon |
| `ErrorAlert` | `lang` | `string` | Lang |
| `ErrorAlert` | `message` | `string` | Message |
| `ErrorAlert` | `onClose` | `event` | On Close |
| `ErrorAlert` | `onDismiss` | `event` | On Dismiss |
| `ErrorAlert` | `role` | `string` | Role |
| `ErrorAlert` | `skeleton` | `string` | Skeleton |
| `ErrorAlert` | `tabIndex` | `number` | Tab Index |
| `ErrorAlert` | `title` | `string` | Title |
| `ErrorAlert` | `variant` | `string` | Variant |
| `ReloadSpinner` | `ariaBusy` | `boolean` | Aria-busy |
| `ReloadSpinner` | `ariaCurrent` | `string` | Aria-current |
| `ReloadSpinner` | `ariaDescribedby` | `string` | Aria-describedby |
| `ReloadSpinner` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ReloadSpinner` | `ariaHidden` | `boolean` | Aria-hidden |
| `ReloadSpinner` | `ariaLabel` | `string` | Aria-label |
| `ReloadSpinner` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ReloadSpinner` | `ariaLive` | `string` | Aria-live |
| `ReloadSpinner` | `ariaPressed` | `string` | Aria-pressed |
| `ReloadSpinner` | `ariaSelected` | `boolean` | Aria-selected |
| `ReloadSpinner` | `className` | `string` | Class Name |
| `ReloadSpinner` | `dir` | `string` | Dir |
| `ReloadSpinner` | `enter` | `string` | Enter |
| `ReloadSpinner` | `enterDelay` | `number` | Enter Delay |
| `ReloadSpinner` | `lang` | `string` | Lang |
| `ReloadSpinner` | `overlay` | `boolean` | Overlay |
| `ReloadSpinner` | `role` | `string` | Role |
| `ReloadSpinner` | `size` | `string` | Size |
| `ReloadSpinner` | `skeleton` | `string` | Skeleton |
| `ReloadSpinner` | `tabIndex` | `number` | Tab Index |
| `ReloadCaption` | `align` | `string` | Align |
| `ReloadCaption` | `ariaBusy` | `boolean` | Aria-busy |
| `ReloadCaption` | `ariaCurrent` | `string` | Aria-current |
| `ReloadCaption` | `ariaDescribedby` | `string` | Aria-describedby |
| `ReloadCaption` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ReloadCaption` | `ariaHidden` | `boolean` | Aria-hidden |
| `ReloadCaption` | `ariaLabel` | `string` | Aria-label |
| `ReloadCaption` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ReloadCaption` | `ariaLive` | `string` | Aria-live |
| `ReloadCaption` | `ariaPressed` | `string` | Aria-pressed |
| `ReloadCaption` | `ariaSelected` | `boolean` | Aria-selected |
| `ReloadCaption` | `asProp` | `string` | As |
| `ReloadCaption` | `children` | `node` | Children |
| `ReloadCaption` | `className` | `string` | Class Name |
| `ReloadCaption` | `color` | `string` | Color |
| `ReloadCaption` | `content` | `node` | Content |
| `ReloadCaption` | `dir` | `string` | Dir |
| `ReloadCaption` | `enter` | `string` | Enter |
| `ReloadCaption` | `enterDelay` | `number` | Enter Delay |
| `ReloadCaption` | `format` | `string` | Format |
| `ReloadCaption` | `lang` | `string` | Lang |
| `ReloadCaption` | `level` | `number` | Level |
| `ReloadCaption` | `overflow` | `string` | Overflow |
| `ReloadCaption` | `role` | `string` | Role |
| `ReloadCaption` | `size` | `string` | Size |
| `ReloadCaption` | `skeleton` | `string` | Skeleton |
| `ReloadCaption` | `style` | `Map<string,string>` | Style |
| `ReloadCaption` | `tabIndex` | `number` | Tab Index |
| `ReloadCaption` | `truncate` | `boolean` | Truncate |
| `ReloadCaption` | `variant` | `string` | Variant |
| `ReloadCaption` | `weight` | `string` | Weight |
| `RetrySpinner` | `ariaBusy` | `boolean` | Aria-busy |
| `RetrySpinner` | `ariaCurrent` | `string` | Aria-current |
| `RetrySpinner` | `ariaDescribedby` | `string` | Aria-describedby |
| `RetrySpinner` | `ariaExpanded` | `boolean` | Aria-expanded |
| `RetrySpinner` | `ariaHidden` | `boolean` | Aria-hidden |
| `RetrySpinner` | `ariaLabel` | `string` | Aria-label |
| `RetrySpinner` | `ariaLabelledby` | `string` | Aria-labelledby |
| `RetrySpinner` | `ariaLive` | `string` | Aria-live |
| `RetrySpinner` | `ariaPressed` | `string` | Aria-pressed |
| `RetrySpinner` | `ariaSelected` | `boolean` | Aria-selected |
| `RetrySpinner` | `className` | `string` | Class Name |
| `RetrySpinner` | `dir` | `string` | Dir |
| `RetrySpinner` | `enter` | `string` | Enter |
| `RetrySpinner` | `enterDelay` | `number` | Enter Delay |
| `RetrySpinner` | `lang` | `string` | Lang |
| `RetrySpinner` | `overlay` | `boolean` | Overlay |
| `RetrySpinner` | `role` | `string` | Role |
| `RetrySpinner` | `size` | `string` | Size |
| `RetrySpinner` | `skeleton` | `string` | Skeleton |
| `RetrySpinner` | `tabIndex` | `number` | Tab Index |
| `GalleryItemGallery` | `bodySearch` | `boolean` | Show the gallery's own search box? |
| `GalleryItemGallery` | `filterBarLook` | `string` | Filter bar look |
| `GalleryItemGallery` | `filters` | `[FilterSpec]` | Which filters should appear above the gallery? |
| `GalleryItemGallery` | `imageField` | `field` | Image field |
| `GalleryItemGallery` | `maxRows` | `number` | Gallery image cap |
| `GalleryItemGallery` | `nameField` | `field` | Name field |
| `GalleryItemGallery` | `pageSize` | `number` | How many images to fetch per page? |
| `GalleryItemGallery` | `relatedEntity` | `entity` | Related entity |
| `GalleryItemGallery` | `relatedMaxRows` | `number` | Related rows matched per search |
| `GalleryItemGallery` | `relatedSearchField` | `field` | Related search field |
| `GalleryItemGallery` | `searchField` | `field` | Which column does the search box match against? |
| `GalleryItemGallery` | `searchPlaceholder` | `string` | Search box placeholder text |
| `GalleryItemGallery` | `searchRelation` | `field` | Search through relation |
| `GalleryItemGallery` | `title` | `string` | Section title |

### `std-gantt-schedule`

GENERIC view-only Gantt/timeline atom: fetches a task collection on INIT and renders it as bars on a day-scale axis via the gantt pattern, with group headers, dependency arrows, and a today marker. Fully rebindable: a host overrides the linked entity and points the field-mapping configs (labelField/startField/endField/durationField/statusField/groupField) at its own columns; clicking a bar emits the config-named onBarClick event with the row id. No drag-edit, no zoom — schedule viewing only.

```clojure
uses GanttSchedule from "std/behaviors/std-gantt-schedule"
```

Entity: `GanttItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TaskGanttSchedule` | `TaskLoaded`, `TaskLoadFailed`, `RETRY`, `SET_ZOOM`, `SET_STATUS_FILTER` | `TaskLoaded`, `TaskLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TaskGanttSchedule` | `dayWidth` | `number` | Day width |
| `TaskGanttSchedule` | `durationField` | `field` | Duration field |
| `TaskGanttSchedule` | `endField` | `string` | End field |
| `TaskGanttSchedule` | `filterable` | `boolean` | Filter the chart by status? |
| `TaskGanttSchedule` | `groupField` | `field` | Group field |
| `TaskGanttSchedule` | `include` | `[string]` | Which relation fields to hydrate? |
| `TaskGanttSchedule` | `labelField` | `field` | Label field |
| `TaskGanttSchedule` | `links` | `[GanttLinkSpec]` | Dependency links |
| `TaskGanttSchedule` | `maxRows` | `number` | Most rows per load |
| `TaskGanttSchedule` | `onBarClick` | `event` | On bar click |
| `TaskGanttSchedule` | `parentField` | `field` | Which field ties these rows to the page's record? |
| `TaskGanttSchedule` | `rangeEnd` | `string` | Range end |
| `TaskGanttSchedule` | `rangeStart` | `string` | Range start |
| `TaskGanttSchedule` | `showLegend` | `boolean` | Show a legend for the bar colours? |
| `TaskGanttSchedule` | `showToday` | `boolean` | Show today marker |
| `TaskGanttSchedule` | `startField` | `string` | Start field |
| `TaskGanttSchedule` | `statusColorMap` | `Map<string,BarColor>` | Bar colour per status |
| `TaskGanttSchedule` | `statusField` | `field` | Status field |
| `TaskGanttSchedule` | `statusLabels` | `Map<string,string>` | Legend label per status |
| `TaskGanttSchedule` | `title` | `string` | Title |
| `TaskGanttSchedule` | `zoomable` | `boolean` | Offer week, month and quarter zoom? |

### `std-geosearch`

location-aware search variant: search-input + map-view + range-slider for radius. Owns a GeoSearchResult runtime entity; GEO_SEARCH persists @payload.searchTerm/lat/lng/radiusKm so cross-trait listeners can route them into geo-aware data atoms.

```clojure
uses Geosearch from "std/behaviors/std-geosearch"
```

Entity: `GeoSearchResult` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GeoSearchResultSearch` | `GEO_TERM`, `GEO_RADIUS` | `GEO_SEARCH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GeoSearchResultSearch` | `defaultCenterLat` | `number` | Default center latitude |
| `GeoSearchResultSearch` | `defaultCenterLng` | `number` | Default center longitude |
| `GeoSearchResultSearch` | `defaultRadiusKm` | `number` | Default radius (km) |
| `GeoSearchResultSearch` | `placeholder` | `string` | Search placeholder |

### `std-graphs`

embeddable chart atom. ITEMS_LOADED keeps the rows whose @config.filterField equals @config.filterValue (blank = all), groups them by @config.categoryField, or (timeAxis=true) by the @config.period bucket of @config.timeField (ISO text, or epoch milliseconds when @config.dateEncoding is epochMs) — rows without a time value (or, by category, without a category value) are left out unless @config.nullCategoryLabel names a bucket for them — and aggregates per bucket. Multi-series rendering via @config.series (preformatted ChartSeries shape). Histograms via chartType=histogram pass pre-binned @payload.data through unchanged. Stacked / 100% stacked bars via @config.stack. Post-process sort + limit. Clicking a data point emits UI:@config.drillEvent with { label, value, seriesLabel? }. Drop into a dashboard alongside std-stats / std-browse.

```clojure
uses Graphs from "std/behaviors/std-graphs"
```

Entity: `GraphItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GraphItemGraph` | `ITEMS_LOADED` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GraphItemGraph` | `aggregation` | `string` | Aggregation |
| `GraphItemGraph` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `GraphItemGraph` | `categoryLabels` | `Map<string,string>` | Category labels |
| `GraphItemGraph` | `chartType` | `string` | Chart type |
| `GraphItemGraph` | `dateEncoding` | `string` | How is the date field stored? |
| `GraphItemGraph` | `drillEvent` | `event` | Drill event |
| `GraphItemGraph` | `epoch` | `instant` | Epoch |
| `GraphItemGraph` | `filterField` | `string` | Only count rows where field |
| `GraphItemGraph` | `filterValue` | `string` | Equals |
| `GraphItemGraph` | `height` | `number` | Chart height |
| `GraphItemGraph` | `limit` | `number` | Top N |
| `GraphItemGraph` | `look` | `string` | Chart look |
| `GraphItemGraph` | `nullCategoryLabel` | `string` | No-category label |
| `GraphItemGraph` | `period` | `string` | Group by month / quarter / week / day / year |
| `GraphItemGraph` | `rowEntity` | `entity` | Entity of the rows |
| `GraphItemGraph` | `series` | `[SeriesSpec]` | Series |
| `GraphItemGraph` | `showLegend` | `boolean` | Show legend |
| `GraphItemGraph` | `showValues` | `boolean` | Show values |
| `GraphItemGraph` | `sortDir` | `string` | Sort direction |
| `GraphItemGraph` | `sortField` | `string` | Sort by |
| `GraphItemGraph` | `stack` | `string` | Stacking |
| `GraphItemGraph` | `subtitle` | `string` | Subtitle |
| `GraphItemGraph` | `timeAxis` | `boolean` | Time axis |
| `GraphItemGraph` | `timeField` | `string` | Date field |
| `GraphItemGraph` | `title` | `string` | Title |
| `GraphItemGraph` | `valueField` | `string` | Value field |
| `GraphItemGraph` | `viewPattern` | `pattern` | Render pattern |

### `std-hero`

the headline block at the top of a page, or a call-to-action banner further down. Optional eyebrow badge, headline, supporting text, up to two link actions, an optional copyable command, optional media below or beside the copy, and an optional backdrop scene behind it all. `look: banner` turns it into a contained call-to-action card. Links follow `href` (in-app path, #anchor, or absolute URL); each click also emits CTA_PRIMARY / CTA_SECONDARY with the href. Pick for landing, product, pricing and campaign pages.

```clojure
uses Hero from "std/behaviors/std-hero"
```

Entity: `HeroView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HeroRender` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HeroRender` | `alignment` | `string` | Alignment |
| `HeroRender` | `backdropContent` | `render-ui` | Backdrop |
| `HeroRender` | `backgroundPosition` | `string` | Background photo focus |
| `HeroRender` | `backgroundSrc` | `string` | Background photo |
| `HeroRender` | `command` | `string` | Command |
| `HeroRender` | `copyContent` | `render-ui` | Copy block |
| `HeroRender` | `edgeBottom` | `string` | Bottom edge |
| `HeroRender` | `edgeColor` | `string` | Edge fill |
| `HeroRender` | `edgeTop` | `string` | Top edge |
| `HeroRender` | `eyebrow` | `string` | Eyebrow |
| `HeroRender` | `headline` | `string` | Headline |
| `HeroRender` | `height` | `string` | Height |
| `HeroRender` | `illustration` | `string` | Illustration |
| `HeroRender` | `illustrationContent` | `render-ui` | Illustration block |
| `HeroRender` | `landmark` | `string` | Landmark |
| `HeroRender` | `lede` | `string` | Supporting text |
| `HeroRender` | `look` | `string` | Look |
| `HeroRender` | `mediaAlt` | `string` | Media alt text |
| `HeroRender` | `mediaContent` | `render-ui` | Media block |
| `HeroRender` | `mediaPosition` | `string` | Media position |
| `HeroRender` | `mediaSrc` | `string` | Media image |
| `HeroRender` | `primaryHref` | `string` | Primary action link |
| `HeroRender` | `primaryLabel` | `string` | Primary action label |
| `HeroRender` | `reveal` | `string` | Reveal |
| `HeroRender` | `secondaryHref` | `string` | Secondary action link |
| `HeroRender` | `secondaryLabel` | `string` | Secondary action label |
| `HeroRender` | `sideContent` | `render-ui` | Side-by-side body |
| `HeroRender` | `stackedContent` | `render-ui` | Stacked body |
| `HeroRender` | `surface` | `string` | Surface |
| `HeroRender` | `texture` | `boolean` | Texture |

### `std-home`

the home page of an app: a welcome header, then an actionable overview gathered from the app's other pages. `homeLook` picks one of five layouts. Every look puts the headline figures directly under the greeting. For staff running the business: command (then actions, sections and shortcut tiles), briefing (then sections in the main column with actions and shortcut links in a side rail), launchpad (then big shortcut tiles before the sections). For customers: spotlight (a photo or gradient hero with a curved edge, then actions, shortcut tiles and their own items) and concierge (a centred greeting, then a grid of shortcut tiles and their items). Everything is actionable: `shortcuts` are links to other pages, `actions` are the organism's own operation triggers (open a create form, start a flow), and `sections` are lists whose rows act. When there are no sections yet the page shows an empty state that still offers every shortcut. Pick as the first page of any back office or customer experience.

```clojure
uses Home from "std/behaviors/std-home"
```

Entity: `HomeView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HomeHeader` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |
| `HomeHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |
| `HomeWelcome` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |
| `HomeRender` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HomeHeader` | `alignment` | `string` | Alignment |
| `HomeHeader` | `backdropContent` | `render-ui` | Backdrop |
| `HomeHeader` | `backgroundPosition` | `string` | Background photo focus |
| `HomeHeader` | `backgroundSrc` | `string` | Background photo |
| `HomeHeader` | `command` | `string` | Command |
| `HomeHeader` | `copyContent` | `render-ui` | Copy block |
| `HomeHeader` | `edgeBottom` | `string` | Bottom edge |
| `HomeHeader` | `edgeColor` | `string` | Edge fill |
| `HomeHeader` | `edgeTop` | `string` | Top edge |
| `HomeHeader` | `eyebrow` | `string` | Eyebrow |
| `HomeHeader` | `headline` | `string` | Headline |
| `HomeHeader` | `height` | `string` | Height |
| `HomeHeader` | `illustration` | `string` | Illustration |
| `HomeHeader` | `illustrationContent` | `render-ui` | Illustration block |
| `HomeHeader` | `landmark` | `string` | Landmark |
| `HomeHeader` | `lede` | `string` | Supporting text |
| `HomeHeader` | `look` | `string` | Look |
| `HomeHeader` | `mediaAlt` | `string` | Media alt text |
| `HomeHeader` | `mediaContent` | `render-ui` | Media block |
| `HomeHeader` | `mediaPosition` | `string` | Media position |
| `HomeHeader` | `mediaSrc` | `string` | Media image |
| `HomeHeader` | `primaryHref` | `string` | Primary action link |
| `HomeHeader` | `primaryLabel` | `string` | Primary action label |
| `HomeHeader` | `reveal` | `string` | Reveal |
| `HomeHeader` | `secondaryHref` | `string` | Secondary action link |
| `HomeHeader` | `secondaryLabel` | `string` | Secondary action label |
| `HomeHeader` | `sideContent` | `render-ui` | Side-by-side body |
| `HomeHeader` | `stackedContent` | `render-ui` | Stacked body |
| `HomeHeader` | `surface` | `string` | Surface |
| `HomeHeader` | `texture` | `boolean` | Texture |
| `HomeHero` | `alignment` | `string` | Alignment |
| `HomeHero` | `backdropContent` | `render-ui` | Backdrop |
| `HomeHero` | `backgroundPosition` | `string` | Background photo focus |
| `HomeHero` | `backgroundSrc` | `string` | Background photo |
| `HomeHero` | `command` | `string` | Command |
| `HomeHero` | `copyContent` | `render-ui` | Copy block |
| `HomeHero` | `edgeBottom` | `string` | Bottom edge |
| `HomeHero` | `edgeColor` | `string` | Edge fill |
| `HomeHero` | `edgeTop` | `string` | Top edge |
| `HomeHero` | `eyebrow` | `string` | Eyebrow |
| `HomeHero` | `headline` | `string` | Headline |
| `HomeHero` | `height` | `string` | Height |
| `HomeHero` | `illustration` | `string` | Illustration |
| `HomeHero` | `illustrationContent` | `render-ui` | Illustration block |
| `HomeHero` | `landmark` | `string` | Landmark |
| `HomeHero` | `lede` | `string` | Supporting text |
| `HomeHero` | `look` | `string` | Look |
| `HomeHero` | `mediaAlt` | `string` | Media alt text |
| `HomeHero` | `mediaContent` | `render-ui` | Media block |
| `HomeHero` | `mediaPosition` | `string` | Media position |
| `HomeHero` | `mediaSrc` | `string` | Media image |
| `HomeHero` | `primaryHref` | `string` | Primary action link |
| `HomeHero` | `primaryLabel` | `string` | Primary action label |
| `HomeHero` | `reveal` | `string` | Reveal |
| `HomeHero` | `secondaryHref` | `string` | Secondary action link |
| `HomeHero` | `secondaryLabel` | `string` | Secondary action label |
| `HomeHero` | `sideContent` | `render-ui` | Side-by-side body |
| `HomeHero` | `stackedContent` | `render-ui` | Stacked body |
| `HomeHero` | `surface` | `string` | Surface |
| `HomeHero` | `texture` | `boolean` | Texture |
| `HomeWelcome` | `alignment` | `string` | Alignment |
| `HomeWelcome` | `backdropContent` | `render-ui` | Backdrop |
| `HomeWelcome` | `backgroundPosition` | `string` | Background photo focus |
| `HomeWelcome` | `backgroundSrc` | `string` | Background photo |
| `HomeWelcome` | `command` | `string` | Command |
| `HomeWelcome` | `copyContent` | `render-ui` | Copy block |
| `HomeWelcome` | `edgeBottom` | `string` | Bottom edge |
| `HomeWelcome` | `edgeColor` | `string` | Edge fill |
| `HomeWelcome` | `edgeTop` | `string` | Top edge |
| `HomeWelcome` | `eyebrow` | `string` | Eyebrow |
| `HomeWelcome` | `headline` | `string` | Headline |
| `HomeWelcome` | `height` | `string` | Height |
| `HomeWelcome` | `illustration` | `string` | Illustration |
| `HomeWelcome` | `illustrationContent` | `render-ui` | Illustration block |
| `HomeWelcome` | `landmark` | `string` | Landmark |
| `HomeWelcome` | `lede` | `string` | Supporting text |
| `HomeWelcome` | `look` | `string` | Look |
| `HomeWelcome` | `mediaAlt` | `string` | Media alt text |
| `HomeWelcome` | `mediaContent` | `render-ui` | Media block |
| `HomeWelcome` | `mediaPosition` | `string` | Media position |
| `HomeWelcome` | `mediaSrc` | `string` | Media image |
| `HomeWelcome` | `primaryHref` | `string` | Primary action link |
| `HomeWelcome` | `primaryLabel` | `string` | Primary action label |
| `HomeWelcome` | `reveal` | `string` | Reveal |
| `HomeWelcome` | `secondaryHref` | `string` | Secondary action link |
| `HomeWelcome` | `secondaryLabel` | `string` | Secondary action label |
| `HomeWelcome` | `sideContent` | `render-ui` | Side-by-side body |
| `HomeWelcome` | `stackedContent` | `render-ui` | Stacked body |
| `HomeWelcome` | `surface` | `string` | Surface |
| `HomeWelcome` | `texture` | `boolean` | Texture |
| `HomeRender` | `actionRow` | `render-ui` | Action row |
| `HomeRender` | `actions` | `[trait]` | Actions |
| `HomeRender` | `backgroundPosition` | `string` | Hero photo focus |
| `HomeRender` | `backgroundSrc` | `string` | Hero photo |
| `HomeRender` | `briefingContent` | `render-ui` | Briefing layout |
| `HomeRender` | `commandContent` | `render-ui` | Command layout |
| `HomeRender` | `conciergeContent` | `render-ui` | Concierge layout |
| `HomeRender` | `emptyDescription` | `string` | Empty description |
| `HomeRender` | `emptyTitle` | `string` | Empty title |
| `HomeRender` | `greeting` | `string` | Greeting |
| `HomeRender` | `heroSurface` | `string` | Hero background |
| `HomeRender` | `homeLook` | `string` | Home look |
| `HomeRender` | `illustration` | `string` | Illustration |
| `HomeRender` | `kpiRow` | `render-ui` | Figures row |
| `HomeRender` | `kpis` | `[trait]` | Headline figures |
| `HomeRender` | `launchpadContent` | `render-ui` | Launchpad layout |
| `HomeRender` | `primaryActionHref` | `string` | Main action link |
| `HomeRender` | `primaryActionLabel` | `string` | Main action |
| `HomeRender` | `sectionColumn` | `render-ui` | Sections column |
| `HomeRender` | `sectionGrid` | `render-ui` | Sections grid |
| `HomeRender` | `sections` | `[trait]` | Overview sections |
| `HomeRender` | `shortcutList` | `render-ui` | Shortcut list |
| `HomeRender` | `shortcutTiles` | `render-ui` | Shortcut tiles |
| `HomeRender` | `shortcuts` | `[HomeShortcut]` | Shortcuts |
| `HomeRender` | `spotlightContent` | `render-ui` | Spotlight layout |
| `HomeRender` | `summary` | `string` | Summary |

### `std-image-upload-multi`

multi-image upload with drop zone, gallery preview, and per-batch progress.

```clojure
uses ImageUploadMulti from "std/behaviors/std-image-upload-multi"
```

Entity: `UploadedImage` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `UploadedImageUpload` | `UploadedImageLoaded`, `UploadedImageLoadFailed`, `UPLOAD`, `DELETE`, `REFETCH_PAGE`, `UploadedImageDeleted`, `UploadedImageDeleteFailed`, `UploadedImageStorageFailed`, `UploadedImageStored`, `UploadedImageCreated`, `UploadedImageUploadFailed` | `STORAGE_UPLOAD_MANY`, `UPLOAD`, `UploadedImageLoaded`, `UploadedImageLoadFailed`, `UploadedImageCreated`, `UploadedImageUploadFailed`, `UploadedImageDeleted`, `UploadedImageDeleteFailed` |
| `StorageClient` | `STORAGE_UPLOAD`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_UPLOAD_MANY`, `STORAGE_BATCH_NEXT`, `STORAGE_DOWNLOAD`, `STORAGE_LIST`, `STORAGE_DELETE`, `STORAGE_GET_SIGNED_URL` | `STORAGE_UPLOADED_MANY`, `STORAGE_FAILED`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_BATCH_NEXT`, `STORAGE_REQUEST` |
| `StorageGate` | `STORAGE_ENV_HOST`, `STORAGE_ENV_HOST_UNREAD`, `STORAGE_ENV_REGION`, `STORAGE_ENV_REGION_UNREAD`, `STORAGE_ENV_KEY_ID`, `STORAGE_ENV_KEY_ID_UNREAD`, `STORAGE_ENV_PUBLIC`, `STORAGE_ENV_PUBLIC_UNREAD`, `STORAGE_REQUEST` | `STORAGE_FAILED`, `STORAGE_READY` |
| `StorageCall` | `STORAGE_CALL_READY`, `STORAGE_ATTEMPT`, `STORAGE_GAVE_UP`, `STORAGE_PUT_REPLIED`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_DOWNLOAD_REPLIED`, `STORAGE_LIST_REPLIED`, `STORAGE_DELETE_REPLIED`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_HTTP_FAILED`, `STORAGE_SIGN_FAILED`, `STORAGE_CLEAR`, `STORAGE_SIGN`, `STORAGE_SIGNED`, `STORAGE_SIGV4_FAILED` | `STORAGE_UPLOADED`, `STORAGE_DOWNLOADED`, `STORAGE_LISTED`, `STORAGE_DELETED`, `STORAGE_SIGNED_URL`, `STORAGE_FAILED`, `STORAGE_BATCH_DONE`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_SIGN_FAILED`, `STORAGE_SIGN`, `STORAGE_SIGV4`, `STORAGE_HTTP_SEND`, `STORAGE_RETRY_START`, `STORAGE_RETRY_FAILED`, `STORAGE_RETRY_END`, `STORAGE_CLEAR` |
| `StorageSigner` | `SIGV4_SIGN` | `SIGV4_SIGNED`, `SIGV4_FAILED` |
| `StorageKeyed` | `STORAGE_NET_SEND`, `STORAGE_NET_CANCEL`, `KEY_REFUSED` | `STORAGE_NET_KEY_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `StorageHttp` | `HC_CLOSED`, `STORAGE_NET_ROW_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `STORAGE_NET_ROW_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `STORAGE_NET_REPLIED`, `HTTP_STREAM_EVENT`, `STORAGE_NET_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `StorageTimeout` | `STORAGE_CLOCK_START`, `STORAGE_CLOCK_SUCCEEDED`, `STORAGE_CLOCK_FAILED`, `STORAGE_CLOCK_CANCEL`, `STORAGE_CLOCK_TIMER_DUE` | `STORAGE_CLOCK_STARTED`, `STORAGE_CLOCK_COMPLETED`, `STORAGE_CLOCK_ASK_FAILED`, `STORAGE_CLOCK_TIMED_OUT`, `STORAGE_CLOCK_TIMER_DUE` |
| `StorageRetry` | `STORAGE_RUN_START`, `STORAGE_RUN_SUCCEEDED`, `STORAGE_RUN_FAILED`, `STORAGE_RUN_CANCEL`, `STORAGE_RUN_TIMER_DUE` | `STORAGE_RUN_ATTEMPT`, `STORAGE_RUN_SCHEDULED`, `STORAGE_RUN_COMPLETED`, `STORAGE_RUN_GAVE_UP`, `STORAGE_RUN_TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `UploadedImageUpload` | `accept` | `string` | MIME filter |
| `UploadedImageUpload` | `bucket` | `string` | Storage bucket |
| `UploadedImageUpload` | `maxBytesPerImage` | `number` | Size limit (bytes) |
| `UploadedImageUpload` | `maxImages` | `number` | Max images |
| `UploadedImageUpload` | `pageSize` | `number` | How many images to fetch per page? |
| `UploadedImageUpload` | `title` | `string` | Section title |
| `StorageClient` | `bucket` | `string` | Default bucket |
| `StorageGate` | `hostEnv` | `string` | Host variable |
| `StorageGate` | `keyIdEnv` | `string` | Access key id variable |
| `StorageGate` | `port` | `number` | Port |
| `StorageGate` | `publicUrlEnv` | `string` | Public url variable |
| `StorageGate` | `region` | `string` | Signing region |
| `StorageGate` | `regionEnv` | `string` | Region variable |
| `StorageGate` | `tls` | `boolean` | TLS |
| `StorageCall` | `bucketPublic` | `boolean` | Is the bucket itself publicly readable? |
| `StorageCall` | `pathPrefix` | `string` | Path prefix |
| `StorageCall` | `pathStyle` | `boolean` | Bucket in the path |
| `StorageSigner` | `secretAccessKey` | `secret` | Secret access key credential |
| `StorageHttp` | `alpn` | `[string]` | ALPN |
| `StorageHttp` | `bodyMethods` | `[string]` | Body methods |
| `StorageHttp` | `chunkSizePattern` | `string` | Chunk size |
| `StorageHttp` | `credential` | `secret` | Credential |
| `StorageHttp` | `credentialEncode` | `string` | Credential encode |
| `StorageHttp` | `credentialHeader` | `string` | Credential header |
| `StorageHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `StorageHttp` | `credentialIn` | `string` | Credential placement |
| `StorageHttp` | `credentialName` | `string` | Credential name |
| `StorageHttp` | `credentialOptional` | `boolean` | Credential optional |
| `StorageHttp` | `credentialPrefix` | `string` | Credential prefix |
| `StorageHttp` | `credentialScope` | `string` | Credential scope |
| `StorageHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `StorageHttp` | `framingHeaders` | `[string]` | Framing headers |
| `StorageHttp` | `hexDigits` | `string` | Hex digits |
| `StorageHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `StorageHttp` | `keepAlive` | `boolean` | Keep the connection |
| `StorageHttp` | `lengthPattern` | `string` | Content length |
| `StorageHttp` | `maxBody` | `number` | Largest body |
| `StorageHttp` | `maxHead` | `number` | Largest head |
| `StorageHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `StorageHttp` | `pool` | `string` | Connection pool |
| `StorageHttp` | `poolUses` | `number` | Calls per pooled socket |
| `StorageHttp` | `port` | `number` | Port |
| `StorageHttp` | `recvBytes` | `number` | Read size |
| `StorageHttp` | `serverName` | `string` | Server name |
| `StorageHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `StorageHttp` | `statusLinePattern` | `string` | Status line |
| `StorageHttp` | `streams` | `[string]` | Streams |
| `StorageHttp` | `targetPattern` | `string` | Target |
| `StorageHttp` | `tls` | `boolean` | TLS |
| `StorageHttp` | `tokenPattern` | `string` | Token |
| `StorageHttp` | `valuePattern` | `string` | Header value |
| `StorageTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `StorageTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `StorageRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `StorageRetry` | `maxAttempts` | `number` | Maximum attempts |
| `StorageRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `StorageRetry` | `multiplier` | `number` | Backoff multiplier |

### `std-import`

a dropdown source menu (Paste text / Markdown files defaults; caller can override via config.sources) plus the OS file picker for file-kind sources. Emits IMPORT_REQUESTED { source, files } on the bus — source is the picked SourceOption descriptor; files carries file metadata when the picker ran (empty otherwise). The actual import work is delegated to a sibling std-migration-job, which listens for IMPORT_REQUESTED and drives the migration service. Mirrors std-export: the menu emits each entry's own literal event field, so overriding the event alone does not retarget the click — also set sources[].event to match.

```clojure
uses Import from "std/behaviors/std-import"
```

Entity: `ImportPanel` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Menu1` | none | none |
| `ImportMenu` | `IMPORT_SOURCE_PICKED`, `IMPORT_REQUESTED`, `IMPORT_FAILED`, `FILES_PICKED`, `PICK_FAILED` | `IMPORT_REQUESTED`, `IMPORT_FAILED`, `FILES_PICKED`, `PICK_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Menu1` | `ariaBusy` | `boolean` | Aria-busy |
| `Menu1` | `ariaCurrent` | `string` | Aria-current |
| `Menu1` | `ariaDescribedby` | `string` | Aria-describedby |
| `Menu1` | `ariaExpanded` | `boolean` | Aria-expanded |
| `Menu1` | `ariaHidden` | `boolean` | Aria-hidden |
| `Menu1` | `ariaLabel` | `string` | Aria-label |
| `Menu1` | `ariaLabelledby` | `string` | Aria-labelledby |
| `Menu1` | `ariaLive` | `string` | Aria-live |
| `Menu1` | `ariaPressed` | `string` | Aria-pressed |
| `Menu1` | `ariaSelected` | `boolean` | Aria-selected |
| `Menu1` | `className` | `string` | Class Name |
| `Menu1` | `dir` | `string` | Dir |
| `Menu1` | `enter` | `string` | Enter |
| `Menu1` | `enterDelay` | `number` | Enter Delay |
| `Menu1` | `footer` | `node` | Footer |
| `Menu1` | `header` | `node` | Header |
| `Menu1` | `items` | `[ui-menu::MenuItemsItem]` | Items |
| `Menu1` | `lang` | `string` | Lang |
| `Menu1` | `position` | `string` | Position |
| `Menu1` | `role` | `string` | Role |
| `Menu1` | `skeleton` | `string` | Skeleton |
| `Menu1` | `tabIndex` | `number` | Tab Index |
| `Menu1` | `trigger` | `node` | Trigger |
| `Menu1` | `viewerRole` | `string` | Viewer's role |
| `ImportMenu` | `accept` | `string` | Accepted file types |
| `ImportMenu` | `buttonLabel` | `string` | Button label |
| `ImportMenu` | `sources` | `[SourceOption]` | Import sources |

### `std-language-picker`

the language switcher of a multilingual site or app: a globe button showing the current language code that opens a menu listing every language in its own name, with the current one ticked. Each entry links to the same page in that language. Routing convention: the default language lives at the root and every other language under a `/<code>/` prefix (`/pricing`, `/ar/pricing`, `/sl/pricing`), so each language has its own stable URL that can be linked from outside and indexed by search engines. Pick for public websites and app chrome that serve more than one language; std-site-header embeds it.

```clojure
uses LanguagePicker from "std/behaviors/std-language-picker"
```

Entity: `LanguagePickerView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LanguagePickerRender` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LanguagePickerRender` | `currentLanguage` | `string` | Current language |
| `LanguagePickerRender` | `languages` | `[SiteLanguage]` | Languages |
| `LanguagePickerRender` | `pickerContent` | `render-ui` | Picker body |

### `std-media-section`

content rows that pair copy with a screenshot or illustration: each row has an eyebrow, heading, body text, a short bullet list and an optional link action on one side and its media on the other, and consecutive rows alternate sides. A row without media sits alone at reading width. Stacks on small screens. Pick for 'how it works', product tours and feature-detail pages.

```clojure
uses MediaSection from "std/behaviors/std-media-section"
```

Entity: `MediaSectionView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MediaSectionRender` | `SECTION_ACTION` | `SECTION_ACTION_CLICKED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MediaSectionRender` | `edgeBottom` | `string` | Bottom edge |
| `MediaSectionRender` | `edgeColor` | `string` | Edge fill |
| `MediaSectionRender` | `edgeTop` | `string` | Top edge |
| `MediaSectionRender` | `firstMediaSide` | `string` | First row media side |
| `MediaSectionRender` | `reveal` | `string` | Reveal |
| `MediaSectionRender` | `rows` | `[MediaRow]` | Rows |
| `MediaSectionRender` | `surface` | `string` | Surface |
| `MediaSectionRender` | `texture` | `boolean` | Texture |

### `std-modal`

Modal-only trait: renders ONLY to the `modal` slot. The parent molecule's layout/browse trait is responsible for the `main` slot (the list, the trigger buttons, etc.). Consumers configure icon/title/fields/mode at the trait-ref call site via `config: { ... }`. Side effects (persist, notify) belong in a sibling coordinator trait that `listens { ModalTrait SAVE -> DO_PERSIST }`.

```clojure
uses Modal from "std/behaviors/std-modal"
```

Entity: `ModalRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ModalRecordModal` | `ModalRecordLoadFailed`, `SEED`, `OPEN`, `CLOSE`, `SAVE`, `SAVED`, `SAVE_REJECTED` | `SAVE`, `CLOSE`, `ModalRecordLoadFailed`, `ModalRecordLoaded` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ModalRecordModal` | `awaitSave` | `boolean` | Keep the form open until the save is confirmed? |
| `ModalRecordModal` | `conditionalFields` | `Map<string,SExpr>` | Which fields show only under a condition? |
| `ModalRecordModal` | `detailPattern` | `pattern` | Layout pattern |
| `ModalRecordModal` | `detailSlot` | `slot` | Render slot |
| `ModalRecordModal` | `fieldOverrides` | `[ModalFieldOverride]` | Any per-field display copy overrides? |
| `ModalRecordModal` | `fields` | `[string]` | Which fields appear in the form? |
| `ModalRecordModal` | `icon` | `string` | Which icon appears in the modal header? |
| `ModalRecordModal` | `maxRows` | `number` | Most rows per load |
| `ModalRecordModal` | `mode` | `string` | Is this for creating or editing? |
| `ModalRecordModal` | `savedMessage` | `string` | What should the confirmation say? |
| `ModalRecordModal` | `title` | `string` | What should the modal heading say? |

### `std-modal-editor`

UI substrate: modal keyboard editing over any editable CodeBlock. The topology is fixed (NORMAL / INSERT / VISUAL / OPERATOR_PENDING / COMMAND) and every binding is config: mode-entry keys, motions, operators, ex-commands, the digit table that accumulates a repeat count, and the per-mode captured-key table the host's keyboard router reads. Vim ships as the default flavor; a Kakoune/Helix binding is the same topology with different config, never a fork. Emits are the mechanical vocabulary an editable CodeBlock listens to (SET_MODE / MOTION / OPERATE / INSERT_TEXT) plus one neutral EX_COMMAND for a buffered ':' line — std names no host command; a realization maps EX_COMMAND.name onto its own host vocabulary. A bare EDITOR_FOCUS listen lets every state re-announce its SET_MODE (block caret in NORMAL/VISUAL/OPERATOR_PENDING/COMMAND, bar in INSERT) when the host focuses a different editor surface.

```clojure
uses ModalEditor from "std/behaviors/std-modal-editor"
```

Entity: `EditorMode` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Modes` | `KEY`, `EDITOR_FOCUS` | `SET_MODE`, `MOTION`, `OPERATE`, `TYPE`, `BACKSPACE`, `SELECT_REGISTER`, `MARK_SET`, `MARK_JUMP`, `SEARCH`, `SEARCH_NEXT`, `CMDLINE_CHANGED`, `MACRO_RECORD`, `MACRO_STOP`, `MACRO_PLAY`, `INSERT_TEXT`, `EX_COMMAND` |
| `Macros` | `MACRO_RECORD`, `KEY`, `MACRO_STOP`, `MACRO_PLAY` | `REPLAY_KEY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Modes` | `appendKey` | `string` | Enter INSERT after the caret |
| `Modes` | `appendLineKey` | `string` | Enter INSERT at end of line |
| `Modes` | `commandKey` | `string` | Enter COMMAND |
| `Modes` | `commandLineAnyChar` | `boolean` | Command line takes any character |
| `Modes` | `deleteCharBackKey` | `string` | Delete char before caret |
| `Modes` | `deleteCharKey` | `string` | Delete char under caret |
| `Modes` | `digits` | `Map<string,number>` | Count digits |
| `Modes` | `exCommands` | `Map<string,string>` | Ex-commands |
| `Modes` | `gotoPrefixKey` | `string` | Goto prefix |
| `Modes` | `insertKey` | `string` | Enter INSERT before the caret |
| `Modes` | `insertLineKey` | `string` | Enter INSERT at first non-blank |
| `Modes` | `insertMotions` | `Map<string,string>` | Motion keys while inserting |
| `Modes` | `joinKey` | `string` | Join lines |
| `Modes` | `keymap` | `Map<string,[string]>` | Captured keys per mode |
| `Modes` | `leaderKey` | `string` | Leader key |
| `Modes` | `leaderMaps` | `Map<string,string>` | Leader sequences |
| `Modes` | `macroKey` | `string` | Record macro |
| `Modes` | `macroPlayKey` | `string` | Play macro |
| `Modes` | `markExactKey` | `string` | Jump to mark position |
| `Modes` | `markLineKey` | `string` | Jump to mark line |
| `Modes` | `markSetKey` | `string` | Set mark |
| `Modes` | `motions` | `Map<string,string>` | Motion keys |
| `Modes` | `normalCommands` | `Map<string,string>` | Single-key commands |
| `Modes` | `openLineAboveKey` | `string` | Open a line above and insert |
| `Modes` | `openLineKey` | `string` | Open a line below and insert |
| `Modes` | `operators` | `Map<string,string>` | Operator keys |
| `Modes` | `passUnknown` | `boolean` | Pass unknown commands on |
| `Modes` | `putBeforeKey` | `string` | Put before caret |
| `Modes` | `putKey` | `string` | Put after caret |
| `Modes` | `redoKey` | `string` | Redo (with Ctrl) |
| `Modes` | `registerKey` | `string` | Register prefix |
| `Modes` | `repeatKey` | `string` | Repeat last change |
| `Modes` | `replaceKey` | `string` | Replace char |
| `Modes` | `searchBackKey` | `string` | Search backward |
| `Modes` | `searchKey` | `string` | Search forward |
| `Modes` | `searchNextKey` | `string` | Next match |
| `Modes` | `searchPrevKey` | `string` | Previous match |
| `Modes` | `tabText` | `string` | Tab inserts |
| `Modes` | `toggleCaseKey` | `string` | Toggle case |
| `Modes` | `undoKey` | `string` | Undo |
| `Modes` | `visualKey` | `string` | Enter VISUAL |
| `Modes` | `visualLineKey` | `string` | Enter VISUAL by lines |
| `Modes` | `windowKey` | `string` | Window prefix (with Ctrl) |
| `Modes` | `windowKeys` | `Map<string,string>` | Window commands |

### `std-multi-party-flow`

Escrow.com / DocuSign / Stripe Connect style multi-party transaction. Header + summary (subject/amount/reference) + named parties (avatar/role/actor) + stage progress + your-turn panel + activity feed + dispute/cancel escape hatches. Topology = loading / awaiting / capturing_dispute / capturing_cancel / funded / released / disputed / cancelled / error.

```clojure
uses MultiPartyFlow from "std/behaviors/std-multi-party-flow"
```

Entity: `MultiPartyView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MultiPartyTransaction` | `FlowLoaded`, `FlowLoadFailed`, `FlowSaved`, `FlowSaveFailed`, `PARTY_CONFIRM`, `OPEN_DISPUTE`, `CANCEL_TRANSACTION`, `SUBMIT_DISPUTE`, `CANCEL_REASON`, `SUBMIT_CANCEL`, `RELEASE`, `RESTART` | `PARTY_CONFIRM`, `OPEN_DISPUTE`, `CANCEL_TRANSACTION`, `SUBMIT_DISPUTE`, `SUBMIT_CANCEL`, `CANCEL_REASON`, `RELEASE`, `RESTART`, `FlowLoaded`, `FlowLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MultiPartyTransaction` | `cancelIcon` | `string` | Cancel icon |
| `MultiPartyTransaction` | `cancelLabel` | `string` | Cancel button |
| `MultiPartyTransaction` | `cardLook` | `string` | Card look |
| `MultiPartyTransaction` | `disputeIcon` | `string` | Dispute icon |
| `MultiPartyTransaction` | `disputeLabel` | `string` | Dispute button |
| `MultiPartyTransaction` | `parties` | `[PartySpec]` | Parties |
| `MultiPartyTransaction` | `reasonFields` | `[string]` | Reason fields |
| `MultiPartyTransaction` | `releaseIcon` | `string` | Release icon |
| `MultiPartyTransaction` | `releaseLabel` | `string` | Release button |
| `MultiPartyTransaction` | `timelineLook` | `string` | Timeline look |
| `MultiPartyTransaction` | `title` | `string` | Page title |
| `MultiPartyTransaction` | `transactionAmount` | `string` | Amount |
| `MultiPartyTransaction` | `transactionReference` | `string` | Reference |
| `MultiPartyTransaction` | `transactionSubject` | `string` | Subject |

### `std-nav-stack`

the navigation trail a session has walked, kept by the program. It listens for the route mount's $MOUNT (EXEC-SEED-7): on a cold load (an empty trail) it seeds the trail from the mount's declared ancestors, then a visited href already in the trail truncates the trail back to it (a revisit) and any other href is pushed. An entry's label is the crumb of the navigate that opened the route, else the page's declared label, else empty; a revisit relabels its entry only when a crumb arrived. The trail is the entity's `trail`: a breadcrumb band reads it, BACK navigates to the entry before the last, and CRUMB_NAV navigates to a picked level. Compose it in the orbital that shows the trail; each orbital composing it keeps its own trail.

```clojure
uses NavStack from "std/behaviors/std-nav-stack"
```

Entity: `NavStack` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `NavStackTrail` | `MOUNTED`, `BACK`, `CRUMB_NAV`, `RELABEL` | `TRAIL` |

### `std-not-found`

the page an app shows when a path matches no page: a headline, a line of explanation and one link back, in the viewer's language. Declared with the `[notFound]` modifier, so the app answers an unknown address with this page instead of nothing. It adds no navigation item.

```clojure
uses NotFound from "std/behaviors/std-not-found"
```

Entity: `NotFoundView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `NotFoundHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `NotFoundHero` | `alignment` | `string` | Alignment |
| `NotFoundHero` | `backdropContent` | `render-ui` | Backdrop |
| `NotFoundHero` | `backgroundPosition` | `string` | Background photo focus |
| `NotFoundHero` | `backgroundSrc` | `string` | Background photo |
| `NotFoundHero` | `command` | `string` | Command |
| `NotFoundHero` | `copyContent` | `render-ui` | Copy block |
| `NotFoundHero` | `edgeBottom` | `string` | Bottom edge |
| `NotFoundHero` | `edgeColor` | `string` | Edge fill |
| `NotFoundHero` | `edgeTop` | `string` | Top edge |
| `NotFoundHero` | `eyebrow` | `string` | Eyebrow |
| `NotFoundHero` | `headline` | `string` | Headline |
| `NotFoundHero` | `height` | `string` | Height |
| `NotFoundHero` | `illustration` | `string` | Illustration |
| `NotFoundHero` | `illustrationContent` | `render-ui` | Illustration block |
| `NotFoundHero` | `landmark` | `string` | Landmark |
| `NotFoundHero` | `lede` | `string` | Supporting text |
| `NotFoundHero` | `look` | `string` | Look |
| `NotFoundHero` | `mediaAlt` | `string` | Media alt text |
| `NotFoundHero` | `mediaContent` | `render-ui` | Media block |
| `NotFoundHero` | `mediaPosition` | `string` | Media position |
| `NotFoundHero` | `mediaSrc` | `string` | Media image |
| `NotFoundHero` | `primaryHref` | `string` | Primary action link |
| `NotFoundHero` | `primaryLabel` | `string` | Primary action label |
| `NotFoundHero` | `reveal` | `string` | Reveal |
| `NotFoundHero` | `secondaryHref` | `string` | Secondary action link |
| `NotFoundHero` | `secondaryLabel` | `string` | Secondary action label |
| `NotFoundHero` | `sideContent` | `render-ui` | Side-by-side body |
| `NotFoundHero` | `stackedContent` | `render-ui` | Stacked body |
| `NotFoundHero` | `surface` | `string` | Surface |
| `NotFoundHero` | `texture` | `boolean` | Texture |

### `std-notification-panel`

the bell's overlay surface. A dedicated modal-only trait that renders the notification list a consumer already passes to std-app-layout's `notifications` knob, and dismisses with a single (render-ui modal null). Mount it beside the app layout and route the layout's notificationClickEvent into OPEN; the catalog trait underneath is never repainted, so opening and closing the bell cannot strand the viewer. Owning the overlay in its own trait is what makes the shape legal — a modal rendered from the trait that also owns `main` is rejected by CIRCUIT_MODAL_EXIT_INCOMPLETE.

```clojure
uses NotificationPanel from "std/behaviors/std-notification-panel"
```

Entity: `NotificationRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `NotificationPanel` | `OPEN`, `CLOSE` | `CLOSE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `NotificationPanel` | `closeLabel` | `string` | What should the dismiss button say? |
| `NotificationPanel` | `emptyMessage` | `string` | What shows when there are no notifications? |
| `NotificationPanel` | `icon` | `string` | Which icon appears in the overlay header? |
| `NotificationPanel` | `notifications` | `[NotificationSpec]` | Which notifications should the overlay list? |
| `NotificationPanel` | `panelSlot` | `slot` | Render slot |
| `NotificationPanel` | `title` | `string` | What should the overlay heading say? |

### `std-onboarding`

a first-run guided flow kept per signed-in member so a reload returns to the same step. It owns no step machine: OnboardingFlow is std-wizard's trait (the steps, the frame, the progress strip, the step kinds info, choice, multi, text and slot, the required-answer message, Back, Continue, Skip and Finish) set up for first run, and OnboardingStore is the one trait std-onboarding adds: it keeps the member's OnboardingRecord row (done, the step the person is on, the answers by step id). On mount the store reads the row and gives OnboardingFlow its position (WIZARD_POSITION): not done (or no row) resumes at the saved step and emits ONBOARDING_NEEDED, done renders nothing and emits ONBOARDING_SKIPPED, so the composer shows its normal page. Every change the wizard reports (WIZARD_COMMIT) is saved to the row; a failed save makes the wizard return to where it was with the message and emits ONBOARDING_SAVE_FAILED. The steps are the `steps` knob of OnboardingFlow (std-wizard's step list). Emitted by OnboardingStore: ONBOARDING_NEEDED { stepId }, ONBOARDING_STEP { stepId, answers } whenever a step is shown, ONBOARDING_ANSWERED { stepId, value, answers } after an answer is saved, ONBOARDING_DONE { answers } once the last step is saved as done, ONBOARDING_SLOT_CONTINUE { stepId } for a slot step's primary button, ONBOARDING_SKIPPED and ONBOARDING_SAVE_FAILED { error }. Heard by OnboardingStore and handed to the wizard: ONBOARDING_SLOT_ANSWER { stepId, value } answers a slot step, ONBOARDING_SLOT_READY { stepId, ready } enables its button, ONBOARDING_OPTIONS { stepId, options } replaces the options of a choice or multi step at run time and ONBOARDING_RESTART marks the record not done and returns to the first step, keeping the answers. Every word a person reads is a knob of OnboardingFlow. Changed in 2.0.0: the step machine, frame and progress strip are std-wizard's; the knobs finishLabel and continueLabel are std-wizard's; ONBOARDING_STEP and the other flow events are emitted by OnboardingStore, not by OnboardingFlow; a composer lists both traits on its page.

```clojure
uses Onboarding from "std/behaviors/std-onboarding"
```

Entity: `OnboardingRecord` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `OnboardingFlow` | `WIZARD_POSITION`, `WIZARD_SLOT_ANSWER`, `WIZARD_SLOT_READY`, `WIZARD_RESTART`, `WIZARD_REJECT`, `WIZARD_OPTIONS`, `WIZARD_TOGGLE`, `WIZARD_PICK`, `WIZARD_TYPED`, `WIZARD_ADVANCE`, `WIZARD_SLOT_PRESS`, `WIZARD_BACK_PRESS`, `WIZARD_CANCEL` | `WIZARD_STEP`, `WIZARD_ANSWERED`, `WIZARD_DONE`, `WIZARD_SLOT_CONTINUE`, `WIZARD_BACK`, `WIZARD_RESTARTED`, `WIZARD_CANCELLED`, `WIZARD_EMPTY`, `WIZARD_COMMIT` |
| `OnboardingStore` | `RECORD_READ`, `RECORD_UNREAD`, `ONBOARDING_SLOT_ANSWER`, `ONBOARDING_SLOT_READY`, `ONBOARDING_RESTART`, `ONBOARDING_OPTIONS`, `WIZARD_STEP`, `WIZARD_COMMIT`, `OB_SAVED`, `OB_SAVE_FAILED`, `WIZARD_RESTARTED`, `WIZARD_EMPTY`, `WIZARD_SLOT_CONTINUE` | `ONBOARDING_NEEDED`, `ONBOARDING_STEP`, `ONBOARDING_ANSWERED`, `ONBOARDING_DONE`, `ONBOARDING_SLOT_CONTINUE`, `ONBOARDING_SKIPPED`, `ONBOARDING_SAVE_FAILED`, `STORE_POSITION`, `STORE_REJECT`, `STORE_SLOT_ANSWER`, `STORE_SLOT_READY`, `STORE_OPTIONS`, `STORE_RESTART` |
| `WizardEmptySlot` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `OnboardingFlow` | `allowCancel` | `boolean` | Allow cancel |
| `OnboardingFlow` | `awaitPosition` | `boolean` | Wait for a position |
| `OnboardingFlow` | `backLabel` | `string` | Back label |
| `OnboardingFlow` | `cancelLabel` | `string` | Cancel label |
| `OnboardingFlow` | `cancelledContent` | `render-ui` | Cancelled body |
| `OnboardingFlow` | `cancelledText` | `string` | Cancelled text |
| `OnboardingFlow` | `cancelledTitle` | `string` | Cancelled title |
| `OnboardingFlow` | `cardLook` | `string` | Card look |
| `OnboardingFlow` | `completedContent` | `render-ui` | Completed body |
| `OnboardingFlow` | `completedText` | `string` | Completed text |
| `OnboardingFlow` | `completedTitle` | `string` | Completed title |
| `OnboardingFlow` | `continueLabel` | `string` | Continue label |
| `OnboardingFlow` | `emptyStep` | `std-wizard::WizardStep` | Empty step |
| `OnboardingFlow` | `finishLabel` | `string` | Finish label |
| `OnboardingFlow` | `headerIcon` | `string` | Heading icon |
| `OnboardingFlow` | `intro` | `string` | Intro |
| `OnboardingFlow` | `loadingContent` | `render-ui` | Loading body |
| `OnboardingFlow` | `optionalLabel` | `string` | Optional label |
| `OnboardingFlow` | `progressDetail` | `boolean` | Progress detail |
| `OnboardingFlow` | `progressTemplate` | `string` | Progress text |
| `OnboardingFlow` | `rejectedText` | `string` | Rejected text |
| `OnboardingFlow` | `requiredText` | `string` | Required text |
| `OnboardingFlow` | `restartLabel` | `string` | Restart label |
| `OnboardingFlow` | `showCompleted` | `boolean` | Show completed screen |
| `OnboardingFlow` | `skipLabel` | `string` | Skip label |
| `OnboardingFlow` | `slot` | `slot` | Slot |
| `OnboardingFlow` | `slotContent` | `trait` | Slot step content |
| `OnboardingFlow` | `stepContent` | `render-ui` | Step body |
| `OnboardingFlow` | `stepDescriptions` | `[string]` | Step descriptions |
| `OnboardingFlow` | `stepLabels` | `[string]` | Step labels |
| `OnboardingFlow` | `steps` | `[std-wizard::WizardStep]` | Steps |
| `OnboardingFlow` | `title` | `string` | Wizard title |
| `OnboardingStore` | `saveFailedText` | `string` | Save failed text |
| `OnboardingStore` | `unreadText` | `string` | Unread text |

### `std-pagination`

single primitive: pagination control. PAGE accepts the Pagination component's `{page}` emit; ITEMS_LOADED accepts an upstream `{data:[ObjectSpec], totalCount}` payload and derives totalPages = ceil(totalCount/pageSize), the size of the whole filtered result and not of the loaded slice. Molecules wire `BrowseItemLoaded -> ITEMS_LOADED` to keep it in lockstep with the data hub.

```clojure
uses Pagination from "std/behaviors/std-pagination"
```

Entity: `PagedItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PagedItemPagination` | `PagedItemLoaded`, `PAGE`, `ITEMS_LOADED` | `PAGE`, `PagedItemLoaded` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PagedItemPagination` | `event` | `event` | Page-change event |
| `PagedItemPagination` | `pageSize` | `number` | Page size |

### `std-panel-launcher`

a floating button on the page that opens a side panel holding one trait (an assistant, a help panel, a cart). Closed: the button floats bottom-right. Open: the panel shows `contentTrait` under `title` and the button steps aside; the panel's close button (or Escape on small screens) brings the button back. The panel slot defaults to `dock`, which pushes the page aside on wide screens and becomes a side sheet below 1024px. List the trait on every page that should carry the button — it never injects itself.

```clojure
uses PanelLauncher from "std/behaviors/std-panel-launcher"
```

Entity: `PanelLauncherView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PanelLauncher` | `OPEN`, `CLOSE` | `OPEN`, `CLOSE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PanelLauncher` | `closeLabel` | `string` | Close button label |
| `PanelLauncher` | `contentTrait` | `trait` | What does the panel hold? |
| `PanelLauncher` | `icon` | `icon` | Button icon |
| `PanelLauncher` | `label` | `string` | Button label |
| `PanelLauncher` | `panelSlot` | `slot` | Where the panel opens |
| `PanelLauncher` | `title` | `string` | Panel title |

### `std-pricing`

side-by-side plan cards from a config list: plan name, price and billing period, a one-line summary, the included features, and a link action per plan; one plan can be highlighted as recommended with a badge. Optional heading and footnote. Clicking a plan's action follows its href and emits PLAN_SELECTED. Pick for pricing pages, subscription tiers and service packages.

```clojure
uses Pricing from "std/behaviors/std-pricing"
```

Entity: `PricingView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PricingRender` | `PLAN_CHOOSE` | `PLAN_SELECTED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PricingRender` | `edgeBottom` | `string` | Bottom edge |
| `PricingRender` | `edgeColor` | `string` | Edge fill |
| `PricingRender` | `edgeTop` | `string` | Top edge |
| `PricingRender` | `footnote` | `string` | Footnote |
| `PricingRender` | `heading` | `string` | Heading |
| `PricingRender` | `lede` | `string` | Supporting text |
| `PricingRender` | `plans` | `[PricingPlan]` | Plans |
| `PricingRender` | `reveal` | `string` | Reveal |
| `PricingRender` | `surface` | `string` | Surface |
| `PricingRender` | `texture` | `boolean` | Texture |

### `std-proof`

a marketing section that shows evidence: who uses it, what was made with it, who backs it. `proofLook` picks how: testimonials (portrait, quote, name and role in cards), portfolio (image-led case-study cards that link to the work), logos (a static row of client, sponsor, partner or technology logos), marquee (the same logos or wordmarks with icons gliding past in a continuous strip that pauses on hover and stands still for reduced motion) or badges (name chips, for technologies or certifications without logo images). One `entries` list feeds every look; the heading says what the items are. Carries the same band knobs as the other site sections. Pick for landing, product and campaign pages.

```clojure
uses Proof from "std/behaviors/std-proof"
```

Entity: `ProofView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ProofTestimonials` | `CARD_OPEN` | `CARD_OPENED` |
| `ProofPortfolio` | `CARD_OPEN` | `CARD_OPENED` |
| `ProofRender` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ProofTestimonials` | `alignment` | `string` | Heading alignment |
| `ProofTestimonials` | `columns` | `number` | Max columns |
| `ProofTestimonials` | `edgeBottom` | `string` | Bottom edge |
| `ProofTestimonials` | `edgeColor` | `string` | Edge fill |
| `ProofTestimonials` | `edgeTop` | `string` | Top edge |
| `ProofTestimonials` | `heading` | `string` | Heading |
| `ProofTestimonials` | `items` | `[std-card-grid::CardItem]` | Cards |
| `ProofTestimonials` | `lede` | `string` | Supporting text |
| `ProofTestimonials` | `look` | `string` | Card look |
| `ProofTestimonials` | `reveal` | `string` | Reveal |
| `ProofTestimonials` | `surface` | `string` | Surface |
| `ProofTestimonials` | `texture` | `boolean` | Texture |
| `ProofPortfolio` | `alignment` | `string` | Heading alignment |
| `ProofPortfolio` | `columns` | `number` | Max columns |
| `ProofPortfolio` | `edgeBottom` | `string` | Bottom edge |
| `ProofPortfolio` | `edgeColor` | `string` | Edge fill |
| `ProofPortfolio` | `edgeTop` | `string` | Top edge |
| `ProofPortfolio` | `heading` | `string` | Heading |
| `ProofPortfolio` | `items` | `[std-card-grid::CardItem]` | Cards |
| `ProofPortfolio` | `lede` | `string` | Supporting text |
| `ProofPortfolio` | `look` | `string` | Card look |
| `ProofPortfolio` | `reveal` | `string` | Reveal |
| `ProofPortfolio` | `surface` | `string` | Surface |
| `ProofPortfolio` | `texture` | `boolean` | Texture |
| `ProofRender` | `alignment` | `string` | Alignment |
| `ProofRender` | `columns` | `number` | Columns |
| `ProofRender` | `edgeBottom` | `string` | Bottom edge |
| `ProofRender` | `edgeColor` | `string` | Edge fill |
| `ProofRender` | `edgeTop` | `string` | Top edge |
| `ProofRender` | `entries` | `[ProofSectionItem]` | Items |
| `ProofRender` | `heading` | `string` | Heading |
| `ProofRender` | `lede` | `string` | Supporting text |
| `ProofRender` | `markContent` | `render-ui` | Logos and badges body |
| `ProofRender` | `markIcon` | `string` | Default mark icon |
| `ProofRender` | `marqueeClip` | `boolean` | Clip the marquee |
| `ProofRender` | `marqueeContent` | `render-ui` | Marquee body |
| `ProofRender` | `marqueeDirection` | `string` | Marquee direction |
| `ProofRender` | `marqueeLoop` | `boolean` | Loop the marquee |
| `ProofRender` | `marqueeSpeed` | `number` | Marquee speed |
| `ProofRender` | `proofLook` | `string` | Proof look |
| `ProofRender` | `surface` | `string` | Surface |
| `ProofRender` | `texture` | `boolean` | Texture |

### `std-prose`

a block of long-form text at a comfortable reading width: optional eyebrow, heading and meta line (date, author), then markdown body with headings, lists, links and code blocks. Supports right-to-left text, and can set the text on a solid panel over a patterned page. Pick for articles, blog posts, about and mission pages, policy text and install notes.

```clojure
uses Prose from "std/behaviors/std-prose"
```

Entity: `ProseView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ProseRender` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ProseRender` | `body` | `string` | Body |
| `ProseRender` | `direction` | `string` | Text direction |
| `ProseRender` | `eyebrow` | `string` | Eyebrow |
| `ProseRender` | `heading` | `string` | Heading |
| `ProseRender` | `headingLevel` | `string` | Heading level |
| `ProseRender` | `meta` | `string` | Meta line |
| `ProseRender` | `surface` | `string` | Surface |

### `std-quick-search`

a search box that suggests as the viewer types, for a top bar: the first suggestion opens the full results page for the typed text, the rest are records (each with a badge naming its kind, in the colour the app gives that kind) matched on the text. The records arrive from the app as QUICK_SEARCH_ROWS events, one per kind, after the box asks for them with QUICK_SEARCH_LOAD on the first text typed since it mounted (a page that is only looked at reads nothing); the box holds them, narrows them to the typed text and never reads app data itself. Typing navigates nowhere; picking a suggestion opens it, and Enter with no suggestion highlighted opens the results page for the typed text.

```clojure
uses QuickSearch from "std/behaviors/std-quick-search"
```

Entity: `QuickSearchData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `QuickSearch` | `QUICK_SEARCH_TYPED`, `QUICK_SEARCH_ROWS`, `QUICK_SEARCH_PAINT`, `QUICK_SEARCH_PICKED`, `QUICK_SEARCH_SUBMITTED` | `QUICK_SEARCH_LOAD`, `QUICK_SEARCH_PAINT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `QuickSearch` | `debounceMs` | `number` | Typing pause |
| `QuickSearch` | `enabled` | `boolean` | Suggest as the viewer types? |
| `QuickSearch` | `expandOnPhone` | `boolean` | Open full screen on a phone? |
| `QuickSearch` | `maxSuggestions` | `number` | Most record suggestions |
| `QuickSearch` | `placeholder` | `string` | Placeholder text |
| `QuickSearch` | `resultsLabel` | `string` | Results suggestion kind |
| `QuickSearch` | `resultsPath` | `string` | Results page path |

### `std-rating-review`

Airbnb / Amazon / Google Maps style review surface. Header with aggregate score + Write CTA, per-star distribution bars, working sort chips (recent / top rated / lowest), scrollable reviews list with author + stars + comment + helpful action. Topology = loading / viewing / composing / submitting / submitted / error.

```clojure
uses RatingReview from "std/behaviors/std-rating-review"
```

Entity: `Review` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RatingReviewBoard` | `ReviewsLoaded`, `ReviewsLoadFailed`, `ReviewSaved`, `ReviewSaveFailed`, `WRITE_REVIEW`, `CHANGE_SORT`, `MARK_HELPFUL`, `RATE_DRAFT`, `SUBMIT_REVIEW`, `CANCEL_REVIEW`, `RESTART` | `WRITE_REVIEW`, `RATE_DRAFT`, `SUBMIT_REVIEW`, `CANCEL_REVIEW`, `CHANGE_SORT`, `MARK_HELPFUL`, `RESTART`, `ReviewsLoaded`, `ReviewsLoadFailed`, `ReviewSaved`, `ReviewSaveFailed` |
| `RatingReviewSubmit` | `RATE_DRAFT`, `SUBMIT_REVIEW`, `CANCEL_REVIEW`, `ReviewSaved`, `ReviewSaveFailed`, `RESTART` | `RATE_DRAFT`, `SUBMIT_REVIEW`, `CANCEL_REVIEW`, `RESTART`, `ReviewSaved`, `ReviewSaveFailed` |
| `RatingReviewPageNav` | `OPEN_REVIEW_FORM` | `OPEN_REVIEW_FORM` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RatingReviewBoard` | `cancelLabel` | `string` | Cancel button |
| `RatingReviewBoard` | `cardLook` | `string` | Card look |
| `RatingReviewBoard` | `maxRows` | `number` | Most rows read |
| `RatingReviewBoard` | `reviewFields` | `[string]` | Review form fields |
| `RatingReviewBoard` | `sortOptions` | `[SortOption]` | Sort tabs |
| `RatingReviewBoard` | `starDistribution` | `[StarBucket]` | Star bars |
| `RatingReviewBoard` | `subjectTitle` | `string` | Subject title |
| `RatingReviewBoard` | `submitLabel` | `string` | Submit button |
| `RatingReviewBoard` | `writeLabel` | `string` | Write CTA |
| `RatingReviewSubmit` | `allowComment` | `boolean` | Allow comment |
| `RatingReviewSubmit` | `cancelLabel` | `string` | Cancel button |
| `RatingReviewSubmit` | `cardLook` | `string` | Card look |
| `RatingReviewSubmit` | `maxStars` | `number` | Max stars |
| `RatingReviewSubmit` | `submitLabel` | `string` | Submit button |
| `RatingReviewSubmit` | `title` | `string` | Form title |
| `RatingReviewPageNav` | `navSlot` | `slot` | Link slot |

### `std-record-detail`

single primitive: detail-panel. Owns the fetch-one-record state machine (loading → viewing → error, with RETRY), the record counterpart to std-browse's collection machine. Consumers configure fields/sections/actions and the title/subtitle/status bindings; the atom fetches by the id (or, for slug-routed records, the slug) carried on INIT and renders the panel. `detailLook` (panel default / slide-over / page / document) selects the render body, exactly as std-browse's browseLook selects a collection shape. The `document` look is for records whose shape IS a document (wiki page, note, article): the pure writing surface — a big inline-editable title with the rich-text body DIRECTLY beneath it, Edit/Done and the actions menu tucked into the header corner — where clicking the body drops a cursor in, every typing pause autosaves (CONTENT_SAVED, which the host persists QUIETLY — no refetch, or the editor unmounts mid-keystroke), and Done emits CONTENT_COMMITTED (the host refetches and snapshots version history on this one). Metadata never sits between the title and the words: compose the sibling RecordItemDetails trait beside the doc for a Gutenberg-style settings rail. A row minted blank by a document-first create arrives with draft=1 on INIT and opens straight in the editor. Pair with std-detail-layout for the back + breadcrumb chrome — that atom owns navigation, this one owns the record — exactly as a list page pairs std-browse with std-app-layout.

```clojure
uses RecordDetail from "std/behaviors/std-record-detail"
```

Entity: `RecordItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RecordItemDetail` | `OPEN_VIEW`, `RecordItemLoaded`, `RecordItemSlugLoaded`, `RecordItemLoadFailed`, `CONTENT_CHANGE`, `TITLE_COMMITTED`, `DONE_EDITING`, `CLOSE_VIEW`, `EDIT_CONTENT`, `RETRY` | `CRUMB_LABEL`, `RecordItemLoaded`, `RecordItemSlugLoaded`, `RecordItemLoadFailed`, `EDIT`, `DELETE`, `CONTENT_SAVED`, `CONTENT_COMMITTED`, `TITLE_COMMITTED`, `EDIT_CONTENT`, `DONE_EDITING` |
| `RecordItemDetails` | `SHOW_DETAILS`, `OPEN_DETAILS`, `CLOSE`, `META_CHANGE` | `META_SAVED`, `RELATION_OPEN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RecordItemDetail` | `actions` | `[RecordAction]` | What actions can users take on this record? |
| `RecordItemDetail` | `allowEdit` | `boolean` | Allow editing the document? |
| `RecordItemDetail` | `autosaveHint` | `string` | Autosave hint |
| `RecordItemDetail` | `avatarField` | `field` | Which field is the avatar? |
| `RecordItemDetail` | `bodyContent` | `render-ui` | Body content tree |
| `RecordItemDetail` | `closeEvent` | `event` | Which action closes the record? |
| `RecordItemDetail` | `contentField` | `field` | Which field holds the document body? |
| `RecordItemDetail` | `coverField` | `field` | Which field is the cover image? |
| `RecordItemDetail` | `detailLook` | `string` | Detail look |
| `RecordItemDetail` | `documentBodyContent` | `render-ui` | Document look body (reading) |
| `RecordItemDetail` | `documentEditingContent` | `render-ui` | Document look body (editing) |
| `RecordItemDetail` | `doneLabel` | `string` | Done button label |
| `RecordItemDetail` | `editLabel` | `string` | Edit button label |
| `RecordItemDetail` | `fields` | `[RecordFieldSpec]` | Which fields appear in the record panel? |
| `RecordItemDetail` | `iconField` | `field` | Which field is the document icon? |
| `RecordItemDetail` | `include` | `[string]` | Which relation fields to hydrate? |
| `RecordItemDetail` | `latitudeField` | `field` | Which field is the latitude? |
| `RecordItemDetail` | `lineItemColumns` | `[LineItemColumn]` | Which line-item columns? |
| `RecordItemDetail` | `lineItemsField` | `field` | Which relation holds the line items? |
| `RecordItemDetail` | `loadingContent` | `render-ui` | Loading placeholder |
| `RecordItemDetail` | `longitudeField` | `field` | Which field is the longitude? |
| `RecordItemDetail` | `maxInlineActions` | `number` | How many actions before collapsing? |
| `RecordItemDetail` | `maxRows` | `number` | Most rows per load |
| `RecordItemDetail` | `mediaField` | `field` | Which field holds the images? |
| `RecordItemDetail` | `modalBodyContent` | `render-ui` | Modal look body |
| `RecordItemDetail` | `namesCrumb` | `boolean` | Name the breadcrumb after the record? |
| `RecordItemDetail` | `openOn` | `string` | When does this surface load? |
| `RecordItemDetail` | `pageBodyContent` | `render-ui` | Page look body |
| `RecordItemDetail` | `placeholder` | `string` | Placeholder text |
| `RecordItemDetail` | `recordLook` | `string` | Record look |
| `RecordItemDetail` | `sections` | `[RecordSection]` | How should the fields be grouped? |
| `RecordItemDetail` | `showActions` | `boolean` | Show the action buttons? |
| `RecordItemDetail` | `slideOverBodyContent` | `render-ui` | Slide-over look body |
| `RecordItemDetail` | `slugField` | `field` | Which field is the address key? |
| `RecordItemDetail` | `stageField` | `field` | Which field is the lifecycle stage? |
| `RecordItemDetail` | `stages` | `[RecordStage]` | What is the lifecycle, in order? |
| `RecordItemDetail` | `subtitleEntity` | `entity` | Subtitle's related entity |
| `RecordItemDetail` | `subtitleField` | `field` | Which field is the subtitle? |
| `RecordItemDetail` | `subtitleRelatedField` | `field` | Related subtitle field |
| `RecordItemDetail` | `subtitleRelation` | `field` | Subtitle through a relation |
| `RecordItemDetail` | `tabs` | `[RecordTab]` | Which tabs follow the overview? |
| `RecordItemDetail` | `threadField` | `field` | Which relation holds the thread? |
| `RecordItemDetail` | `titleField` | `field` | Which field is the record's title? |
| `RecordItemDetail` | `titleFields` | `[field]` | Which fields make up the title, in order? |
| `RecordItemDetail` | `totals` | `[RecordFieldSpec]` | Which fields are the totals? |
| `RecordItemDetail` | `viewerRole` | `string` | Viewer's role |
| `RecordItemDetails` | `detailsContent` | `render-ui` | Details drawer content tree |
| `RecordItemDetails` | `detailsTitle` | `string` | Details drawer heading |
| `RecordItemDetails` | `metaFields` | `[MetaFieldSpec]` | Which metadata properties appear in the details drawer? |

### `std-recurrence`

recurring-rule definition + upcoming runs (Stripe Subscriptions / Cron Hub style). The viewing state shows a plain-English rule sentence and the next N dated runs as an agenda timeline. Per-run exception modal supports skip / reschedule. Topology = loading / defining_rule / viewing / awaiting_exception_decision / cancelled / error.

```clojure
uses Recurrence from "std/behaviors/std-recurrence"
```

Entity: `RecurrenceView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RecurrenceEditor` | `RecurrenceLoaded`, `RecurrenceLoadFailed`, `RecurrenceSaved`, `RecurrenceSaveFailed`, `EDIT_RULE`, `OPEN_EXCEPTION`, `CANCEL_SCHEDULE`, `SAVE_RULE`, `CANCEL_RULE`, `SKIP_OCCURRENCE`, `RESCHEDULE_OCCURRENCE`, `CLOSE_EXCEPTION`, `RESTART` | `EDIT_RULE`, `SAVE_RULE`, `CANCEL_RULE`, `OPEN_EXCEPTION`, `CLOSE_EXCEPTION`, `SKIP_OCCURRENCE`, `RESCHEDULE_OCCURRENCE`, `CANCEL_SCHEDULE`, `RESTART`, `RecurrenceLoaded`, `RecurrenceLoadFailed`, `RecurrenceSaved`, `RecurrenceSaveFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RecurrenceEditor` | `cardLook` | `string` | Card look |
| `RecurrenceEditor` | `formFields` | `[field]` | Rule fields |
| `RecurrenceEditor` | `itemActions` | `[ItemAction]` | Row actions |
| `RecurrenceEditor` | `timelineLook` | `string` | Timeline look |
| `RecurrenceEditor` | `title` | `string` | Section title |
| `RecurrenceEditor` | `viewerRole` | `string` | Viewer's role |

### `std-related`

Relation-rendering atom. INIT loads the full RelatedItem collection unfiltered (unchanged default). A consumer that wants the list scoped to one parent document sets `relationField` (the RelatedItem column that holds the parent key) and redirects its own "document opened" signal to SHOW_RELATED { key } in a `listens` override — the atom then fetches only rows whose relationField equals key. Each row is clickable: it emits SELECT_RELATED { id, name } for a parent molecule (e.g. std-related-master-detail) to drive a detail panel. Paired with std-browse via @trait.X this gives a one-line master-detail layout: hstack [ @trait.ParentList, @trait.ParentRelated ].

```clojure
uses Related from "std/behaviors/std-related"
```

Entity: `RelatedItem` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RelatedItemList` | `SHOW_RELATED`, `RelatedItemLoaded`, `RelatedItemLoadFailed`, `SELECT_RELATED`, `REFETCH_PAGE`, `RETRY` | `RelatedItemLoaded`, `RelatedItemLoadFailed`, `SELECT_RELATED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RelatedItemList` | `labelField` | `field` | Which field labels each related row? |
| `RelatedItemList` | `pageSize` | `number` | How many related rows to fetch per page? |
| `RelatedItemList` | `relationField` | `field` | Relation field |
| `RelatedItemList` | `tableLook` | `string` | Table look |
| `RelatedItemList` | `title` | `string` | Section title |

### `std-role-gate`

explicit role gate around ONE piece of UI. Renders its `content` trait only when `roles` is empty or lists the viewer's role; any other viewer gets nothing rendered. Wrap a single button, FAB or panel in it, bind `viewerRole` at the call site (e.g. `viewerRole: @user.role`), and list the roles that may see it.

```clojure
uses RoleGate from "std/behaviors/std-role-gate"
```

Entity: `RoleGateData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RoleGate` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RoleGate` | `content` | `trait` | Gated content |
| `RoleGate` | `roles` | `[string]` | Visible to roles |
| `RoleGate` | `viewerRole` | `string` | Viewer's role |

### `std-saved-search`

persisted query + alert subscription. Owns a SavedSearch entity (one row per saved query) and a single manage trait that lists saved searches in a data-grid, lets users toggle their alert subscription / rename the search / delete it, and persists each change.

```clojure
uses SavedSearch from "std/behaviors/std-saved-search"
```

Entity: `SavedSearch` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SavedSearchManage` | `SavedSearchLoaded`, `SavedSearchLoadFailed`, `REFETCH_PAGE`, `TOGGLE_ALERT`, `DELETE`, `TRACK_QUERY`, `TRACK_FILTERS`, `SAVE_CURRENT`, `EDIT`, `SavedSearchUpdated`, `SavedSearchDeleted`, `SavedSearchCreated`, `RENAME`, `CHANGE_FREQUENCY`, `SAVE`, `CANCEL` | `TOGGLE_ALERT`, `DELETE`, `EDIT`, `RENAME`, `CHANGE_FREQUENCY`, `SAVE`, `CANCEL`, `SavedSearchLoaded`, `SavedSearchLoadFailed`, `SavedSearchCreated`, `SavedSearchUpdated`, `SavedSearchDeleted` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SavedSearchManage` | `defaultSearchName` | `string` | Default saved-search name |
| `SavedSearchManage` | `itemActions` | `[ItemAction]` | Row actions |
| `SavedSearchManage` | `itemClickEvent` | `event` | Row click |
| `SavedSearchManage` | `pageSize` | `number` | How many saved searches to fetch per page? |
| `SavedSearchManage` | `tableLook` | `string` | Table look |
| `SavedSearchManage` | `title` | `string` | Section title |
| `SavedSearchManage` | `viewerRole` | `string` | Viewer's role |

### `std-scatter`

embeddable scatter / bubble chart atom. ITEMS_LOADED maps @payload.data into {x,y,label,size,color} points using configured fields (no aggregation step — distinct from std-graphs). Drop into a dashboard alongside std-stats / std-graphs for two-numeric correlation views.

```clojure
uses Scatter from "std/behaviors/std-scatter"
```

Entity: `ScatterRow` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ScatterItemPlot` | `ITEMS_LOADED` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ScatterItemPlot` | `colorField` | `field` | Color field |
| `ScatterItemPlot` | `drillEvent` | `event` | Drill event |
| `ScatterItemPlot` | `height` | `number` | Chart height |
| `ScatterItemPlot` | `labelField` | `field` | Label field |
| `ScatterItemPlot` | `rowEntity` | `entity` | Row entity |
| `ScatterItemPlot` | `sizeField` | `field` | Size field |
| `ScatterItemPlot` | `subtitle` | `string` | Subtitle |
| `ScatterItemPlot` | `title` | `string` | Title |
| `ScatterItemPlot` | `xField` | `field` | X-axis field |
| `ScatterItemPlot` | `yField` | `field` | Y-axis field |

### `std-scoped-list`

the rows that belong to one parent record, scoped at runtime. SET_SCOPE { value } (forward the parent's own loaded event, e.g. a detail page's `TaskDetailLoaded -> SET_SCOPE with { value: ?data.id }`) lists only the rows whose `scopeField` equals that value; the scope is kept, so a later INIT (a reload after a row is created, edited or removed) lists the same parent's rows again. Before a scope arrives the list shows every row, or with `whenUnscoped: nothing` its empty state. Rows render through data-list (fields, row actions filtered by viewerRole, click event, sortBy). Opt in where a list must follow a parent picked elsewhere on the page: the bound entity carries the scope as an @intrinsic field — std-browse stays the general list.

```clojure
uses ScopedList from "std/behaviors/std-scoped-list"
```

Entity: `ScopedListItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ScopedListBrowse` | `SET_SCOPE`, `ScopedListLoaded`, `ScopedListLoadFailed` | `ScopedListLoaded`, `ScopedListLoadFailed`, `VIEW`, `EDIT`, `DELETE`, `TOGGLE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ScopedListBrowse` | `emptyDescription` | `string` | Empty-state description |
| `ScopedListBrowse` | `emptyIcon` | `icon` | Empty-state icon |
| `ScopedListBrowse` | `emptyTitle` | `string` | Empty-state title |
| `ScopedListBrowse` | `fields` | `[ScopedListFieldSpec]` | Which fields does each row show? |
| `ScopedListBrowse` | `gap` | `string` | Gap between rows |
| `ScopedListBrowse` | `itemActions` | `[ItemAction]` | Row actions |
| `ScopedListBrowse` | `itemClickEvent` | `event` | Event a row click fires |
| `ScopedListBrowse` | `maxRows` | `number` | Most rows per load |
| `ScopedListBrowse` | `reorderEvent` | `event` | Event fired when a row is dragged |
| `ScopedListBrowse` | `scopeField` | `field` | Which field names the parent? |
| `ScopedListBrowse` | `sortBy` | `string` | Sort rows by |
| `ScopedListBrowse` | `sortDirection` | `string` | Sort direction |
| `ScopedListBrowse` | `viewerRole` | `string` | Viewer's role |
| `ScopedListBrowse` | `whenEmpty` | `string` | How does an empty list look? |
| `ScopedListBrowse` | `whenUnscoped` | `string` | What does the list show before a parent is picked? |

### `std-search`

single primitive: search-input. Owns a SearchResult runtime entity; SEARCH persists @payload.searchTerm (matching SearchInput's emit shape) so cross-trait listeners can route it into data atoms (Browse REFETCH_QUERY).

```clojure
uses Search from "std/behaviors/std-search"
```

Entity: `SearchResult` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SearchResultSearch` | `SEARCH` | `SEARCH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SearchResultSearch` | `event` | `event` | Search event |
| `SearchResultSearch` | `placeholder` | `string` | Placeholder text |

### `std-selection`

ui/core atom — std-selection (states: error, idle, loading, selected, selecting)

```clojure
uses Selection from "std/behaviors/std-selection"
```

Entity: `SelectableItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SelectableItemSelection` | `SelectableItemLoaded`, `SelectableItemLoadFailed`, `REFETCH_QUERY`, `SelectableItemRelatedLoaded`, `REFETCH_FILTER`, `REFETCH_PAGE`, `SELECT`, `CONFIRM_SELECTION`, `CLEAR`, `RETRY` | `SelectableItemRelatedLoaded`, `SelectableItemLoaded`, `SelectableItemLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SelectableItemSelection` | `bodySearch` | `boolean` | Show the pick-list's own search box? |
| `SelectableItemSelection` | `filterBarLook` | `string` | Filter bar look |
| `SelectableItemSelection` | `filters` | `[FilterSpec]` | Which filters should appear above the pick-list? |
| `SelectableItemSelection` | `itemActions` | `[ItemAction]` | Row actions |
| `SelectableItemSelection` | `itemClickEvent` | `event` | Row click |
| `SelectableItemSelection` | `pageSize` | `number` | How many candidates per page? |
| `SelectableItemSelection` | `relatedEntity` | `entity` | Related entity |
| `SelectableItemSelection` | `relatedMaxRows` | `number` | Related rows matched per search |
| `SelectableItemSelection` | `relatedSearchField` | `field` | Related search field |
| `SelectableItemSelection` | `searchField` | `field` | Which column does the search box match against? |
| `SelectableItemSelection` | `searchPlaceholder` | `string` | Search box placeholder text |
| `SelectableItemSelection` | `searchRelation` | `field` | Search through relation |
| `SelectableItemSelection` | `tableLook` | `string` | Table look |
| `SelectableItemSelection` | `viewerRole` | `string` | Viewer's role |

### `std-signature-capture`

a drawn-signature pad. The signer draws, clears, or submits; on submit the signature persists and the atom emits SignatureSubmitted. One job: capture a signature and report when done.

```clojure
uses SignatureCapture from "std/behaviors/std-signature-capture"
```

Entity: `Signature` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SignatureCapture` | `CHANGE`, `CLEAR`, `SUBMIT`, `SignatureSubmitted`, `SignatureSubmitFailed` | `CHANGE`, `SUBMIT`, `CLEAR`, `SignatureSubmitted`, `SignatureSubmitFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SignatureCapture` | `instructions` | `string` | Instructions |
| `SignatureCapture` | `title` | `string` | Pad title |

### `std-site-footer`

the footer at the bottom of a public site: brand name and tagline, columns of links, and a bottom row with the copyright line and legal links. Links follow `href` (in-app path, #anchor, or absolute URL) and each click emits FOOTER_LINK_CLICKED. Pick for marketing sites, docs portals and product websites.

```clojure
uses SiteFooter from "std/behaviors/std-site-footer"
```

Entity: `SiteFooterView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SiteFooterRender` | `FOOTER_LINK` | `FOOTER_LINK_CLICKED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SiteFooterRender` | `brandName` | `string` | Brand name |
| `SiteFooterRender` | `columns` | `[FooterColumn]` | Link columns |
| `SiteFooterRender` | `copyright` | `string` | Copyright line |
| `SiteFooterRender` | `edgeColor` | `string` | Edge fill |
| `SiteFooterRender` | `edgeTop` | `string` | Top edge |
| `SiteFooterRender` | `legalLinks` | `[FooterLink]` | Legal links |
| `SiteFooterRender` | `surface` | `string` | Surface |
| `SiteFooterRender` | `tagline` | `string` | Tagline |
| `SiteFooterRender` | `texture` | `boolean` | Texture |

### `std-site-header`

the top bar of a public website, kept at the top of the window while the page scrolls unless `sticky` is off: brand (logo + name, linking home when `homeHref` is set), navigation links with the current page marked (a link with children opens a dropdown), an optional light/dark toggle, an optional language picker (std-language-picker: the same page in each language, default language at the root and the others under /<code>/), and an optional call-to-action button. On small screens the links fold into a menu opened by a toggle, with child links indented under their parent and the call-to-action button at the bottom. Links follow `href` (in-app path, #anchor, or absolute URL); the header action and the small-screen menu links also emit NAV_CLICKED { href, label }. Pick for marketing sites, docs portals and product websites; for signed-in app chrome use std-app-layout.

```clojure
uses SiteHeader from "std/behaviors/std-site-header"
```

Entity: `SiteHeaderView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SiteHeaderRender` | `MENU_TOGGLE`, `NAV_LINK` | `NAV_CLICKED` |
| `SiteHeaderLanguages` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SiteHeaderRender` | `actionHref` | `string` | Header action link |
| `SiteHeaderRender` | `actionLabel` | `string` | Header action label |
| `SiteHeaderRender` | `brandName` | `string` | Brand name |
| `SiteHeaderRender` | `currentLanguage` | `string` | Current language |
| `SiteHeaderRender` | `currentPath` | `string` | Current page path |
| `SiteHeaderRender` | `headerContent` | `render-ui` | Header body |
| `SiteHeaderRender` | `homeHref` | `string` | Home link |
| `SiteHeaderRender` | `languages` | `[SiteLanguage]` | Languages |
| `SiteHeaderRender` | `links` | `[SiteHeaderNavLink]` | Navigation links |
| `SiteHeaderRender` | `logoSrc` | `string` | Logo image |
| `SiteHeaderRender` | `showThemeToggle` | `boolean` | Light/dark toggle |
| `SiteHeaderRender` | `sticky` | `boolean` | Stay at the top |
| `SiteHeaderLanguages` | `currentLanguage` | `string` | Current language |
| `SiteHeaderLanguages` | `languages` | `[std-language-picker::SiteLanguage]` | Languages |
| `SiteHeaderLanguages` | `pickerContent` | `render-ui` | Picker body |

### `std-slide-deck`

generic presentation atom. An ordered list of slide nodes (`config.slides`, any render tree or @trait) shown one at a time, with a previous/next arrow on either side, a dot strip and a k / n counter underneath, and NEXT / PREV events that step one slide through `config.slideCount` slides, for whatever the call site maps to them (a key map, a wheel or swipe gesture, a remote). A deck whose body is a canvas scene can also be driven by clicks on its drawables: the canvas sends PICK and `config.pickTargets` names the slide each drawable goes to. The cursor clamps at either end unless `loop` is on. Each visit mounts the slide fresh, so its own entry animations replay. Carries no content or visual style: a realization supplies the slides and restyles via `bodyContent`. The default body picks the slide inside a mapped-children lambda, which expands static slides only; a deck whose slides hold stateful traits (forms, live lists) overrides `bodyContent` with one `presence` per slide gated on `@entity.slideIndex`. Every move emits SLIDE_CHANGED for speaker notes, timers or analytics.

```clojure
uses SlideDeck from "std/behaviors/std-slide-deck"
```

Entity: `SlideDeck` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SlideDeckPresenter` | `GO_TO`, `NEXT`, `PREV`, `PICK` | `SLIDE_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SlideDeckPresenter` | `bodyContent` | `render-ui` | Body content tree |
| `SlideDeckPresenter` | `loop` | `boolean` | Loop |
| `SlideDeckPresenter` | `nextIcon` | `icon` | Next icon |
| `SlideDeckPresenter` | `paints` | `boolean` | Paints |
| `SlideDeckPresenter` | `pickTargets` | `Map<string,number>` | Slides by picked drawable |
| `SlideDeckPresenter` | `prevIcon` | `icon` | Previous icon |
| `SlideDeckPresenter` | `showArrows` | `boolean` | Show arrows |
| `SlideDeckPresenter` | `showProgress` | `boolean` | Show progress |
| `SlideDeckPresenter` | `slideCount` | `number` | Slide count for stepping |
| `SlideDeckPresenter` | `slides` | `[trait]` | Slides |
| `SlideDeckPresenter` | `stageMinHeight` | `string` | Stage height |
| `SlideDeckPresenter` | `startIndex` | `number` | Start slide |

### `std-stat-band`

a band of headline figures from a config list: each item a big value (a number or short text such as '99.9%', '3x' or 'Open source') over a short label, centered in a row that wraps on small screens, under an optional heading. Display only — for figures computed from data use std-stats. Pick for 'by the numbers' strips on landing, about and product pages.

```clojure
uses StatBand from "std/behaviors/std-stat-band"
```

Entity: `StatBandView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StatBandRender` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StatBandRender` | `edgeBottom` | `string` | Bottom edge |
| `StatBandRender` | `edgeColor` | `string` | Edge fill |
| `StatBandRender` | `edgeTop` | `string` | Top edge |
| `StatBandRender` | `heading` | `string` | Heading |
| `StatBandRender` | `items` | `[StatBandItem]` | Figures |
| `StatBandRender` | `reveal` | `string` | Reveal |
| `StatBandRender` | `surface` | `string` | Surface |
| `StatBandRender` | `texture` | `boolean` | Texture |

### `std-stats`

embeddable analytics-card atom. ITEMS_LOADED aggregates @payload.data per @config.metrics (count|sum|avg|min|max|variance|distinct — distinct counts the distinct non-empty values of the metric's distinctField — with optional where, baselineWhere (typed MetricWhere AND lists: = != < <= > >= against value/bound or another column via otherField, `in` over values, relative windows within / older-than / older-than-ms over days), format, icon, max, target, trend, trendPolarity, sparkline) and renders one stat-display per entry. Variance metrics compute actual - baseline using the `where` and `baselineWhere` row conditions and report the signed delta as trend. When ITEMS_LOADED carries baseline (the comparison period's rows), every other metric runs the same where and aggregation over them and reports value - baseline as trend, or the percent change when its trendFormat is percent (no trend over a zero baseline). clickEvent emits UI:{clickEvent} { metricLabel } when a card is clicked. Drop into a dashboard alongside std-browse / std-search / std-filter. `config.statsLook` switches the whole body between the default per-metric card grid ('cards'), a Stripe-dashboard KPI tile row ('kpi-tiles'), a single hero metric card ('hero-metric'), and a chart-first sparkline tile grid ('sparkline-row').

```clojure
uses Stats from "std/behaviors/std-stats"
```

Entity: `StatsRow` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StatsItemStats` | `ITEMS_LOADED` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StatsItemStats` | `bodyContent` | `render-ui` | Body content tree |
| `StatsItemStats` | `heroMetricBodyContent` | `render-ui` | Hero metric body content tree |
| `StatsItemStats` | `kpiTilesBodyContent` | `render-ui` | KPI tiles body content tree |
| `StatsItemStats` | `metricLabels` | `[string]` | Metric labels |
| `StatsItemStats` | `metrics` | `[MetricSpec]` | Metrics |
| `StatsItemStats` | `rowEntity` | `entity` | Row entity |
| `StatsItemStats` | `sparklineRowBodyContent` | `render-ui` | Sparkline row body content tree |
| `StatsItemStats` | `statLook` | `string` | Stat display look |
| `StatsItemStats` | `statsLook` | `string` | Stats look |
| `StatsItemStats` | `theme` | `string` | Theme |
| `StatsItemStats` | `title` | `string` | Section title |
| `StatsItemStats` | `viewPattern` | `pattern` | Render pattern |

### `std-status-board`

the generic operations board: a page header with the board's title, when it was read and a Refresh action, an optional strip of summary figures, a filter bar (search plus one chip per section with its count), then the rows grouped into sections, each row an accordion item whose header shows the status (icon, color and text), title, subtitle, meta and relative time, and whose body is the row's detail, asked for when the row first opens. The owning behavior reads the data and drives the board: BOARD_LOADING paints skeleton rows (or keeps the rows while a refresh runs), BOARD_SHOW answers the figures, sections and rows, BOARD_FAILED shows the error (a warning above the last rows when there are rows, an error with Retry when there are none), BOARD_DETAIL answers one row's detail (loading, ready with status items, a log or code block with its error lines, a link and action buttons, or failed); a pressed action button asks BOARD_ROW_ACTION { rowId, action } of the owner. A composer that shows the board on demand sends BOARD_OPEN when it brings the board into view, which asks for the first read once. The board asks with BOARD_LOAD (BOARD_OPEN's first read, the empty state's Load, loadOnInit), BOARD_REFRESH (Refresh, Retry) and BOARD_ROW_OPENED (a row opened with no ready detail). Tones are neutral, success, warning, danger and info.

```clojure
uses StatusBoard from "std/behaviors/std-status-board"
```

Entity: `StatusBoardView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StatusBoard` | `BOARD_OPEN`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `BOARD_LOADING`, `BOARD_SHOW`, `BOARD_FAILED`, `BOARD_DETAIL`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED`, `ROW_ACTION_CLICKED` | `BOARD_LOAD`, `BOARD_REFRESH`, `BOARD_ROW_OPENED`, `BOARD_ROW_ACTION`, `ROW_ACTION_CLICKED`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED` |
| `StatusBoardSampleOwner` | `SAMPLE_LOAD`, `SAMPLE_ROW` | `SAMPLE_SHOW`, `SAMPLE_DETAIL` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StatusBoard` | `bodyContent` | `render-ui` | Body content tree |
| `StatusBoard` | `emptyDescription` | `string` | Empty description |
| `StatusBoard` | `emptyTitle` | `string` | Empty title |
| `StatusBoard` | `errorTitle` | `string` | Read error title |
| `StatusBoard` | `icon` | `string` | Icon |
| `StatusBoard` | `idleDescription` | `string` | Idle description |
| `StatusBoard` | `idleTitle` | `string` | Idle title |
| `StatusBoard` | `linkLabel` | `string` | Row link label |
| `StatusBoard` | `loadOnInit` | `boolean` | Load when opened |
| `StatusBoard` | `searchPlaceholder` | `string` | Search placeholder |
| `StatusBoard` | `slot` | `slot` | Slot |
| `StatusBoard` | `title` | `string` | Title |

### `std-step-flow`

generic N-step sequential decision chain (Stripe Connect / TurboTax / Vercel deploy style). `config.steps` is an array of step definitions `{ key, label, description, icon, allowedRoles?: [string] }`; the trait projects the current step into a prominent body card and a `wizard-progress` stepper bar at the top. When a step declares `allowedRoles`, only users whose `@user.role` is in that list can advance through it. One primary button ADVANCEs along the chain; at the last step the same button finalizes (label/icon/variant swap via entity binding, state routed via guard). REJECT/ESCALATE terminate. Topology = loading / running / approved / rejected / escalated / error.

```clojure
uses StepFlow from "std/behaviors/std-step-flow"
```

Entity: `StepFlowView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StepFlowReview` | `StepItemsLoaded`, `StepItemsLoadFailed`, `StepItemsSaved`, `StepItemsSaveFailed`, `ADVANCE`, `BACK`, `REJECT`, `ESCALATE`, `RESTART` | `ADVANCE`, `BACK`, `REJECT`, `ESCALATE`, `RESTART`, `StepItemsLoaded`, `StepItemsLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StepFlowReview` | `backLabel` | `string` | Back label |
| `StepFlowReview` | `bodyContent` | `render-ui` | Body content tree |
| `StepFlowReview` | `cardLook` | `string` | Card look |
| `StepFlowReview` | `checkRoles` | `boolean` | Check step roles |
| `StepFlowReview` | `completedText` | `string` | Completed text |
| `StepFlowReview` | `continueLabel` | `string` | Continue label |
| `StepFlowReview` | `escalateLabel` | `string` | Escalate label |
| `StepFlowReview` | `escalatedText` | `string` | Escalated text |
| `StepFlowReview` | `finishLabel` | `string` | Finish label |
| `StepFlowReview` | `maxRows` | `number` | Most rows per load |
| `StepFlowReview` | `rejectLabel` | `string` | Reject label |
| `StepFlowReview` | `restartLabel` | `string` | Restart label |
| `StepFlowReview` | `stepDescriptions` | `[string]` | Step descriptions |
| `StepFlowReview` | `stepLabels` | `[string]` | Step labels |
| `StepFlowReview` | `steps` | `[StepSpec]` | Steps |
| `StepFlowReview` | `title` | `string` | Flow title |

### `std-steps`

a numbered 'how it works' sequence from a config list: a numbered marker (or icon), a title and a short description per step, laid out as a row of columns or a vertical list, under an optional heading. Display only — for an interactive stepper use std-step-flow or std-wizard. Pick for onboarding explainers, process overviews and learning paths.

```clojure
uses Steps from "std/behaviors/std-steps"
```

Entity: `StepsView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StepsRender` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StepsRender` | `alignment` | `string` | Heading alignment |
| `StepsRender` | `edgeBottom` | `string` | Bottom edge |
| `StepsRender` | `edgeColor` | `string` | Edge fill |
| `StepsRender` | `edgeTop` | `string` | Top edge |
| `StepsRender` | `heading` | `string` | Heading |
| `StepsRender` | `layout` | `string` | Layout |
| `StepsRender` | `lede` | `string` | Supporting text |
| `StepsRender` | `reveal` | `string` | Reveal |
| `StepsRender` | `steps` | `[StepItem]` | Steps |
| `StepsRender` | `surface` | `string` | Surface |
| `StepsRender` | `texture` | `boolean` | Texture |

### `std-syntax-tokens`

syntax coloring as data. Each language in config is an ordered list of rules { tone, pattern } (a regex of the shared dialect, matched line by line with str/find-pattern). TOKENIZE { editorId, language, text } answers DECORATE { editorId, source: "syntax", ranges }: every match of every rule, the earlier rule claiming its range first, so a later rule never paints inside a range an earlier one claimed (a keyword inside a comment or string stays the comment's or string's). Ranges come back in text order, each { id: syntax-<row>-<col>, fromRow, fromCol, toRow, toCol, tone, label }. A language with no rules, or a rule whose pattern is outside the dialect, paints nothing. Tones are the editor surface's color roles (keyword, string, comment, number, type, function, operator, punctuation, variable). The default rules color .lolo.

```clojure
uses SyntaxTokens from "std/behaviors/std-syntax-tokens"
```

Entity: `SyntaxRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SyntaxTokens` | `TOKENIZE` | `DECORATE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SyntaxTokens` | `languages` | `Map<string,[TokenRule]>` | Language rules |

### `std-tabs`

embeddable tab-navigation atom. Renders a tabs strip from @config.tabs ([{id, label, icon?, badge?, content?}]); clicking a tab updates @entity.activeTab so only the matching @trait.X content shows. Events remap at the call site for routing, persistence, analytics.

```clojure
uses Tabs from "std/behaviors/std-tabs"
```

Entity: `TabsItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TabsItemTabs` | `TAB_CHANGED` | `TAB_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TabsItemTabs` | `bodyContent` | `render-ui` | Body content tree |
| `TabsItemTabs` | `defaultTab` | `string` | Default tab |
| `TabsItemTabs` | `orientation` | `string` | Orientation |
| `TabsItemTabs` | `tabs` | `[TabSpec]` | Tabs |
| `TabsItemTabs` | `variant` | `string` | Tab style |

### `std-tag-strip`

inline tag editing ON the document surface: the record's tags render as removable chips with a type-to-add input (a typed name that matches an existing tag attaches it; an unknown name is created in the shared taxonomy first), plus one-click chips for every existing tag not yet attached. Emits TAGS_CHANGED { id, tagIds } — the host organism routes it into its persistor's update; the document's refetch re-scopes the strip. Binds any record carrying a tagIds relation array; the tag store is the shared `tags` collection (std-tag-taxonomy's).

```clojure
uses TagStrip from "std/behaviors/std-tag-strip"
```

Entity: `StripTag` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TagStrip` | `TagStripOptions`, `TagStripLoadFailed`, `SHOW_TAG_STRIP`, `ADD_TAG`, `REMOVE_TAG`, `TagStripTagCreated`, `TagStripAddOptions`, `TagStripRemoveOptions` | `TAGS_CHANGED`, `ADD_TAG`, `REMOVE_TAG`, `TagStripOptions`, `TagStripAddOptions`, `TagStripRemoveOptions`, `TagStripTagCreated`, `TagStripLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TagStrip` | `helperText` | `string` | Helper text |
| `TagStrip` | `maxRows` | `number` | Tag store cap |
| `TagStrip` | `placeholder` | `string` | Input placeholder |
| `TagStrip` | `readOnly` | `boolean` | Read-only? |
| `TagStrip` | `title` | `string` | Strip caption |

### `std-tag-taxonomy`

hierarchical category tag tree (parent/child). TagBrowse fetches root-level Tag rows (parentId = "") on INIT and renders the active level via data-grid; SELECT_TAG drills into the chosen tag's children by fetching rows whose parentId matches it, binding @entity.id to that parent so the level is remembered; SHOW_ROOT resets back to the root level, surfaced as a back affordance while drilled in. Flat taxonomies (all parentId "") render exactly one level, unchanged. TagSelected is emitted on selection for consumers to filter content by tag.

```clojure
uses TagTaxonomy from "std/behaviors/std-tag-taxonomy"
```

Entity: `Tag` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TagBrowse` | `LEVEL_RELOAD`, `TagLoaded`, `TagLoadFailed`, `REFETCH_PAGE`, `SELECT_TAG`, `SHOW_ROOT`, `NEW_TAG`, `COMMIT_TAG`, `CANCEL_TAG`, `CLOSE`, `TagCreated`, `TagCreateFailed`, `TagSelected` | `SELECT_TAG`, `TagLoaded`, `TagLoadFailed`, `TagSelected`, `COMMIT_TAG`, `CANCEL_TAG`, `LEVEL_RELOAD`, `TagCreated`, `TagCreateFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TagBrowse` | `allowEdit` | `boolean` | Allow editing |
| `TagBrowse` | `createLabel` | `string` | Create-button label |
| `TagBrowse` | `pageSize` | `number` | How many tags per page? |
| `TagBrowse` | `rootLabel` | `string` | Back-to-root label |
| `TagBrowse` | `tableLook` | `string` | Table look |
| `TagBrowse` | `title` | `string` | Section title |

### `std-text-buffer`

UI substrate: one editable text buffer run on the kernel — lines, a row/column cursor with a sticky goal column, the closed motion vocabulary (left right up down word-forward word-back word-end line-start line-end first-nonblank doc-start doc-end paragraph-forward paragraph-back match-bracket line selection), the operators (delete yank change replace toggle-case indent dedent put put-before join undo redo), registers (unnamed, 0 for yanks, 1 for deletes, a-z, A-Z appending, _ discarding), marks, regex search (the shared dialect, str/find-pattern) with wraparound, and decoration ranges painted by the renderer. It listens to the std-modal-editor vocabulary (MOTION / OPERATE / INSERT_TEXT / SET_MODE) so any modal flavor drives it, and to TYPE / BACKSPACE from the editor surface while inserting. Each normal-mode command is one undo step: an operator opens a step that the INSERT_TEXT or insert session it starts joins, and a plain motion closes it. Renderers only paint lines, the cursor, the visual anchor and decorations; no editing semantics live in a host.

```clojure
uses TextBuffer from "std/behaviors/std-text-buffer"
```

Entity: `TextBuffer` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Buffer` | `LOAD_TEXT`, `SNAPSHOT`, `RESTORE`, `SAVED`, `SET_MODE`, `TYPE`, `INSERT_TEXT`, `INSERT_AT`, `BACKSPACE`, `MOTION`, `MOVED`, `OPERATE`, `APPLY`, `REGISTER_WRITE`, `SELECT_REGISTER`, `MARK_SET`, `MARK_JUMP`, `SEARCH`, `SEARCH_NEXT`, `FIND`, `DECORATE`, `CLEAR_DECORATIONS`, `POPOVER`, `CLOSE_POPOVER`, `CURSOR_SET`, `CURSOR_MOVED`, `PAINT`, `BUFFER_EDITED` | `BUFFER_EDITED`, `CURSOR_MOVED`, `BUFFER_STATE`, `PAINT`, `MARK_JUMP`, `KEY`, `EDITOR_HOVER`, `SEARCH_RESULT`, `MOTION`, `MOVED`, `APPLY`, `INSERT_AT`, `REGISTER_WRITE`, `FIND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Buffer` | `headless` | `boolean` | Headless |
| `Buffer` | `highlightSearch` | `boolean` | Highlight search |
| `Buffer` | `hoverEvent` | `string` | Hover event |
| `Buffer` | `indentUnit` | `string` | Indent unit |
| `Buffer` | `keyEvent` | `string` | Key event |
| `Buffer` | `pointerEvent` | `string` | Pointer event |
| `Buffer` | `relativeLineNumbers` | `boolean` | Relative line numbers |
| `Buffer` | `slot` | `slot` | Slot |
| `Buffer` | `undoLevels` | `number` | Undo levels |

### `std-theme-picker`

the viewer's theme switcher: a select listing the themes the app offers, the one in effect selected. Picking one runs theme/set where the pick happens, in the viewer's browser, so @currentTheme of every orbital, an orbital's own theme included, becomes that key and the whole app repaints at once; the empty entry (the default label) runs theme/clear and the declared themes apply again. A key the program does not declare (the app's theme, an orbital's theme or the app's themes list) is refused with undeclared-theme and the reason is shown under the select. The kernel holds the pick for the viewer's session. With keep on, it is also kept in the bound ThemePick entity, one row per viewer (id the viewer's @user.id), and bound again when the picker mounts; an importing orbital that wants it kept beyond the session turns keep on and retags the entity, for example [persistent: theme_picks]. Compose ThemePicker once per page, in the slot where the select belongs.

```clojure
uses ThemePicker from "std/behaviors/std-theme-picker"
```

Entity: `ThemePick` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ThemePicker` | `PICKS_READ`, `PICKS_UNREAD`, `THEME_PICKED`, `THEME_BOUND`, `THEME_CLEARED`, `THEME_REFUSED`, `PICK_KEPT`, `PICK_UNKEPT` | `THEME_CHOSEN` |
| `ThemeRestore` | `RESTORE_WANTED`, `RESTORE_READ`, `RESTORE_UNREAD`, `RESTORE_BOUND`, `RESTORE_REFUSED` | `THEME_CHOSEN`, `THEME_RESTORE_FAILED` |
| `ThemeLocal` | `LOCAL_READ`, `LOCAL_UNREAD`, `LOCAL_BOUND`, `LOCAL_REFUSED`, `THEME_CHOSEN`, `LOCAL_KEPT`, `LOCAL_UNKEPT` | `THEME_RESTORE_FAILED`, `THEME_LOCAL_MISSING` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ThemePicker` | `defaultLabel` | `string` | Default entry |
| `ThemePicker` | `keep` | `boolean` | Keep the pick |
| `ThemePicker` | `label` | `string` | Label |
| `ThemePicker` | `pickerContent` | `render-ui` | Picker body |
| `ThemePicker` | `slot` | `slot` | Slot |
| `ThemePicker` | `themes` | `[ThemeChoiceOption]` | Themes |
| `ThemeLocal` | `store` | `string` | Store |

### `std-theme-resolve`

theme preset lookup and precedence (twin of orbital-core base theme.rs). THEME_KEYS lists the data-theme keys a preset set defines (base-light when the base tokens declare anything, base-dark when a dark variant exists; sorted in keys). THEME_RESOLVE picks the orbital theme over the app theme over the minimalist default, splits a base-light or base-dark key (a bare base is light), lets a requested mode override the key suffix, and answers the key, base, mode, whether the base preset is held and whether its dark variant merges (the merge itself is std-canvas-theme CANVAS_THEME_PRESET for the canvas axes). An unknown base keeps the key as given with no tokens; a default whose preset is missing keeps the fixed minimalist-light key. THEME_CARRY names the presets a program carries: every referenced base, every switched-to base and the default, each once, sorted, only those the preset set holds.

```clojure
uses ThemeResolve from "std/behaviors/std-theme-resolve"
```

Entity: `ThemeResolveRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ThemeResolve` | `THEME_KEYS`, `THEME_RESOLVE`, `THEME_MERGE`, `THEME_CSS_VARS`, `THEME_CARRY` | `THEME_KEYS_RESULT`, `THEME_RESOLVED`, `THEME_MERGED`, `THEME_CSS_VARS_RESULT`, `THEME_CARRIED` |

### `std-thread`

forum-style nested replies with collapse. Owns ThreadPost (persistent). INIT fetches, scoped by @config.threadRootId when set (blank = every root, the default). The list holds top-level posts, each with its replies nested (one level). REPLY persists a child post under @payload.parentId in the same thread root, stamped with the real @user identity, and adds it to the parent's replies and replyCount. A consumer that mounts this as page comments forwards its own document-opened signal to SET_THREAD_ROOT { rootId }, which stamps @entity.replyRootId (scratch — the persisted threadRootId column is written only by the reply persist create) and refetches filtered by the payload; a plain INIT re-entry now also falls back through @entity.replyRootId before @config.threadRootId, so it stays scoped to the last SET_THREAD_ROOT instead of re-widening — only the after-create/after-select refetches still scope directly off their own event payload. Layer 3 variants override `bodyContent` to deliver chat-bubble, email-threaded, or linear-comments UX while inheriting the same trait, state machine, emits, and listens. A non-empty sectionTitle switches the default bodyContent into titled-comments mode: header + post list + a standalone composer button (without it an empty thread has no REPLY emitter at all — the affordance only existed per-row).

```clojure
uses Thread from "std/behaviors/std-thread"
```

Entity: `ThreadPost` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ThreadPostBrowse` | `ThreadPostLoaded`, `ThreadPostLoadFailed`, `SET_THREAD_ROOT`, `REFETCH_PAGE`, `REPLY`, `ThreadPostCreated`, `ReplyParentLoaded`, `ReplyParentLoadFailed`, `ReplyParentUpdated`, `SELECT`, `EDIT_REPLY`, `SUBMIT_REPLY`, `CANCEL_REPLY`, `ThreadPostCreateFailed` | `SELECT`, `REPLY`, `EDIT_REPLY`, `SUBMIT_REPLY`, `CANCEL_REPLY`, `ThreadPostLoaded`, `ThreadPostLoadFailed`, `ThreadPostCreated`, `ReplyParentLoaded`, `ReplyParentUpdated`, `ReplyParentLoadFailed`, `ThreadPostCreateFailed` |
| `ThreadReplyButton` | none | `REPLY` |
| `ThreadReplyGate` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ThreadPostBrowse` | `authorAvatarUrl` | `string` | Author picture |
| `ThreadPostBrowse` | `bodyContent` | `render-ui` | Body content tree |
| `ThreadPostBrowse` | `composerLabel` | `string` | composerLabel |
| `ThreadPostBrowse` | `inlineComposer` | `boolean` | inlineComposer |
| `ThreadPostBrowse` | `itemActions` | `[ItemAction]` | Row actions |
| `ThreadPostBrowse` | `pageSize` | `number` | How many thread post rows to fetch per page? |
| `ThreadPostBrowse` | `replyRoles` | `[string]` | Roles that can reply |
| `ThreadPostBrowse` | `rootIsTask` | `boolean` | Thread root is a task |
| `ThreadPostBrowse` | `sectionTitle` | `string` | sectionTitle |
| `ThreadPostBrowse` | `tableLook` | `string` | Table look |
| `ThreadPostBrowse` | `threadRootId` | `string` | Root post id |
| `ThreadPostBrowse` | `viewerRole` | `string` | Viewer's role |
| `ThreadReplyButton` | `action` | `event` | Action |
| `ThreadReplyButton` | `actionPayload` | `ReplyPayload` | Action Payload |
| `ThreadReplyButton` | `ariaBusy` | `boolean` | Aria-busy |
| `ThreadReplyButton` | `ariaCurrent` | `string` | Aria-current |
| `ThreadReplyButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `ThreadReplyButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ThreadReplyButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `ThreadReplyButton` | `ariaLabel` | `string` | Aria-label |
| `ThreadReplyButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ThreadReplyButton` | `ariaLive` | `string` | Aria-live |
| `ThreadReplyButton` | `ariaPressed` | `string` | Aria-pressed |
| `ThreadReplyButton` | `ariaSelected` | `boolean` | Aria-selected |
| `ThreadReplyButton` | `className` | `string` | Class Name |
| `ThreadReplyButton` | `dir` | `string` | Dir |
| `ThreadReplyButton` | `disabled` | `boolean` | Disabled |
| `ThreadReplyButton` | `enter` | `string` | Enter |
| `ThreadReplyButton` | `enterDelay` | `number` | Enter Delay |
| `ThreadReplyButton` | `href` | `string` | Href |
| `ThreadReplyButton` | `htmlType` | `string` | HTML Type |
| `ThreadReplyButton` | `icon` | `icon` | Icon |
| `ThreadReplyButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `ThreadReplyButton` | `iconRight` | `icon` | Icon Right |
| `ThreadReplyButton` | `isLoading` | `boolean` | Is Loading |
| `ThreadReplyButton` | `label` | `string` | Label |
| `ThreadReplyButton` | `lang` | `string` | Lang |
| `ThreadReplyButton` | `leftIcon` | `icon` | Left Icon |
| `ThreadReplyButton` | `rightIcon` | `icon` | Right Icon |
| `ThreadReplyButton` | `role` | `string` | Role |
| `ThreadReplyButton` | `size` | `string` | Size |
| `ThreadReplyButton` | `skeleton` | `string` | Skeleton |
| `ThreadReplyButton` | `tabIndex` | `number` | Tab Index |
| `ThreadReplyButton` | `variant` | `string` | Variant |
| `ThreadReplyGate` | `content` | `trait` | Gated content |
| `ThreadReplyGate` | `roles` | `[string]` | Visible to roles |
| `ThreadReplyGate` | `viewerRole` | `string` | Viewer's role |

### `std-tree`

generic hierarchical node browser. Fetches a flat TreeNode collection and renders it through file-tree's flat `items` mode (parentId-nested at render time by the component, not the .lolo); OPEN_NODE is the external handoff for a selected node's id. Rebindable: pass `fields` at the call site to retarget it at any parent-pointer entity (categories, org units, comment threads). Search/filter are wired (REFETCH_QUERY/REFETCH_FILTER re-fetch the flat node set server-side). `look: rail` renders the compact sidebar-navigation form (slim caption, nav-styled rows) for mounting in an app layout's sidebarTrait; SET_CURRENT marks the open record so the row highlights and its ancestors auto-expand; `childAction: true` renders a hover plus-affordance per row emitting CHILD_REQUESTED { parentId } for the host's create-draft writer; pagination is deliberately NOT offered — a hierarchy is not a paged list, and paging a flat node set would sever children from parents that fell on another page.

```clojure
uses Tree from "std/behaviors/std-tree"
```

Entity: `TreeNode` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TreeBrowse` | `SET_CURRENT`, `TreeNodeLoaded`, `TreeNodeLoadFailed`, `REFETCH_QUERY`, `REFETCH_FILTER`, `OPEN_NODE`, `ADD_CHILD`, `RETRY` | `OPEN_NODE`, `CHILD_REQUESTED`, `TreeNodeLoaded`, `TreeNodeLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TreeBrowse` | `bodySearch` | `boolean` | Show the tree's own search box? |
| `TreeBrowse` | `childAction` | `boolean` | Row + affordance? |
| `TreeBrowse` | `childActionLabel` | `string` | Row + tooltip |
| `TreeBrowse` | `filterBarLook` | `string` | Filter bar look |
| `TreeBrowse` | `filters` | `[FilterSpec]` | Which filters should appear above the tree? |
| `TreeBrowse` | `iconField` | `field` | Icon column |
| `TreeBrowse` | `initialFilterField` | `field` | Which field does the first load filter on? |
| `TreeBrowse` | `initialFilterValue` | `string` | What value does the first load filter for? |
| `TreeBrowse` | `labelField` | `field` | Label column |
| `TreeBrowse` | `look` | `string` | Tree look |
| `TreeBrowse` | `maxRows` | `number` | Nodes loaded at most |
| `TreeBrowse` | `parentField` | `field` | Parent column |
| `TreeBrowse` | `searchPlaceholder` | `string` | Search box placeholder text |
| `TreeBrowse` | `title` | `string` | Section title |

### `std-version-history`

wiki/CMS revision history with diff + rollback. Browses revisions; opens detail in `viewing_single`; compares the opened revision with the newest in `comparing`; Rollback emits RevisionRolledBack { row } for the consumer to restore onto its source document. `RevisionManage` is a rebindable single-entity trait: a consumer rebinds it to its own entity via `linkedEntity`. `config.scopeField` names the Revision field holding the parent document id; a page-mounted `{id}` route param scopes INIT's own fetch, and a consumer forwards SHOW_HISTORY { key } (via a `listens` override) to rescope the feed to one document — unset scopeField (default) or no id keeps today's unfiltered global feed. Rollback and retry refetches stay scoped.

```clojure
uses VersionHistory from "std/behaviors/std-version-history"
```

Entity: `Revision` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RevisionManage` | `RevisionLoaded`, `RevisionLoadFailed`, `SHOW_HISTORY`, `REFETCH_PAGE`, `OPEN_REVISION`, `ROLLBACK`, `CLOSE_VIEW`, `COMPARE` | `OPEN_REVISION`, `CLOSE_VIEW`, `COMPARE`, `ROLLBACK`, `RevisionLoaded`, `RevisionLoadFailed`, `RevisionRolledBack` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RevisionManage` | `itemActions` | `[ItemAction]` | Row actions |
| `RevisionManage` | `itemClickEvent` | `event` | Row click |
| `RevisionManage` | `pageSize` | `number` | How many revisions to fetch per page? |
| `RevisionManage` | `scopeField` | `field` | Scope field |
| `RevisionManage` | `statLook` | `string` | Stat display look |
| `RevisionManage` | `tableLook` | `string` | Table look |
| `RevisionManage` | `title` | `string` | Section title |
| `RevisionManage` | `viewerRole` | `string` | Viewer's role |

### `std-vote`

forum-style up/down vote tally with single-vote-per-user constraint. Owns a Vote entity, rebindable so a host orbital can target its own entity in place of Vote. VOTE carries the targetId being voted on and persists it plus the new direction onto that row (toggling to none when re-clicking the active arrow), emitting VoteCasted -> external so sibling traits can react. SET_VOTE_TARGET rebinds the trait to a new targetId and refetches scoped to it, mirroring std-browse's REFETCH_FILTER.

```clojure
uses Vote from "std/behaviors/std-vote"
```

Entity: `Vote` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `VoteCast` | `VoteLoaded`, `VoteLoadFailed`, `VOTE`, `SET_VOTE_TARGET`, `VoteCasted`, `VoteCastFailed` | `VOTE`, `VoteLoaded`, `VoteLoadFailed`, `VoteCasted`, `VoteCastFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `VoteCast` | `maxRows` | `number` | Vote rows read per load |

### `std-voter-vote`

an up/down vote stack that stores one row per voter and target. The row id is the voter's id, a colon, then the target id, so a voter holds at most one vote per target. SET_VOTE_TARGET names the target and reads this voter's own row by id: a stored row shows its direction, and no row yet shows the neutral stack. VOTE toggles (clicking the active direction clears it to none) and writes with an update; when the update answers not-found the first vote creates the row, and any other failure shows the error and writes nothing. VoteCasted -> external fires after either write so sibling traits can react. Voters who are not signed in all share the id prefix `anonymous`, so they share one row per target; compose it behind sign-in when each visitor needs a vote of their own. For a vote kept on the voted item itself, use std-vote.

```clojure
uses VoterVote from "std/behaviors/std-voter-vote"
```

Entity: `VoterVoteRow` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `VoterVote` | `SET_VOTE_TARGET`, `VoterVoteLoaded`, `VoterVoteLoadFailed`, `VOTE`, `VoteCasted`, `VoterVoteRowMissed`, `VoteCastFailed` | `VOTE`, `VoterVoteLoaded`, `VoterVoteLoadFailed`, `VoteCasted`, `VoterVoteRowMissed`, `VoteCastFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `VoterVote` | `label` | `string` | Stack label |

### `std-wizard`

the one step-by-step machine of the standard library. The `steps` knob lists the steps in order, one per screen: each has an id, a title, a description, an icon and a kind: info (text and a continue button), choice (pick one of the options; the answer is its value), multi (pick several; the answer is the chosen values joined by a comma), text (free text), slot (the composer's trait, the slotContent knob, shows inside the step frame; the primary button emits WIZARD_SLOT_CONTINUE and the composer answers with WIZARD_SLOT_ANSWER, enabling the button with WIZARD_SLOT_READY) or form (the step's `fields` are edited with a form-section over the wizard's entity). A step may be optional and skipped. Back, Continue or Finish and Skip move between steps; a required step with no answer shows requiredText and stays. The frame draws the heading, the progress strip, the step card and the buttons; every word a person reads is a knob. Topology = loading / stepping / finished. The wizard owns its state in its own runtime entity and knows nothing about members, records or persistence: it emits what happened and takes inputs. WIZARD_STEP { stepId, answers } is emitted whenever a step is shown, WIZARD_ANSWERED { stepId, value, answers } when an answer is given, WIZARD_DONE { answers } when the last step is answered, WIZARD_SLOT_CONTINUE { stepId } for a slot step's primary button, WIZARD_BACK { stepId } when the person goes back, WIZARD_RESTARTED { stepId } after a restart, WIZARD_CANCELLED { reason } when cancelled and WIZARD_EMPTY when there is no step to show. WIZARD_COMMIT { stepId, answers, done, didAnswer, answeredStep, answeredValue } is emitted with every change of position or answers, after the wizard has already moved (it is optimistic), so a composer can keep the position. Inputs: WIZARD_POSITION { stepId, answers, finished, problem } sets the position and the answers (a composer resumes the wizard with it; with awaitPosition on, the wizard shows loadingContent until the first one), WIZARD_REJECT { error } undoes the last change and shows the message, WIZARD_SLOT_ANSWER, WIZARD_SLOT_READY, WIZARD_OPTIONS { stepId, options } (replaces the options of a choice or multi step at run time) and WIZARD_RESTART (back to the first step, keeping the answers). Changed in 4.0.0: the old fetch of WizardView rows on mount and persist of them on finish are gone, replaced by WIZARD_DONE carrying the answers; steps use id and title instead of key and label; the Next and Submit knobs are continueLabel and finishLabel; completed and cancelled are one finished state. Distinct from std-step-flow (approval-decision): the wizard collects answers one step at a time. std-onboarding composes this trait for a per-member resumable first-run flow.

```clojure
uses Wizard from "std/behaviors/std-wizard"
```

Entity: `WizardView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WizardEmptySlot` | none | none |
| `WizardFlow` | `WIZARD_POSITION`, `WIZARD_SLOT_ANSWER`, `WIZARD_SLOT_READY`, `WIZARD_RESTART`, `WIZARD_REJECT`, `WIZARD_OPTIONS`, `WIZARD_TOGGLE`, `WIZARD_PICK`, `WIZARD_TYPED`, `WIZARD_ADVANCE`, `WIZARD_SLOT_PRESS`, `WIZARD_BACK_PRESS`, `WIZARD_CANCEL` | `WIZARD_STEP`, `WIZARD_ANSWERED`, `WIZARD_DONE`, `WIZARD_SLOT_CONTINUE`, `WIZARD_BACK`, `WIZARD_RESTARTED`, `WIZARD_CANCELLED`, `WIZARD_EMPTY`, `WIZARD_COMMIT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WizardFlow` | `allowCancel` | `boolean` | Allow cancel |
| `WizardFlow` | `awaitPosition` | `boolean` | Wait for a position |
| `WizardFlow` | `backLabel` | `string` | Back label |
| `WizardFlow` | `cancelLabel` | `string` | Cancel label |
| `WizardFlow` | `cancelledContent` | `render-ui` | Cancelled body |
| `WizardFlow` | `cancelledText` | `string` | Cancelled text |
| `WizardFlow` | `cancelledTitle` | `string` | Cancelled title |
| `WizardFlow` | `cardLook` | `string` | Card look |
| `WizardFlow` | `completedContent` | `render-ui` | Completed body |
| `WizardFlow` | `completedText` | `string` | Completed text |
| `WizardFlow` | `completedTitle` | `string` | Completed title |
| `WizardFlow` | `continueLabel` | `string` | Continue label |
| `WizardFlow` | `emptyStep` | `WizardStep` | Empty step |
| `WizardFlow` | `finishLabel` | `string` | Finish label |
| `WizardFlow` | `headerIcon` | `string` | Heading icon |
| `WizardFlow` | `intro` | `string` | Intro |
| `WizardFlow` | `loadingContent` | `render-ui` | Loading body |
| `WizardFlow` | `optionalLabel` | `string` | Optional label |
| `WizardFlow` | `progressDetail` | `boolean` | Progress detail |
| `WizardFlow` | `progressTemplate` | `string` | Progress text |
| `WizardFlow` | `rejectedText` | `string` | Rejected text |
| `WizardFlow` | `requiredText` | `string` | Required text |
| `WizardFlow` | `restartLabel` | `string` | Restart label |
| `WizardFlow` | `showCompleted` | `boolean` | Show completed screen |
| `WizardFlow` | `skipLabel` | `string` | Skip label |
| `WizardFlow` | `slot` | `slot` | Slot |
| `WizardFlow` | `slotContent` | `trait` | Slot step content |
| `WizardFlow` | `stepContent` | `render-ui` | Step body |
| `WizardFlow` | `stepDescriptions` | `[string]` | Step descriptions |
| `WizardFlow` | `stepLabels` | `[string]` | Step labels |
| `WizardFlow` | `steps` | `[WizardStep]` | Steps |
| `WizardFlow` | `title` | `string` | Wizard title |

### `std-workspace-layout`

an IDE-style workspace frame: an optional full-width top bar over one dock-layout whose regions are filled by embedded traits. mainTrait fills the centre (required); the far-left rail (an icon activity bar), the resizable left sidebar, the bottom panel, the status strip, the right sidebar and a floating strip centred over the main area are optional, each turned on by its show knob and filled by its trait knob. On a narrow screen the right sidebar and the bottom panel collapse behind top-bar buttons labelled by their label/icon knobs. Use for editors, designers and builders: the consumer composes each region from its own traits and the frame stays the same.

```clojure
uses WorkspaceLayout from "std/behaviors/std-workspace-layout"
```

Entity: `WorkspaceLayoutData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `EmptyRegion` | none | none |
| `WorkspaceLayout` | `SIDEBAR_RESIZED`, `SECONDARY_RESIZED`, `SIDEBAR_TOGGLED`, `SIDEBAR_DOCK`, `SECONDARY_TOGGLED`, `LAYOUT_CHANGED` | `LAYOUT_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WorkspaceLayout` | `bottomPanelIcon` | `icon` | Bottom panel icon |
| `WorkspaceLayout` | `bottomPanelLabel` | `string` | Bottom panel button |
| `WorkspaceLayout` | `bottomPanelTrait` | `trait` | Bottom panel |
| `WorkspaceLayout` | `floatingTrait` | `trait` | Floating strip |
| `WorkspaceLayout` | `mainTrait` | `trait` | Main area |
| `WorkspaceLayout` | `railTrait` | `trait` | Rail |
| `WorkspaceLayout` | `secondarySidebarIcon` | `icon` | Right sidebar icon |
| `WorkspaceLayout` | `secondarySidebarLabel` | `string` | Right sidebar button |
| `WorkspaceLayout` | `secondarySidebarMinSize` | `number` | Narrowest right sidebar |
| `WorkspaceLayout` | `secondarySidebarStartsCollapsed` | `boolean` | Start with the right sidebar closed? |
| `WorkspaceLayout` | `secondarySidebarTrait` | `trait` | Right sidebar |
| `WorkspaceLayout` | `secondarySidebarWidth` | `number` | Right sidebar width |
| `WorkspaceLayout` | `showBottomPanel` | `boolean` | Show a bottom panel? |
| `WorkspaceLayout` | `showFloating` | `boolean` | Show a floating strip over the main area? |
| `WorkspaceLayout` | `showRail` | `boolean` | Show an activity rail? |
| `WorkspaceLayout` | `showSecondarySidebar` | `boolean` | Show a right sidebar? |
| `WorkspaceLayout` | `showSidebar` | `boolean` | Show the left sidebar? |
| `WorkspaceLayout` | `showStatusBar` | `boolean` | Show a status bar? |
| `WorkspaceLayout` | `showTopBar` | `boolean` | Show a top bar above the workspace? |
| `WorkspaceLayout` | `sidebarMinSize` | `number` | Narrowest left sidebar |
| `WorkspaceLayout` | `sidebarStartsCollapsed` | `boolean` | Start with the left sidebar closed? |
| `WorkspaceLayout` | `sidebarTrait` | `trait` | Left sidebar |
| `WorkspaceLayout` | `sidebarWidth` | `number` | Left sidebar width |
| `WorkspaceLayout` | `statusBarTrait` | `trait` | Status bar |
| `WorkspaceLayout` | `topBarTrait` | `trait` | Top bar |

### `std-youtube-embed`

std-youtube-embed. YouTube iframe embed with ready and failed signals. Bind via `uses Youtube from "std/behaviors/std-youtube-embed"` and configure `videoId` / `autoplay` / `controls` / `start` at the call site. SPECIAL: the default render IS the embed itself, so passing `uiTrait: "@trait.YourPlayerSkin"` OVERRIDES the embed (e.g., a custom player skin) rather than supplements it. Leave `uiTrait` unset to render the atom's default embed. A replacement skin keeps the READY / FAILED producers by embedding `<Youtube.traits.YoutubePlayer />` (the shared YoutubeEmbed frame supplies the video) or its own video-embed with readyEvent READY and errorEvent FAILED.

```clojure
uses YoutubeEmbed from "std/behaviors/std-youtube-embed"
```

Entity: `YoutubeEmbed` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `YoutubePlayer` | none | `READY`, `PLAYBACK_STARTED`, `FAILED` |
| `VideoErrorDisplay` | none | `RETRY` |
| `YoutubeEmbedDefaultPlayer` | `PLAYBACK_STARTED` | `PLAY` |
| `YoutubeEmbedHost` | `READY`, `FAILED`, `YoutubeEmbedLoaded`, `YoutubeEmbedLoadFailed`, `YoutubeEmbedReady`, `YoutubeEmbedFailed`, `RETRY` | `YoutubeEmbedLoaded`, `YoutubeEmbedLoadFailed`, `YoutubeEmbedReady`, `YoutubeEmbedFailed`, `FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `YoutubePlayer` | `apiUnavailableMessage` | `string` | API Unavailable Message |
| `YoutubePlayer` | `ariaBusy` | `boolean` | Aria-busy |
| `YoutubePlayer` | `ariaCurrent` | `string` | Aria-current |
| `YoutubePlayer` | `ariaDescribedby` | `string` | Aria-describedby |
| `YoutubePlayer` | `ariaExpanded` | `boolean` | Aria-expanded |
| `YoutubePlayer` | `ariaHidden` | `boolean` | Aria-hidden |
| `YoutubePlayer` | `ariaLabel` | `string` | Aria-label |
| `YoutubePlayer` | `ariaLabelledby` | `string` | Aria-labelledby |
| `YoutubePlayer` | `ariaLive` | `string` | Aria-live |
| `YoutubePlayer` | `ariaPressed` | `string` | Aria-pressed |
| `YoutubePlayer` | `ariaSelected` | `boolean` | Aria-selected |
| `YoutubePlayer` | `autoplay` | `boolean` | Autoplay |
| `YoutubePlayer` | `className` | `string` | Class Name |
| `YoutubePlayer` | `controls` | `boolean` | Controls |
| `YoutubePlayer` | `dir` | `string` | Dir |
| `YoutubePlayer` | `enter` | `string` | Enter |
| `YoutubePlayer` | `enterDelay` | `number` | Enter Delay |
| `YoutubePlayer` | `errorEvent` | `event` | Error Event |
| `YoutubePlayer` | `invalidVideoMessage` | `string` | Invalid Video Message |
| `YoutubePlayer` | `lang` | `string` | Lang |
| `YoutubePlayer` | `noVideoLabel` | `string` | No Video Label |
| `YoutubePlayer` | `notEmbeddableMessage` | `string` | Not Embeddable Message |
| `YoutubePlayer` | `notFoundMessage` | `string` | Not Found Message |
| `YoutubePlayer` | `playEvent` | `event` | Play Event |
| `YoutubePlayer` | `playbackFailedMessage` | `string` | Playback Failed Message |
| `YoutubePlayer` | `readyEvent` | `event` | Ready Event |
| `YoutubePlayer` | `role` | `string` | Role |
| `YoutubePlayer` | `skeleton` | `string` | Skeleton |
| `YoutubePlayer` | `src` | `string` | Src |
| `YoutubePlayer` | `start` | `number` | Start |
| `YoutubePlayer` | `tabIndex` | `number` | Tab Index |
| `YoutubePlayer` | `title` | `string` | Title |
| `YoutubePlayer` | `videoId` | `string` | Video Id |
| `VideoErrorDisplay` | `ariaBusy` | `boolean` | Aria-busy |
| `VideoErrorDisplay` | `ariaCurrent` | `string` | Aria-current |
| `VideoErrorDisplay` | `ariaDescribedby` | `string` | Aria-describedby |
| `VideoErrorDisplay` | `ariaExpanded` | `boolean` | Aria-expanded |
| `VideoErrorDisplay` | `ariaHidden` | `boolean` | Aria-hidden |
| `VideoErrorDisplay` | `ariaLabel` | `string` | Aria-label |
| `VideoErrorDisplay` | `ariaLabelledby` | `string` | Aria-labelledby |
| `VideoErrorDisplay` | `ariaLive` | `string` | Aria-live |
| `VideoErrorDisplay` | `ariaPressed` | `string` | Aria-pressed |
| `VideoErrorDisplay` | `ariaSelected` | `boolean` | Aria-selected |
| `VideoErrorDisplay` | `className` | `string` | Class Name |
| `VideoErrorDisplay` | `description` | `string` | Description |
| `VideoErrorDisplay` | `dir` | `string` | Dir |
| `VideoErrorDisplay` | `enter` | `string` | Enter |
| `VideoErrorDisplay` | `enterDelay` | `number` | Enter Delay |
| `VideoErrorDisplay` | `lang` | `string` | Lang |
| `VideoErrorDisplay` | `message` | `string` | Message |
| `VideoErrorDisplay` | `onRetry` | `event` | On Retry |
| `VideoErrorDisplay` | `retryEvent` | `event` | Retry Event |
| `VideoErrorDisplay` | `role` | `string` | Role |
| `VideoErrorDisplay` | `skeleton` | `string` | Skeleton |
| `VideoErrorDisplay` | `tabIndex` | `number` | Tab Index |
| `VideoErrorDisplay` | `title` | `string` | Title |
| `YoutubeEmbedHost` | `autoplay` | `boolean` | Autoplay |
| `YoutubeEmbedHost` | `controls` | `boolean` | Show controls |
| `YoutubeEmbedHost` | `start` | `number` | Start at seconds |
| `YoutubeEmbedHost` | `uiTrait` | `trait` | Player skin |
| `YoutubeEmbedHost` | `videoId` | `string` | YouTube video ID |

<a id="molecules"></a>

## molecule

### `std-stat-rows`

a vertical stack of stat-badge rows rendered from a config-driven list. Exemplar for dynamic collection rendering over an arbitrary container: `(array/map @entity.rows (fn item …))` sits directly in a `children:` position, so no `renderItem` pattern is needed; the map lambda binds each row's fields with `@item.<field>`.

```clojure
uses StatRows from "std/behaviors/std-stat-rows"
```

Entity: `StatRowsData` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StatRowsRender` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StatRowsRender` | `className` | `string` | Class Name |
| `StatRowsRender` | `gap` | `string` | Gap |
| `StatRowsRender` | `rows` | `[StatRow]` | Rows |

<a id="organisms"></a>

## organism

### `std-theme-boot`

the theme substrate program a native shell boots on its second kernel handle. THEME_BOOT { key, definitions, hasMode, mode } resolves the key against the carried preset definitions (std-theme-resolve), merges the dark variant, resolves the canvas theme (std-canvas-theme) and the motion (std-motion), and answers ONE THEME_APPLIED { theme, canvasTheme, motion } carrying the kernel snapshot fields of those names: theme is { key, base, mode, tokens } with the merged tokens, canvasTheme and motion the wire shapes the shells pass through. THEME_TOGGLE { mode } re-answers for the booted key in the requested mode. An unknown key answers its key as given with empty tokens, unresolved colours and the base motion.

```clojure
uses ThemeBoot from "std/behaviors/std-theme-boot"
```

Entity: `ThemeBootRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BootTheme` | `THEME_KEYS`, `THEME_RESOLVE`, `THEME_MERGE`, `THEME_CSS_VARS`, `THEME_CARRY` | `THEME_KEYS_RESULT`, `THEME_RESOLVED`, `THEME_MERGED`, `THEME_CSS_VARS_RESULT`, `THEME_CARRIED` |
| `BootCanvas` | `CANVAS_THEME_PRESET`, `THEME_MERGED`, `CANVAS_THEME_RESOLVE` | `THEME_MERGE`, `CANVAS_THEME_RESOLVE`, `CANVAS_THEME_RESULT` |
| `BootMotion` | `PARSE_TRANSFORM`, `TF_STEP`, `TF_PARSED`, `TF_APPLY`, `TF_TRANSLATE`, `TF_Z`, `TF_SCALE`, `CSS_TIME_MS`, `RESOLVE_MOTION`, `RESOLVE_NEXT`, `TRANSFORM_RESULT` | `TRANSFORM_RESULT`, `CSS_TIME_RESULT`, `MOTION_RESOLVED`, `TF_STEP`, `TF_PARSED`, `TF_APPLY`, `TF_TRANSLATE`, `TF_Z`, `TF_SCALE`, `RESOLVE_NEXT` |
| `ThemeBoot` | `THEME_BOOT`, `THEME_TOGGLE`, `THEME_RESOLVED`, `THEME_MERGED`, `CANVAS_THEME_RESULT`, `MOTION_RESOLVED`, `THEME_PART` | `THEME_RESOLVE`, `CANVAS_THEME_PRESET`, `RESOLVE_MOTION`, `THEME_PART`, `THEME_APPLIED` |

<a id="factories"></a>

## Pattern factories

One `ui-*` behavior per UI pattern, generated 1:1 from the pattern registry: its config knobs are the pattern's props.

| Name | Description |
|---|---|
| `ui-accordion` | Accordion |
| `ui-activation-block` | ActivationBlock |
| `ui-activity-rail` | ActivityRail |
| `ui-agent-activity-feed` | AgentActivityFeed |
| `ui-agent-activity-row` | AgentActivityRow |
| `ui-agent-chat-feed` | AgentChatFeed |
| `ui-alert` | Alert |
| `ui-animated-counter` | AnimatedCounter |
| `ui-animated-graphic` | AnimatedGraphic |
| `ui-animated-reveal` | AnimatedReveal |
| `ui-annotated-media` | An image, a video or a live piece of content reviewers comment on in place: numbered pins sit where each comment was left, and a click on the media asks for a new one at that spot (and, for video, at that second). |
| `ui-aside` | Aside |
| `ui-atlas-image` | AtlasImage |
| `ui-atlas-panel` | AtlasPanel |
| `ui-avatar` | Avatar |
| `ui-badge` | Badge |
| `ui-bloom-quiz-block` | BloomQuizBlock |
| `ui-box` | Box |
| `ui-branching-logic-builder` | BranchingLogicBuilder |
| `ui-breadcrumb` | Breadcrumb |
| `ui-button` | Button |
| `ui-calendar-grid` | CalendarGrid |
| `ui-card` | Card |
| `ui-carousel` | Carousel |
| `ui-center` | Center |
| `ui-change-list` | The plain-language changes in one version (added / modified / removed). |
| `ui-chart` | Chart |
| `ui-chart-legend` | ChartLegend |
| `ui-chat-bar` | ChatBar |
| `ui-checkbox` | Checkbox |
| `ui-code-block` | CodeBlock |
| `ui-code-runner-panel` | CodeRunnerPanel |
| `ui-command-palette` | CommandPalette |
| `ui-commit-row` | One version in a history list |
| `ui-conditional-wrapper` | ConditionalWrapper |
| `ui-confetti-effect` | ConfettiEffect |
| `ui-confirm-dialog` | ConfirmDialog |
| `ui-connection-block` | ConnectionBlock |
| `ui-container` | Container |
| `ui-content-renderer` | ContentRenderer |
| `ui-dashboard-grid` | DashboardGrid |
| `ui-data-grid` | DataGrid |
| `ui-data-list` | DataList |
| `ui-date-range-picker` | DateRangePicker |
| `ui-date-range-selector` | DateRangeSelector |
| `ui-day-cell` | DayCell |
| `ui-detail-panel` | DetailPanel |
| `ui-dialog` | Dialog |
| `ui-divider` | Divider |
| `ui-doc-breadcrumb` | DocBreadcrumb |
| `ui-doc-pagination` | DocPagination |
| `ui-doc-search` | DocSearch |
| `ui-doc-sidebar` | DocSidebar |
| `ui-doc-toc` | DocToc |
| `ui-dock-layout` | DockLayout |
| `ui-document-details` | DocumentDetails |
| `ui-document-panel` | DocumentPanel |
| `ui-document-viewer` | DocumentViewer |
| `ui-drawer` | Drawer |
| `ui-drawer-slot` | DrawerSlot |
| `ui-edge-decoration` | EdgeDecoration |
| `ui-emoji-picker` | EmojiPicker |
| `ui-empty-state` | EmptyState |
| `ui-error-boundary` | ErrorBoundary |
| `ui-error-state` | ErrorState |
| `ui-feature-card` | FeatureCard |
| `ui-feature-grid` | FeatureGrid |
| `ui-file-tree` | FileTree |
| `ui-filter-group` | FilterGroup |
| `ui-filter-pill` | FilterPill |
| `ui-flex` | Flex |
| `ui-flip-card` | FlipCard |
| `ui-flip-container` | FlipContainer |
| `ui-floating-action-button` | FloatingActionButton |
| `ui-floating-toolbar` | FloatingToolbar |
| `ui-form` | Form |
| `ui-form-actions` | FormActions |
| `ui-form-field` | FormField |
| `ui-form-layout` | FormLayout |
| `ui-form-section` | FormSection |
| `ui-form-section-header` | FormSectionHeader |
| `ui-fx-overlay` | FxOverlay |
| `ui-game-icon` | GameIcon |
| `ui-gantt` | Gantt |
| `ui-geometric-pattern` | GeometricPattern |
| `ui-gradient-divider` | GradientDivider |
| `ui-graph-canvas` | GraphCanvas |
| `ui-graph-view` | GraphView |
| `ui-grid` | Grid |
| `ui-guest-view` | GuestView |
| `ui-header` | Header |
| `ui-hstack` | Hstack |
| `ui-icon` | Icon |
| `ui-icon-button` | IconButton |
| `ui-image` | Image |
| `ui-import-preview-tree` | ImportPreviewTree |
| `ui-import-progress` | ImportProgress |
| `ui-import-source-picker` | ImportSourcePicker |
| `ui-infinite-scroll-sentinel` | InfiniteScrollSentinel |
| `ui-input` | Input |
| `ui-input-group` | InputGroup |
| `ui-jazari-state-machine` | JazariStateMachine |
| `ui-label` | Label |
| `ui-law-reference-tooltip` | LawReferenceTooltip |
| `ui-lightbox` | Lightbox |
| `ui-likert-scale` | LikertScale |
| `ui-line-chart` | LineChart |
| `ui-loading-state` | LoadingState |
| `ui-map-view` | MapView |
| `ui-markdown-content` | MarkdownContent |
| `ui-master-detail-layout` | MasterDetailLayout |
| `ui-matrix-question` | MatrixQuestion |
| `ui-media-gallery` | MediaGallery |
| `ui-menu` | Menu |
| `ui-meter` | Meter |
| `ui-modal` | Modal |
| `ui-modal-slot` | ModalSlot |
| `ui-navigation` | Navigation |
| `ui-notification` | Notification |
| `ui-number-stepper` | NumberStepper |
| `ui-option-constraint-group` | OptionConstraintGroup |
| `ui-orbital-visualization` | OrbitalVisualization |
| `ui-overlay` | Overlay |
| `ui-page-header` | PageHeader |
| `ui-page-transition` | PageTransition |
| `ui-pagination` | Pagination |
| `ui-pattern-tile` | PatternTile |
| `ui-popover` | Popover |
| `ui-positioned-canvas` | PositionedCanvas |
| `ui-presence` | Presence |
| `ui-progress-bar` | ProgressBar |
| `ui-progress-dots` | ProgressDots |
| `ui-pull-to-refresh` | PullToRefresh |
| `ui-qr-scanner` | QrScanner |
| `ui-quiz-block` | QuizBlock |
| `ui-radio` | Radio |
| `ui-range-slider` | RangeSlider |
| `ui-reflection-block` | ReflectionBlock |
| `ui-relation-select` | RelationSelect |
| `ui-repeatable-form-section` | RepeatableFormSection |
| `ui-reply-tree` | ReplyTree |
| `ui-rich-text-editor` | RichTextEditor |
| `ui-runtime-debugger` | RuntimeDebugger |
| `ui-scaled-diagram` | ScaledDiagram |
| `ui-search-input` | SearchInput |
| `ui-section` | Section |
| `ui-section-header` | SectionHeader |
| `ui-segment-renderer` | SegmentRenderer |
| `ui-select` | Select |
| `ui-side-panel` | SidePanel |
| `ui-sidebar` | Sidebar |
| `ui-signature-pad` | SignaturePad |
| `ui-simple-grid` | SimpleGrid |
| `ui-skeleton` | Skeleton |
| `ui-social-proof` | SocialProof |
| `ui-sortable-list` | SortableList |
| `ui-spacer` | Spacer |
| `ui-sparkline` | Sparkline |
| `ui-spinner` | Spinner |
| `ui-split` | Split |
| `ui-split-pane` | SplitPane |
| `ui-stack` | Stack |
| `ui-star-rating` | StarRating |
| `ui-stat-card` | StatCard |
| `ui-stat-display` | StatDisplay |
| `ui-state-machine-view` | StateMachineView |
| `ui-status-dot` | StatusDot |
| `ui-subagent-trace-panel` | SubagentTracePanel |
| `ui-svg-branch` | SvgBranch |
| `ui-svg-connection` | SvgConnection |
| `ui-svg-flow` | SvgFlow |
| `ui-svg-grid` | SvgGrid |
| `ui-svg-lobe` | SvgLobe |
| `ui-svg-mesh` | SvgMesh |
| `ui-svg-morph` | SvgMorph |
| `ui-svg-node` | SvgNode |
| `ui-svg-pulse` | SvgPulse |
| `ui-svg-ring` | SvgRing |
| `ui-svg-shield` | SvgShield |
| `ui-svg-stack` | SvgStack |
| `ui-swipeable-row` | SwipeableRow |
| `ui-switch` | Switch |
| `ui-tabbed-container` | TabbedContainer |
| `ui-table-view` | TableView |
| `ui-tabs` | Tabs |
| `ui-tag-input` | TagInput |
| `ui-text-highlight` | TextHighlight |
| `ui-textarea` | Textarea |
| `ui-theme-toggle` | ThemeToggle |
| `ui-time-slot-cell` | TimeSlotCell |
| `ui-timeline` | Timeline |
| `ui-toast-slot` | ToastSlot |
| `ui-tooltip` | Tooltip |
| `ui-top-nav-item` | TopNavItem |
| `ui-trait-frame` | TraitFrame |
| `ui-trend-indicator` | TrendIndicator |
| `ui-typewriter-text` | TypewriterText |
| `ui-typography` | Typography |
| `ui-upload-drop-zone` | UploadDropZone |
| `ui-version-diff` | A line diff between two versions |
| `ui-video-embed` | Embedded video player: a YouTube video by id, or any player page by URL. Fires a ready event once it can play and an error event when it cannot. |
| `ui-violation-alert` | ViolationAlert |
| `ui-vote-stack` | VoteStack |
| `ui-vstack` | Vstack |
| `ui-wizard-container` | WizardContainer |
| `ui-wizard-navigation` | WizardNavigation |
| `ui-wizard-progress` | WizardProgress |

---

← [Behaviors](../../reference/behaviors.md) · [Rasm](../../reference/behaviors/ui-rasm.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/ui-core)
