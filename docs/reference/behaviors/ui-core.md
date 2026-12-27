<!-- Generated from the Orb site docs (/docs/reference/behaviors/ui-core) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# UI core

295 behaviors · std/behaviors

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
| `AppLayout` | `LAYOUT_MOUNTED`, `AppLayoutStateLoaded`, `UNREAD_COUNTED`, `NAV_COUNTED`, `NavCountRowsLoaded`, `NavCountFailed`, `AppLayoutStateLoadFailed`, `SEARCH_PICKED`, `NOTIFY_PICKED`, `NOTIFY_ITEM_PICKED`, `LANGUAGE_PICKED`, `LOCALE_BOUND`, `LANGUAGE_SAVED`, `LANGUAGE_UNSAVED`, `LOCALE_RESTORED`, `LOCALE_REFUSED`, `SIGN_OUT` | `NAV_COUNT_FAILED`, `ASSISTANT_PAGE_CONTEXT`, `LANGUAGE_CHOSEN`, `SIGNED_OUT`, `LAYOUT_SEARCH`, `NOTIFY_CLICK`, `AppLayoutStateLoaded`, `AppLayoutStateLoadFailed`, `NavCountRowsLoaded`, `NavCountFailed` |
| `UnreadCounter` | `RECOUNT`, `UnreadRowsLoaded`, `NOTIFY_OPENED`, `UnreadRowRead`, `UnreadLoadFailed` | `UNREAD_COUNTED`, `UNREAD_COUNT_FAILED`, `UnreadRowsLoaded`, `UnreadRowRead`, `UnreadLoadFailed` |
| `AppLayoutSignOut` | `END_SESSION` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AppLayout` | `accessDeniedDescription` | `string` | Access-denied message |
| `AppLayout` | `accessDeniedTitle` | `string` | Access-denied title |
| `AppLayout` | `allowedRoles` | `[string]` | Who may open this page? |
| `AppLayout` | `appName` | `string` | What should this app be called? |
| `AppLayout` | `assistantContext` | `boolean` | Tell the assistant the page |
| `AppLayout` | `bellLook` | `string` | How does the bell show notifications? |
| `AppLayout` | `bellPopover` | `boolean` | Does the bell open a dropdown? |
| `AppLayout` | `contentClassName` | `string` | Content wrapper class |
| `AppLayout` | `contentTrait` | `trait` | Content trait |
| `AppLayout` | `countUnread` | `boolean` | Count the viewer's unread notifications? |
| `AppLayout` | `currentPath` | `string` | Current path |
| `AppLayout` | `fitContentClassName` | `string` | Content wrapper class when fitting the window |
| `AppLayout` | `fitWindow` | `boolean` | Should the page fit the window without scrolling? |
| `AppLayout` | `fullBleed` | `boolean` | Should pages fill the whole area? |
| `AppLayout` | `headerTrait` | `trait` | Header trait |
| `AppLayout` | `headerTraits` | `[trait]` | More controls for the top bar |
| `AppLayout` | `homeHref` | `string` | Where the brand link goes |
| `AppLayout` | `keepLanguage` | `boolean` | Keep a picked language on the viewer's row? |
| `AppLayout` | `languageEntity` | `entity` | Where is the viewer's language kept? |
| `AppLayout` | `languageField` | `string` | Which field keeps the language? |
| `AppLayout` | `languages` | `[AppLanguage]` | Languages |
| `AppLayout` | `layoutMode` | `string` | Where should navigation be placed? |
| `AppLayout` | `layoutPattern` | `pattern` | Layout pattern |
| `AppLayout` | `logoSrc` | `string` | Logo image |
| `AppLayout` | `maxRows` | `number` | Most rows per load |
| `AppLayout` | `navCountEntity` | `entity` | Which records are counted? |
| `AppLayout` | `navCountField` | `string` | Which records count: field |
| `AppLayout` | `navCountHref` | `string` | Which nav item shows a count? |
| `AppLayout` | `navCountMaxRows` | `number` | Most rows counted |
| `AppLayout` | `navCountOwnerField` | `string` | Leave out the viewer's own records |
| `AppLayout` | `navCountValue` | `string` | Which records count: value |
| `AppLayout` | `navItems` | `[NavItem]` | Which sections appear in the sidebar? |
| `AppLayout` | `notificationClickEvent` | `event` | Notification click event |
| `AppLayout` | `notificationItemEvent` | `event` | Notification row event |
| `AppLayout` | `notifications` | `[NotificationSpec]` | What notifications should appear? |
| `AppLayout` | `notificationsPath` | `string` | Where does the bell take you? |
| `AppLayout` | `pageNotice` | `PageNotice` | Badge for a page that is not live yet |
| `AppLayout` | `searchEvent` | `event` | Search event |
| `AppLayout` | `searchPath` | `string` | Search page path |
| `AppLayout` | `showNotifications` | `boolean` | Show the notifications bell? |
| `AppLayout` | `showSearch` | `boolean` | Show the search box? |
| `AppLayout` | `showThemeToggle` | `boolean` | Show the light/dark toggle? |
| `AppLayout` | `sidebarTrait` | `trait` | Sidebar trait |
| `AppLayout` | `signOutNotice` | `string` | Notice shown when the viewer signs out |
| `AppLayout` | `signOutNoticeRoles` | `[string]` | Who sees the sign-out notice? |
| `AppLayout` | `signedOutEvent` | `event` | Signed out event |
| `AppLayout` | `stickyHeader` | `boolean` | Should the top bar stay put while scrolling? |
| `AppLayout` | `theme` | `string` | Theme |
| `AppLayout` | `topBarActions` | `[ItemAction]` | What shortcuts go in the top bar? |
| `AppLayout` | `userMenuItems` | `[ItemAction]` | What goes in the account menu? |
| `AppLayout` | `viewerAvatar` | `string` | Signed-in avatar |
| `AppLayout` | `viewerCaption` | `string` | Line under the name in the account menu |
| `AppLayout` | `viewerEmail` | `string` | Signed-in email |
| `AppLayout` | `viewerLanguage` | `string` | The viewer's kept language |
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
| `AppSearch` | `AppSearchLoadFailed`, `APP_SEARCH`, `AppSearchRelatedLoaded`, `AppSearchLoaded`, `AppSearchFailed`, `REFETCH_PAGE`, `CLEAR_SEARCH`, `RESULT_PICKED` | `SEARCH_RESULT_OPENED`, `AppSearchLoadFailed`, `AppSearchLoaded`, `AppSearchFailed`, `AppSearchRelatedLoaded` |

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

two traits: BehaviorCatalogData lists, searches, selects and emits (no UI), BehaviorCatalog is the cards view that draws from the data trait's CATALOG_SHOWN and sends the person's actions back through CATALOG_SEARCH, CATALOG_PICK, CATALOG_TOGGLE, CATALOG_DESCRIBE and CATALOG_RETRY (a page that only needs the data composes just BehaviorCatalogData). Browse the installed behaviors under the `scope` registry folders (`behavior/catalog`), search them by meaning (a plain listing carries no vectors and a host never attaches them, so a search asks std-catalog-vectors for the current topic's registry folder, or the whole scope, with its vectors (CATALOG_VECTORS_ASK answered by CATALOG_VECTORS_ROWS or CATALOG_VECTORS_REFUSED, wired by the composer), embeds the query with std-llm (LLM_EMBED) and has std-catalog-rank rank the rows by cosine similarity to each behavior's description; results under `minScore` drop out, and a refusal shows as a toast), open one's knobs and events (`behavior/describe`), and pick one: PICKED { behavior, trait, value } carries the behavior name, its first trait as a value ready to bind, and the whole behavior as a value ready to embed or store. With `pick: toggle` each card carries an on/off switch instead: TOGGLED { behavior, checked, topic, value } per change, and SELECTION { behaviors } seeds which are on. After listing it emits CATALOG_TOPICS { topics } (each package and topic once, with its count), and SCOPE { paths } replaces the scope knob's registry folders at run time (the catalog lists them again; a SCOPE naming exactly the folders it already lists, in the same order, and carrying no fingerprints or the same ones, is ignored and reads nothing; fingerprints are one opaque string per folder that changes when the folder's files do), With prefetch, listing (the start, CATALOG_LOAD or a SCOPE) lists every behavior once and announces the whole tree as CATALOG_TREE, so opening a topic reads nothing. TOPIC { package, topic } narrows the rows and search results to that topic (an empty topic lists everything). Pick for block libraries, plugin pickers, plugin on/off settings and any page that lets users choose a building block.

```clojure
uses BehaviorCatalog from "std/behaviors/std-behavior-catalog"
```

Entity: `BehaviorCatalogView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BehaviorCatalogLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `CatRank` | `CATALOG_RANK` | `CATALOG_RANKED`, `CATALOG_RANK_REFUSED` |
| `CatEmbedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `CAT_EMBED_WAITED`, `TIMER_DUE`, `KEYED_DUE` |
| `CatEmbedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `CatEmbedRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CatEmbedRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CatEmbedHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `CatEmbedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `BehaviorCatalogData` | `SCOPE`, `CATALOG_LOAD`, `SELECTION`, `SEARCH`, `DESCRIBE`, `TOPIC`, `LISTED`, `LIST_FAILED`, `PICK`, `TOGGLE`, `CATALOG_VECTORS_ROWS`, `CATALOG_VECTORS_REFUSED`, `EMBEDDED`, `CAT_RANKED`, `CAT_RANK_REFUSED`, `SEARCH_FAILED`, `DESCRIBED`, `DESCRIBE_FAILED`, `RETRY` | `PICKED`, `TOGGLED`, `CATALOG_SHOWN`, `CATALOG_SETTLED`, `CATALOG_NOTICE`, `CATALOG_TREE`, `CATALOG_TOPICS`, `LISTED`, `LIST_FAILED`, `CATALOG_VECTORS_ASK`, `CAT_RANK`, `LLM_EMBED`, `DESCRIBED`, `DESCRIBE_FAILED` |
| `BehaviorCatalog` | `NOTICE`, `DRAW`, `SEARCH`, `PICK`, `TOGGLE`, `DESCRIBE`, `RETRY` | `DRAW`, `CATALOG_SEARCH`, `CATALOG_PICK`, `CATALOG_TOGGLE`, `CATALOG_DESCRIBE`, `CATALOG_RETRY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BehaviorCatalogLlm` | `basePath` | `string` | Chat base path |
| `BehaviorCatalogLlm` | `cache` | `boolean` | Response cache |
| `BehaviorCatalogLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `BehaviorCatalogLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `BehaviorCatalogLlm` | `contextReserve` | `number` | Room for the next call |
| `BehaviorCatalogLlm` | `contextTokens` | `number` | Context size |
| `BehaviorCatalogLlm` | `embedBasePath` | `string` | Embeddings base path |
| `BehaviorCatalogLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `BehaviorCatalogLlm` | `embedModel` | `string` | Embedding model |
| `BehaviorCatalogLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `BehaviorCatalogLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `BehaviorCatalogLlm` | `firstToolChoice` | `string` | First tool call |
| `BehaviorCatalogLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `BehaviorCatalogLlm` | `model` | `string` | Default chat model |
| `BehaviorCatalogLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `BehaviorCatalogLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `BehaviorCatalogLlm` | `providerOrder` | `[string]` | Provider order |
| `BehaviorCatalogLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `BehaviorCatalogLlm` | `providerSort` | `string` | Provider sort |
| `BehaviorCatalogLlm` | `reasoning` | `string` | Reasoning switch |
| `BehaviorCatalogLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `BehaviorCatalogLlm` | `replayReasoning` | `boolean` | Send reasoning back |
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
| `CatEmbedRequest` | `portEnv` | `string` | Port variable |
| `CatEmbedRequest` | `queryEncoding` | `string` | Query encoding |
| `CatEmbedRequest` | `textType` | `string` | Text content type |
| `CatEmbedRequest` | `timeoutMs` | `number` | Request timeout |
| `CatEmbedRequest` | `tlsEnv` | `string` | TLS variable |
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
| `CatEmbedHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CatEmbedHttp` | `recvBytes` | `number` | Read size |
| `CatEmbedHttp` | `serverName` | `string` | Server name |
| `CatEmbedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CatEmbedHttp` | `statusLinePattern` | `string` | Status line |
| `CatEmbedHttp` | `stepOwner` | `string` |  |
| `CatEmbedHttp` | `streams` | `[string]` | Streams |
| `CatEmbedHttp` | `targetPattern` | `string` | Target |
| `CatEmbedHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CatEmbedHttp` | `tokenPattern` | `string` | Token |
| `CatEmbedHttp` | `valuePattern` | `string` | Header value |
| `BehaviorCatalogData` | `loadOnInit` | `boolean` | List on start |
| `BehaviorCatalogData` | `minScore` | `number` | Minimum match |
| `BehaviorCatalogData` | `prefetch` | `boolean` | Prefetch the whole tree |
| `BehaviorCatalogData` | `scope` | `[string]` | Where to look |
| `BehaviorCatalogData` | `startPackage` | `string` | Starting package |
| `BehaviorCatalogData` | `startTopic` | `string` | Starting topic |
| `BehaviorCatalogData` | `stepOwner` | `string` |  |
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
| `TourTransport` | `chrome` | `boolean` | Chrome |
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

std-billable-hour as a Function: the billable-hour timesheet split into a model and two views. BillableHourModel holds the fetch, the page, the opened entry and the Invoice and Write Off domain events, and announces every change as BILLABLE_HOUR_SCENE { scene }. BillableHourTimesheet draws the scene as the web ledger table and entry detail; BillableHourRasm paints it through the Rasm kit (a state block, a row list with page buttons, an entry summary with Invoice, Write Off and Back). Both views hand their presses back as *_PRESSED events.

```clojure
uses BillableHour from "std/behaviors/std-billable-hour"
```

Entity: `BillableHour` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BillableHourModel` | `BillableHourLoaded`, `BillableHourLoadFailed`, `INVOICE_HOURS`, `WRITE_OFF_HOURS`, `REFETCH_PAGE`, `OPEN_HOURS`, `CLOSE_VIEW` | `INVOICE_HOURS`, `WRITE_OFF_HOURS`, `BillableHourLoaded`, `BillableHourLoadFailed`, `BILLABLE_HOUR_SCENE` |
| `HeaderSkeleton` | none | none |
| `TableSkeleton` | none | none |
| `RefreshSkeleton` | none | none |
| `BusySpinner` | none | none |
| `BillableHourTimesheet` | `BILLABLE_HOUR_SCENE`, `REFETCH_PAGE_CLICK`, `OPEN_HOURS_CLICK`, `CLOSE_VIEW_CLICK`, `INVOICE_HOURS_CLICK`, `WRITE_OFF_HOURS_CLICK` | `REFETCH_PAGE_PRESSED`, `OPEN_HOURS_PRESSED`, `CLOSE_VIEW_PRESSED`, `INVOICE_HOURS_PRESSED`, `WRITE_OFF_HOURS_PRESSED` |
| `BillableHourRasm` | `BILLABLE_HOUR_SCENE`, `BILLABLE_ROW_TAPPED`, `PREV_TAPPED`, `NEXT_TAPPED`, `INVOICE_TAPPED`, `WRITE_OFF_TAPPED`, `BACK_TAPPED` | `RASM_STATE_SET`, `RASM_LIST_ROWS`, `RASM_TEXT_SET`, `RASM_PRESS_SET`, `REFETCH_PAGE_PRESSED`, `OPEN_HOURS_PRESSED`, `CLOSE_VIEW_PRESSED`, `INVOICE_HOURS_PRESSED`, `WRITE_OFF_HOURS_PRESSED` |
| `BillableHourTimesheetInlineButtonRender1` | none | `INVOICE_HOURS_CLICK` |
| `BillableHourTimesheetInlineRoleGate2` | none | none |
| `BillableHourTimesheetInlineButtonRender3` | none | `WRITE_OFF_HOURS_CLICK` |
| `BillableHourTimesheetInlineRoleGate4` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BillableHourModel` | `pageSize` | `number` | How many time entry rows to fetch per page? |
| `BillableHourModel` | `viewerRole` | `string` | Viewer's role |
| `HeaderSkeleton` | `ariaBusy` | `boolean` | Aria-busy |
| `HeaderSkeleton` | `ariaCurrent` | `string` | Aria-current |
| `HeaderSkeleton` | `ariaDescribedby` | `string` | Aria-describedby |
| `HeaderSkeleton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `HeaderSkeleton` | `ariaHidden` | `boolean` | Aria-hidden |
| `HeaderSkeleton` | `ariaLabel` | `string` | Aria-label |
| `HeaderSkeleton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `HeaderSkeleton` | `ariaLive` | `string` | Aria-live |
| `HeaderSkeleton` | `ariaPressed` | `string` | Aria-pressed |
| `HeaderSkeleton` | `ariaSelected` | `boolean` | Aria-selected |
| `HeaderSkeleton` | `className` | `string` | Class Name |
| `HeaderSkeleton` | `columns` | `number` | Columns |
| `HeaderSkeleton` | `dir` | `string` | Dir |
| `HeaderSkeleton` | `enter` | `string` | Enter |
| `HeaderSkeleton` | `enterDelay` | `number` | Enter Delay |
| `HeaderSkeleton` | `fields` | `number` | Fields |
| `HeaderSkeleton` | `lang` | `string` | Lang |
| `HeaderSkeleton` | `role` | `string` | Role |
| `HeaderSkeleton` | `rows` | `number` | Rows |
| `HeaderSkeleton` | `skeleton` | `string` | Skeleton |
| `HeaderSkeleton` | `spec` | `string` | Spec |
| `HeaderSkeleton` | `tabIndex` | `number` | Tab Index |
| `HeaderSkeleton` | `variant` | `string` | Variant |
| `TableSkeleton` | `ariaBusy` | `boolean` | Aria-busy |
| `TableSkeleton` | `ariaCurrent` | `string` | Aria-current |
| `TableSkeleton` | `ariaDescribedby` | `string` | Aria-describedby |
| `TableSkeleton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `TableSkeleton` | `ariaHidden` | `boolean` | Aria-hidden |
| `TableSkeleton` | `ariaLabel` | `string` | Aria-label |
| `TableSkeleton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `TableSkeleton` | `ariaLive` | `string` | Aria-live |
| `TableSkeleton` | `ariaPressed` | `string` | Aria-pressed |
| `TableSkeleton` | `ariaSelected` | `boolean` | Aria-selected |
| `TableSkeleton` | `className` | `string` | Class Name |
| `TableSkeleton` | `columns` | `number` | Columns |
| `TableSkeleton` | `dir` | `string` | Dir |
| `TableSkeleton` | `enter` | `string` | Enter |
| `TableSkeleton` | `enterDelay` | `number` | Enter Delay |
| `TableSkeleton` | `fields` | `number` | Fields |
| `TableSkeleton` | `lang` | `string` | Lang |
| `TableSkeleton` | `role` | `string` | Role |
| `TableSkeleton` | `rows` | `number` | Rows |
| `TableSkeleton` | `skeleton` | `string` | Skeleton |
| `TableSkeleton` | `spec` | `string` | Spec |
| `TableSkeleton` | `tabIndex` | `number` | Tab Index |
| `TableSkeleton` | `variant` | `string` | Variant |
| `RefreshSkeleton` | `ariaBusy` | `boolean` | Aria-busy |
| `RefreshSkeleton` | `ariaCurrent` | `string` | Aria-current |
| `RefreshSkeleton` | `ariaDescribedby` | `string` | Aria-describedby |
| `RefreshSkeleton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `RefreshSkeleton` | `ariaHidden` | `boolean` | Aria-hidden |
| `RefreshSkeleton` | `ariaLabel` | `string` | Aria-label |
| `RefreshSkeleton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `RefreshSkeleton` | `ariaLive` | `string` | Aria-live |
| `RefreshSkeleton` | `ariaPressed` | `string` | Aria-pressed |
| `RefreshSkeleton` | `ariaSelected` | `boolean` | Aria-selected |
| `RefreshSkeleton` | `className` | `string` | Class Name |
| `RefreshSkeleton` | `columns` | `number` | Columns |
| `RefreshSkeleton` | `dir` | `string` | Dir |
| `RefreshSkeleton` | `enter` | `string` | Enter |
| `RefreshSkeleton` | `enterDelay` | `number` | Enter Delay |
| `RefreshSkeleton` | `fields` | `number` | Fields |
| `RefreshSkeleton` | `lang` | `string` | Lang |
| `RefreshSkeleton` | `role` | `string` | Role |
| `RefreshSkeleton` | `rows` | `number` | Rows |
| `RefreshSkeleton` | `skeleton` | `string` | Skeleton |
| `RefreshSkeleton` | `spec` | `string` | Spec |
| `RefreshSkeleton` | `tabIndex` | `number` | Tab Index |
| `RefreshSkeleton` | `variant` | `string` | Variant |
| `BusySpinner` | `ariaBusy` | `boolean` | Aria-busy |
| `BusySpinner` | `ariaCurrent` | `string` | Aria-current |
| `BusySpinner` | `ariaDescribedby` | `string` | Aria-describedby |
| `BusySpinner` | `ariaExpanded` | `boolean` | Aria-expanded |
| `BusySpinner` | `ariaHidden` | `boolean` | Aria-hidden |
| `BusySpinner` | `ariaLabel` | `string` | Aria-label |
| `BusySpinner` | `ariaLabelledby` | `string` | Aria-labelledby |
| `BusySpinner` | `ariaLive` | `string` | Aria-live |
| `BusySpinner` | `ariaPressed` | `string` | Aria-pressed |
| `BusySpinner` | `ariaSelected` | `boolean` | Aria-selected |
| `BusySpinner` | `className` | `string` | Class Name |
| `BusySpinner` | `dir` | `string` | Dir |
| `BusySpinner` | `enter` | `string` | Enter |
| `BusySpinner` | `enterDelay` | `number` | Enter Delay |
| `BusySpinner` | `lang` | `string` | Lang |
| `BusySpinner` | `overlay` | `boolean` | Overlay |
| `BusySpinner` | `role` | `string` | Role |
| `BusySpinner` | `size` | `string` | Size |
| `BusySpinner` | `skeleton` | `string` | Skeleton |
| `BusySpinner` | `tabIndex` | `number` | Tab Index |
| `BillableHourTimesheet` | `columns` | `[ColumnSpec]` | Table columns |
| `BillableHourTimesheet` | `invoiceRoles` | `[string]` | Roles that can invoice |
| `BillableHourTimesheet` | `itemActions` | `[ItemAction]` | Row actions |
| `BillableHourTimesheet` | `showHeader` | `boolean` | Show the list's own title row? |
| `BillableHourTimesheet` | `statLook` | `string` | Stat display look |
| `BillableHourTimesheet` | `tableLook` | `string` | Table look |
| `BillableHourTimesheet` | `title` | `string` | Section title |
| `BillableHourTimesheet` | `writeOffRoles` | `[string]` | Roles that can write off |
| `BillableHourRasm` | `backId` | `string` | Back button id |
| `BillableHourRasm` | `backKey` | `MessageKey` | Back label |
| `BillableHourRasm` | `detailBodyId` | `string` | Detail body id |
| `BillableHourRasm` | `detailTitleId` | `string` | Detail title id |
| `BillableHourRasm` | `invoiceId` | `string` | Invoice button id |
| `BillableHourRasm` | `invoiceKey` | `MessageKey` | Invoice label |
| `BillableHourRasm` | `invoiceRoles` | `[string]` | Roles that can invoice |
| `BillableHourRasm` | `invoicingKey` | `MessageKey` | Invoicing text |
| `BillableHourRasm` | `listId` | `string` | List id |
| `BillableHourRasm` | `nextId` | `string` | Next button id |
| `BillableHourRasm` | `prevId` | `string` | Previous button id |
| `BillableHourRasm` | `stateId` | `string` | State block id |
| `BillableHourRasm` | `writeOffId` | `string` | Write Off button id |
| `BillableHourRasm` | `writeOffKey` | `MessageKey` | Write Off label |
| `BillableHourRasm` | `writeOffRoles` | `[string]` | Roles that can write off |
| `BillableHourRasm` | `writingOffKey` | `MessageKey` | Writing off text |
| `BillableHourTimesheetInlineButtonRender1` | `action` | `event` | Action |
| `BillableHourTimesheetInlineButtonRender1` | `actionPayload` | `InvoiceHoursClickPayload` | Action Payload |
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
| `BillableHourTimesheetInlineButtonRender1` | `role` | `string` | Role |
| `BillableHourTimesheetInlineButtonRender1` | `size` | `string` | Size |
| `BillableHourTimesheetInlineButtonRender1` | `skeleton` | `string` | Skeleton |
| `BillableHourTimesheetInlineButtonRender1` | `tabIndex` | `number` | Tab Index |
| `BillableHourTimesheetInlineButtonRender1` | `variant` | `string` | Variant |
| `BillableHourTimesheetInlineRoleGate2` | `content` | `trait` | Gated content |
| `BillableHourTimesheetInlineRoleGate2` | `roles` | `[string]` | Visible to roles |
| `BillableHourTimesheetInlineRoleGate2` | `viewerRole` | `string` | Viewer's role |
| `BillableHourTimesheetInlineButtonRender3` | `action` | `event` | Action |
| `BillableHourTimesheetInlineButtonRender3` | `actionPayload` | `WriteOffHoursClickPayload` | Action Payload |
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
| `BillableHourTimesheetInlineButtonRender3` | `role` | `string` | Role |
| `BillableHourTimesheetInlineButtonRender3` | `size` | `string` | Size |
| `BillableHourTimesheetInlineButtonRender3` | `skeleton` | `string` | Skeleton |
| `BillableHourTimesheetInlineButtonRender3` | `tabIndex` | `number` | Tab Index |
| `BillableHourTimesheetInlineButtonRender3` | `variant` | `string` | Variant |
| `BillableHourTimesheetInlineRoleGate4` | `content` | `trait` | Gated content |
| `BillableHourTimesheetInlineRoleGate4` | `roles` | `[string]` | Visible to roles |
| `BillableHourTimesheetInlineRoleGate4` | `viewerRole` | `string` | Viewer's role |

### `std-board`

generic N-column board primitive. `config.columns` is an array of column definitions ({ key, label, icon, variant }); the trait `array/map`s them on `BoardItemsLoaded` into `@entity.boards` where each board carries its filtered items + a count. The render is a `data-grid` over `@entity.boards` (one card per column) whose `renderItem` lambda nests a `data-list` over `@col.items` (the cards in that stage). N is config-driven — pass any number of columns; the outer `data-grid`'s `cols` is bound to `@config.gridCols` so the grid wraps if you exceed it. Topology = loading / viewing_board / viewing_card / adding / error — distinct from the cookie-cutter `loading/browsing/viewing_single/error` CRUD shape. App-level atoms (e.g. std-pipeline) compose std-board via `uses` and add a sibling persistor + extended source entity. `config.boardLook` switches the board body between the default N-column grid ('columns') and a Trello-style wide-column kanban ('kanban-classic'). `viewing_board` listens for REFETCH_QUERY/REFETCH_FILTER/REFETCH_PAGE (the std-search/std-filter/std-pagination wiring targets, no render on refetch — @entity.boards is bound reactively) and can optionally render its own search box (config.bodySearch, default false) and a composed std-filter (config.filterTrait, routed to APPLY_FILTERS); no pagination control is rendered — a board's columns are not a paged list. The board is split into BoardItemBoardModel (the mechanism, no drawing, announces BOARD_SCENE), BoardItemBoard (the web view, draws the scene and forwards the person's events to the model under the same names) and BoardItemBoardRasm (the Rasm view, one grouped list, a state block and an Add button on its own runtime entity), all mounted on one page.

```clojure
uses Board from "std/behaviors/std-board"
```

Entity: `BoardView` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BoardItemBoardModel` | `BoardOptionsLoaded`, `BoardOptionsFailed`, `BoardAskNext`, `BoardItemsLoadedFetched`, `RowsIncluded`, `BoardItemsLoaded`, `BoardItemsLoadFailed`, `BoardItemsSaved`, `BoardItemDeleted`, `BoardItemsSaveFailed`, `OPEN_CARD`, `ADD_CARD`, `MOVE_CARD`, `REORDER_CARD`, `REORDER_POSITION`, `REFETCH_QUERY`, `BoardItemsRelatedLoaded`, `REFETCH_FILTER`, `APPLY_FILTERS`, `BoardFiltersReapplied`, `REFETCH_PAGE`, `BoardChildRowsLoaded`, `BOARD_LINKS_CHANGED`, `BoardLinkRowsLoaded`, `BoardItemsPageLoadedFetched`, `BoardItemsPageLoaded`, `CLOSE_CARD`, `MOVE_PICKED`, `DELETE_CARD`, `DELETED`, `DELETE_REFUSED`, `SAVE_CARD`, `CANCEL_ADD` | `GUARDED_DELETE`, `IncludeRows`, `BoardItemsLoadedFetched`, `BoardItemsPageLoadedFetched`, `BoardFiltersReapplied`, `BoardChildRowsLoaded`, `BoardLinkRowsLoaded`, `BoardItemsRelatedLoaded`, `BOARD_SCENE`, `BoardItemsLoaded`, `BoardItemsPageLoaded`, `BoardItemsLoadFailed`, `BoardItemsSaved`, `BoardItemDeleted`, `BoardItemsSaveFailed`, `BoardOptionsLoaded`, `BoardOptionsFailed`, `BoardAskNext` |
| `BoardItemBoard` | `BOARD_SCENE`, `REFETCH_QUERY`, `REORDER_POSITION`, `APPLY_FILTERS` | `OPEN_CARD`, `CARD_LINK_OPENED`, `CLOSE_CARD`, `ADD_CARD`, `CANCEL_ADD`, `SAVE_CARD`, `MOVE_PICKED`, `MOVE_CARD`, `REORDER_CARD`, `REORDER_POSITION`, `DELETE_CARD`, `REFETCH_QUERY`, `APPLY_FILTERS`, `BOARD_SEARCH_PRESSED`, `BOARD_POSITION_PRESSED`, `BOARD_FILTERS_PRESSED`, `EDIT_CARD`, `QUICK_EDIT_CARD` |
| `BoardItemBoardRasm` | `BOARD_SCENE`, `BOARD_ROW_PRESSED`, `BOARD_ADD_PRESSED` | `RASM_STATE_SET`, `RASM_LIST_ROWS`, `RASM_PRESS_SET`, `BOARD_CARD_SCENE`, `BOARD_ADD_SCENE`, `CARD_OPENED`, `ADD_CARD` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BoardItemBoardModel` | `addForm` | `string` | Which form adds a card? |
| `BoardItemBoardModel` | `cardPanel` | `boolean` | Does the board show its own card panel? |
| `BoardItemBoardModel` | `childRowsField` | `field` | Which field holds the card a child row belongs to? |
| `BoardItemBoardModel` | `columns` | `[BoardColumnSpec]` | Columns |
| `BoardItemBoardModel` | `formFields` | `[field]` | New-card fields |
| `BoardItemBoardModel` | `groupByField` | `field` | Group-by field |
| `BoardItemBoardModel` | `linksEntity` | `entity` | Entity of the link rows |
| `BoardItemBoardModel` | `matchField` | `field` | Only show cards whose field has one value? |
| `BoardItemBoardModel` | `matchValue` | `string` | The value matchField must equal |
| `BoardItemBoardModel` | `maxRows` | `number` | Board card cap |
| `BoardItemBoardModel` | `pageSize` | `number` | Fetch page size |
| `BoardItemBoardModel` | `parentField` | `field` | Which field ties these rows to the page's record? |
| `BoardItemBoardModel` | `relatedEntity` | `entity` | Related entity |
| `BoardItemBoardModel` | `relatedMaxRows` | `number` | Related rows matched per search |
| `BoardItemBoardModel` | `relatedSearchField` | `field` | Related search field |
| `BoardItemBoardModel` | `relationFields` | `[BoardRelationField]` | Which relation fields does the add form pick from? |
| `BoardItemBoardModel` | `relationsIncluded` | `boolean` | Do the loaded rows pass through relation includes? |
| `BoardItemBoardModel` | `scopeField` | `field` | Only show cards owned by the signed-in user? |
| `BoardItemBoardModel` | `searchField` | `field` | Which column does the search box match against? |
| `BoardItemBoardModel` | `searchRelation` | `field` | Search through relation |
| `BoardItemBoardModel` | `showLinks` | `boolean` | Show links between cards |
| `BoardItemBoard` | `addLabel` | `string` | Add button label |
| `BoardItemBoard` | `addPlacement` | `string` | Add button placement |
| `BoardItemBoard` | `boardLook` | `string` | Board look |
| `BoardItemBoard` | `bodyContent` | `render-ui` | Body content tree |
| `BoardItemBoard` | `bodySearch` | `boolean` | Show the board's own search box? |
| `BoardItemBoard` | `cardActions` | `[ItemAction]` | Card panel action list |
| `BoardItemBoard` | `cardActionsContent` | `render-ui` | Card panel actions |
| `BoardItemBoard` | `cardChildGroups` | `[CardChildGroup]` | Expandable child lists on each card |
| `BoardItemBoard` | `cardChildOpenEvent` | `string` | Event a child row emits when clicked |
| `BoardItemBoard` | `cardDescriptionBinding` | `string` | Card description binding |
| `BoardItemBoard` | `cardEnter` | `string` | Card entrance |
| `BoardItemBoard` | `cardIdBinding` | `string` | Card id binding |
| `BoardItemBoard` | `cardLinks` | `[CardLink]` | Named links on each card |
| `BoardItemBoard` | `cardLook` | `string` | Card look |
| `BoardItemBoard` | `cardNotesBinding` | `string` | Card notes binding |
| `BoardItemBoard` | `cardQuickEdit` | `boolean` | Show an Edit button on each card? |
| `BoardItemBoard` | `cardStageBinding` | `string` | Card stage binding |
| `BoardItemBoard` | `cardStageVariantBinding` | `string` | Card stage badge colour binding |
| `BoardItemBoard` | `cardTitleBinding` | `string` | Card title binding |
| `BoardItemBoard` | `columnLabels` | `[string]` | Column labels |
| `BoardItemBoard` | `draggable` | `boolean` | Drag cards |
| `BoardItemBoard` | `filterTrait` | `trait` | Filter bar |
| `BoardItemBoard` | `formFields` | `[field]` | New-card fields |
| `BoardItemBoard` | `gridCols` | `number` | Grid columns |
| `BoardItemBoard` | `kanbanClassicBodyContent` | `render-ui` | Kanban classic body content tree |
| `BoardItemBoard` | `openEvent` | `event` | What does a card's Open button do? |
| `BoardItemBoard` | `searchPlaceholder` | `string` | Search box placeholder text |
| `BoardItemBoard` | `showHeader` | `boolean` | Show the board's own title row? |
| `BoardItemBoard` | `title` | `string` | Board title |
| `BoardItemBoard` | `toolbarActions` | `[ItemAction]` | Buttons beside the Add button |
| `BoardItemBoard` | `viewerRole` | `string` | Viewer's role |
| `BoardItemBoardRasm` | `addId` | `string` | Add button id |
| `BoardItemBoardRasm` | `addShown` | `boolean` | Add button shown |
| `BoardItemBoardRasm` | `listId` | `string` | Board list id |
| `BoardItemBoardRasm` | `stateId` | `string` | Board state block id |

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

std-browse as a Function: the browse list split into a model and two views. BrowseItemModel owns the fetch + REFETCH (query/filter/page) state machine, the parent scope, the relation search, the kept-copy ask and hand-off (BROWSE_ASK/BROWSE_ROWS) and the refresh-failure notice, and announces every change as BROWSE_SCENE { phase opening|reopening|loaded|failed|reshown, data, totalCount, page, pageCount, parentId, kept, keptKey, error }. BrowseItemBrowse is the web view: it draws the scene as the single data-grid primitive (or one of the other looks) and hands the search box, filter bar, pager and master-detail close back as REFETCH_QUERY_PRESSED, REFETCH_FILTER_PRESSED, REFETCH_PAGE_PRESSED and BROWSE_RESHOW_PRESSED; its row clicks and row actions (VIEW / itemClickEvent, EDIT, TOGGLE, DELETE, reorderEvent) are its own. Each `fields[]` entry accepts `{ name, label, variant }` plus optional `referenceEntity` + `displayField` to render a foreign-key column as the joined entity's display value (data-grid resolves @list[referenceEntity] at render time when both keys are present). `browseLook` (table default / dense / feed / gallery / master-detail / triage / list) selects one of the render bodies; master-detail is a split record view driven by the view's guarded VIEW/CLOSE arms. BrowseItemRasm is the Rasm view: from the same scene it drives a std-rasm-list of rows, a std-rasm-state block (loading, empty, error), a std-rasm-pressable pager (previous, next) with a std-rasm-text page counter by id, shows a kept copy's rows while the list opens, and hands the list's row and trailing presses, the pager and a std-rasm-textfield search back as ROW_PRESSED, ROW_ACTION_PRESSED, REFETCH_PAGE_PRESSED and REFETCH_QUERY_PRESSED.

```clojure
uses Browse from "std/behaviors/std-browse"
```

Entity: `BrowseItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MasterListView` | `DataListLoadFailed`, `DataListLoaded` | `VIEW` |
| `BrowseItemModel` | `BrowseItemLoadedFetched`, `RowsIncluded`, `SET_SCOPE`, `BrowseItemLoaded`, `BrowseItemLoadFailed`, `REFETCH_QUERY`, `BrowseItemRelatedLoaded`, `REFETCH_FILTER`, `APPLY_FILTERS`, `REFETCH_PAGE`, `BrowseFiltersReapplied`, `BROWSE_RESHOW` | `BrowseFiltersReapplied`, `IncludeRows`, `BrowseItemLoadedFetched`, `BROWSE_ASK`, `BROWSE_ROWS`, `BrowseItemRelatedLoaded`, `BrowseItemLoaded`, `BrowseItemLoadFailed`, `BROWSE_SCENE` |
| `BrowseItemBrowse` | `BROWSE_SCENE`, `VIEW`, `CLOSE`, `REFETCH_QUERY`, `REFETCH_FILTER`, `REFETCH_PAGE` | `BrowseMasterRows`, `VIEW`, `EDIT`, `TOGGLE`, `DELETE`, `REFETCH_QUERY_PRESSED`, `REFETCH_FILTER_PRESSED`, `REFETCH_PAGE_PRESSED`, `BROWSE_RESHOW_PRESSED` |
| `BrowseItemRasm` | `BROWSE_SCENE`, `BROWSE_KEPT`, `BROWSE_ROW_PICKED`, `BROWSE_ROW_TRAIL`, `BROWSE_ROW_ACTION`, `BROWSE_SEARCH_CHANGED`, `BROWSE_PREV`, `BROWSE_NEXT` | `RASM_LIST_ROWS`, `RASM_STATE_SET`, `RASM_PRESS_SET`, `RASM_TEXT_SET`, `ROW_PRESSED`, `ROW_ACTION_PRESSED`, `ITEM_ACTION_PRESSED`, `REFETCH_PAGE_PRESSED`, `REFETCH_QUERY_PRESSED` |
| `BrowseItemKeptCache` | `ASKED`, `CACHE_READ`, `CACHE_MISSED`, `ANSWERED`, `CACHE_KEPT`, `CLEAR`, `CACHE_LISTED`, `CACHE_OTHERS_LISTED` | `BrowseKeptRead` |
| `BrowseItemBrowseInlineBrowseKeptView1` | `BROWSE_KEPT`, `BROWSE_LIVE` | `BROWSE_ASK`, `VIEW` |
| `BrowseItemBrowseInlineBrowseKeptView2` | `BROWSE_KEPT`, `BROWSE_LIVE` | `BROWSE_ASK`, `VIEW` |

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
| `MasterListView` | `groups` | `[ui-data-list::DataListGroupsItem]` | Groups |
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
| `MasterListView` | `pageSize` | `number` | Page Size |
| `MasterListView` | `positionEvent` | `string` | Position Event |
| `MasterListView` | `relationsData` | `Map<string,[ui-data-list::DataListRelationsDataValueItem]>` | Relations Data |
| `MasterListView` | `reorderEvent` | `event` | Reorder Event |
| `MasterListView` | `reorderable` | `boolean` | Reorderable |
| `MasterListView` | `role` | `string` | Role |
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
| `BrowseItemModel` | `excludeMatchField` | `field` | Which field leaves rows out when it holds a given value? |
| `BrowseItemModel` | `excludeMatchValue` | `string` | What value leaves a row out? |
| `BrowseItemModel` | `excludeOwnField` | `field` | Leave out records the signed-in user raised? |
| `BrowseItemModel` | `initialFilterField` | `field` | Which field does the first load filter on? |
| `BrowseItemModel` | `initialFilterValue` | `string` | What value does the first load filter for? |
| `BrowseItemModel` | `keptCopy` | `boolean` | Keep a copy in the browser? |
| `BrowseItemModel` | `keptKey` | `string` | Kept copy key |
| `BrowseItemModel` | `keptView` | `string` | Where is the kept copy drawn? |
| `BrowseItemModel` | `matchField` | `field` | Which field must every row match? |
| `BrowseItemModel` | `matchValue` | `string` | What value must the match field equal? |
| `BrowseItemModel` | `maxRows` | `number` | Most rows per load |
| `BrowseItemModel` | `orderBy` | `string` | Which field orders the list? |
| `BrowseItemModel` | `pageSize` | `number` | How many rows to fetch per page? |
| `BrowseItemModel` | `parentField` | `field` | Which field ties these rows to the page's record? |
| `BrowseItemModel` | `relatedEntity` | `entity` | Related entity |
| `BrowseItemModel` | `relatedSearchField` | `field` | Related search field |
| `BrowseItemModel` | `relationsIncluded` | `boolean` | Do the loaded rows pass through relation includes? |
| `BrowseItemModel` | `scopeField` | `field` | Only show records owned by the signed-in user? |
| `BrowseItemModel` | `searchField` | `field` | Which column does the search box match against? |
| `BrowseItemModel` | `searchRelation` | `field` | Search through relation |
| `BrowseItemModel` | `whenUnscoped` | `string` | What does a parent-scoped list show before a parent is picked? |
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
| `BrowseItemBrowse` | `fitHeight` | `boolean` | Fit the list to the window height? |
| `BrowseItemBrowse` | `galleryBodyContent` | `render-ui` | Gallery look body |
| `BrowseItemBrowse` | `gap` | `string` | Spacing between rows |
| `BrowseItemBrowse` | `imageField` | `field` | Which field holds the row image? |
| `BrowseItemBrowse` | `imageLook` | `string` | Image look |
| `BrowseItemBrowse` | `itemActions` | `[ItemAction]` | What actions can users take on each row? |
| `BrowseItemBrowse` | `itemClickEvent` | `event` | Which event does clicking a row fire? |
| `BrowseItemBrowse` | `itemEnter` | `string` | Row entrance |
| `BrowseItemBrowse` | `listBodyContent` | `render-ui` | List look body |
| `BrowseItemBrowse` | `masterDetailBodyContent` | `render-ui` | Master-detail look body (no selection) |
| `BrowseItemBrowse` | `masterDetailRecordBodyContent` | `render-ui` | Master-detail look body (record open) |
| `BrowseItemBrowse` | `maxInlineActions` | `number` | How many row actions to show before collapsing? |
| `BrowseItemBrowse` | `mobileCard` | `MobileCardSpec` | Phone card layout |
| `BrowseItemBrowse` | `reorderEvent` | `event` | Event fired when a row is dragged |
| `BrowseItemBrowse` | `rowLook` | `string` | How do the rows look? (list look) |
| `BrowseItemBrowse` | `searchInFilterBar` | `boolean` | Put the search box in the filter bar? |
| `BrowseItemBrowse` | `searchPlaceholder` | `string` | Search box placeholder text |
| `BrowseItemBrowse` | `selectEvent` | `event` | Event fired when the ticked rows change |
| `BrowseItemBrowse` | `selectable` | `boolean` | Show row selection checkboxes? |
| `BrowseItemBrowse` | `singlePagePager` | `string` | Show the pager when there is only one page? |
| `BrowseItemBrowse` | `sortBy` | `string` | Sort rows by (list look) |
| `BrowseItemBrowse` | `sortDirection` | `string` | Sort direction (list look) |
| `BrowseItemBrowse` | `surface` | `string` | Paint a surface behind the list? |
| `BrowseItemBrowse` | `triageBodyContent` | `render-ui` | Triage look body |
| `BrowseItemBrowse` | `viewerRole` | `string` | Viewer's role |
| `BrowseItemBrowse` | `whenEmpty` | `string` | How does an empty list look? (list look) |
| `BrowseItemRasm` | `emptyKey` | `MessageKey` | Empty title key |
| `BrowseItemRasm` | `failedKey` | `MessageKey` | Load failed key |
| `BrowseItemRasm` | `itemActions` | `[BrowseRasmAction]` | Row actions |
| `BrowseItemRasm` | `listId` | `string` | List id |
| `BrowseItemRasm` | `markField` | `field` | Row mark field |
| `BrowseItemRasm` | `nextId` | `string` | Next id |
| `BrowseItemRasm` | `pagerId` | `string` | Page counter id |
| `BrowseItemRasm` | `prevId` | `string` | Previous id |
| `BrowseItemRasm` | `rowEntity` | `entity` | Row entity |
| `BrowseItemRasm` | `stateId` | `string` | State id |
| `BrowseItemRasm` | `subtitleField` | `field` | Row subtitle field |
| `BrowseItemRasm` | `titleField` | `field` | Row title field |
| `BrowseItemRasm` | `trailField` | `field` | Row trailing field |
| `BrowseItemRasm` | `viewerRole` | `string` | Viewer's role |
| `BrowseItemKeptCache` | `store` | `string` | Store |
| `BrowseItemBrowseInlineBrowseKeptView1` | `askOnMount` | `boolean` | Ask for the copy on open? |
| `BrowseItemBrowseInlineBrowseKeptView1` | `browseLook` | `string` | Look |
| `BrowseItemBrowseInlineBrowseKeptView1` | `cols` | `number` | Grid columns |
| `BrowseItemBrowseInlineBrowseKeptView1` | `columns` | `[std-browse-kept::ColumnSpec]` | Columns |
| `BrowseItemBrowseInlineBrowseKeptView1` | `displayPageSize` | `number` | Rows shown per page |
| `BrowseItemBrowseInlineBrowseKeptView1` | `emptyDescription` | `string` | Empty-state description |
| `BrowseItemBrowseInlineBrowseKeptView1` | `emptyIcon` | `string` | Empty-state icon |
| `BrowseItemBrowseInlineBrowseKeptView1` | `emptyTitle` | `string` | Empty-state title |
| `BrowseItemBrowseInlineBrowseKeptView1` | `fields` | `[std-browse-kept::BrowseFieldSpec]` | Fields |
| `BrowseItemBrowseInlineBrowseKeptView1` | `gap` | `string` | Grid gap |
| `BrowseItemBrowseInlineBrowseKeptView1` | `imageField` | `field` | Image field |
| `BrowseItemBrowseInlineBrowseKeptView1` | `imageLook` | `string` | Image look |
| `BrowseItemBrowseInlineBrowseKeptView1` | `itemActions` | `[std-browse-kept::ItemAction]` | Row actions |
| `BrowseItemBrowseInlineBrowseKeptView1` | `itemClickEvent` | `event` | Row click event |
| `BrowseItemBrowseInlineBrowseKeptView1` | `keptKey` | `string` | Kept copy key |
| `BrowseItemBrowseInlineBrowseKeptView1` | `maxInlineActions` | `number` | Inline actions |
| `BrowseItemBrowseInlineBrowseKeptView1` | `mobileCard` | `std-browse-kept::MobileCardSpec` | Phone card layout |
| `BrowseItemBrowseInlineBrowseKeptView1` | `surface` | `string` | Surface |
| `BrowseItemBrowseInlineBrowseKeptView1` | `viewerRole` | `string` | Viewer role |
| `BrowseItemBrowseInlineBrowseKeptView2` | `askOnMount` | `boolean` | Ask for the copy on open? |
| `BrowseItemBrowseInlineBrowseKeptView2` | `browseLook` | `string` | Look |
| `BrowseItemBrowseInlineBrowseKeptView2` | `cols` | `number` | Grid columns |
| `BrowseItemBrowseInlineBrowseKeptView2` | `columns` | `[std-browse-kept::ColumnSpec]` | Columns |
| `BrowseItemBrowseInlineBrowseKeptView2` | `displayPageSize` | `number` | Rows shown per page |
| `BrowseItemBrowseInlineBrowseKeptView2` | `emptyDescription` | `string` | Empty-state description |
| `BrowseItemBrowseInlineBrowseKeptView2` | `emptyIcon` | `string` | Empty-state icon |
| `BrowseItemBrowseInlineBrowseKeptView2` | `emptyTitle` | `string` | Empty-state title |
| `BrowseItemBrowseInlineBrowseKeptView2` | `fields` | `[std-browse-kept::BrowseFieldSpec]` | Fields |
| `BrowseItemBrowseInlineBrowseKeptView2` | `gap` | `string` | Grid gap |
| `BrowseItemBrowseInlineBrowseKeptView2` | `imageField` | `field` | Image field |
| `BrowseItemBrowseInlineBrowseKeptView2` | `imageLook` | `string` | Image look |
| `BrowseItemBrowseInlineBrowseKeptView2` | `itemActions` | `[std-browse-kept::ItemAction]` | Row actions |
| `BrowseItemBrowseInlineBrowseKeptView2` | `itemClickEvent` | `event` | Row click event |
| `BrowseItemBrowseInlineBrowseKeptView2` | `keptKey` | `string` | Kept copy key |
| `BrowseItemBrowseInlineBrowseKeptView2` | `maxInlineActions` | `number` | Inline actions |
| `BrowseItemBrowseInlineBrowseKeptView2` | `mobileCard` | `std-browse-kept::MobileCardSpec` | Phone card layout |
| `BrowseItemBrowseInlineBrowseKeptView2` | `surface` | `string` | Surface |
| `BrowseItemBrowseInlineBrowseKeptView2` | `viewerRole` | `string` | Viewer role |

### `std-browse-kept`

a std-browse list's kept copy in the browser. Beside a list whose keptCopy knob is on, BrowseKeptCache keeps the rows of its arrival load (std-answer-cache, per viewer) and BrowseKeptView, drawn by the call site just above the list with the list's columns and actions, shows them at once on the next visit (a skeleton when none are kept) until the live rows land.

```clojure
uses BrowseKept from "std/behaviors/std-browse-kept"
```

Entity: `BrowseItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BrowseKeptCache` | `ASKED`, `CACHE_READ`, `CACHE_MISSED`, `ANSWERED`, `CACHE_KEPT`, `CLEAR`, `CACHE_LISTED`, `CACHE_OTHERS_LISTED` | `BrowseKeptRead` |
| `BrowseKeptView` | `BROWSE_KEPT`, `BROWSE_LIVE` | `BROWSE_ASK`, `VIEW` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BrowseKeptCache` | `store` | `string` | Store |
| `BrowseKeptView` | `askOnMount` | `boolean` | Ask for the copy on open? |
| `BrowseKeptView` | `browseLook` | `string` | Look |
| `BrowseKeptView` | `cols` | `number` | Grid columns |
| `BrowseKeptView` | `columns` | `[ColumnSpec]` | Columns |
| `BrowseKeptView` | `displayPageSize` | `number` | Rows shown per page |
| `BrowseKeptView` | `emptyDescription` | `string` | Empty-state description |
| `BrowseKeptView` | `emptyIcon` | `string` | Empty-state icon |
| `BrowseKeptView` | `emptyTitle` | `string` | Empty-state title |
| `BrowseKeptView` | `fields` | `[BrowseFieldSpec]` | Fields |
| `BrowseKeptView` | `gap` | `string` | Grid gap |
| `BrowseKeptView` | `imageField` | `field` | Image field |
| `BrowseKeptView` | `imageLook` | `string` | Image look |
| `BrowseKeptView` | `itemActions` | `[ItemAction]` | Row actions |
| `BrowseKeptView` | `itemClickEvent` | `event` | Row click event |
| `BrowseKeptView` | `keptKey` | `string` | Kept copy key |
| `BrowseKeptView` | `maxInlineActions` | `number` | Inline actions |
| `BrowseKeptView` | `mobileCard` | `MobileCardSpec` | Phone card layout |
| `BrowseKeptView` | `surface` | `string` | Surface |
| `BrowseKeptView` | `viewerRole` | `string` | Viewer role |

### `std-calendar`

std-calendar as a Function, split into a model and a web view. CalendarEventCalendarModel owns the fetch, the range (SELECT_DAY), the week (CALENDAR_PREV_WEEK / CALENDAR_NEXT_WEEK), search (REFETCH_QUERY, with a relation search), filters (REFETCH_FILTER), the caps and RETRY, and announces CALENDAR_SCENE { scene } with phase loading|loaded|failed, the rows (rowWhen applied), the selected range, the week anchor and the start column. CalendarEventCalendar is the web view: `config.calendarLook` draws the scene as the month grid + upcoming events ('month'), a day-grouped agenda list ('agenda-list') or a 7-column week timeline ('week-timeline'), and hands presses back as *_PRESSED. CalendarEventCalendarRasm is the Rasm view: it drives a std-rasm-calendar (week or month) from the same scene and hands event presses and week moves back. A consumer composes the model and the views it shows, rebinds both with `linkedEntity`, puts fetch knobs (scopeField, parentField, rowWhen, include, startField, searchField, caps, relation search) on the model and presentation knobs on the view, and restates the model's `<View>.*_PRESSED` listens and the view's `<Model>.CALENDAR_SCENE` listen. External SELECT_DAY / REFETCH_QUERY / REFETCH_FILTER / week events go to the model.

```clojure
uses Calendar from "std/behaviors/std-calendar"
```

Entity: `CalendarEvent` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CalendarEventCalendarModel` | `CalendarEventRelatedLoaded`, `CalendarEventLoadedFetched`, `RowsIncluded`, `CalendarEventLoaded`, `CalendarEventLoadFailed`, `SELECT_DAY`, `CALENDAR_PREV_WEEK`, `CALENDAR_NEXT_WEEK`, `REFETCH_QUERY`, `REFETCH_FILTER`, `RETRY` | `IncludeRows`, `CalendarEventLoadedFetched`, `CalendarEventRelatedLoaded`, `CalendarEventLoaded`, `CalendarEventLoadFailed`, `CALENDAR_SCENE` |
| `CalendarEventCalendar` | `CALENDAR_SCENE`, `SELECT_DAY`, `CALENDAR_PREV_WEEK`, `CALENDAR_NEXT_WEEK`, `REFETCH_QUERY`, `REFETCH_FILTER`, `RETRY` | `SELECT_DAY_PRESSED`, `CALENDAR_PREV_WEEK_PRESSED`, `CALENDAR_NEXT_WEEK_PRESSED`, `REFETCH_QUERY_PRESSED`, `REFETCH_FILTER_PRESSED`, `RETRY_PRESSED`, `CALENDAR_EVENT_OPENED` |
| `CalendarEventCalendarRasm` | `CALENDAR_SCENE`, `CALENDAR_RASM_EVENT_TAPPED`, `CALENDAR_RASM_NAVIGATED` | `RASM_CALENDAR_SET`, `CALENDAR_PREV_WEEK_PRESSED`, `CALENDAR_NEXT_WEEK_PRESSED`, `CALENDAR_EVENT_OPENED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CalendarEventCalendarModel` | `maxRows` | `number` | Calendar event cap |
| `CalendarEventCalendarModel` | `parentField` | `field` | Which field ties these rows to the page's record? |
| `CalendarEventCalendarModel` | `relatedEntity` | `entity` | Related entity |
| `CalendarEventCalendarModel` | `relatedMaxRows` | `number` | Related rows matched per search |
| `CalendarEventCalendarModel` | `relatedSearchField` | `field` | Related search field |
| `CalendarEventCalendarModel` | `relationsIncluded` | `boolean` | Do the loaded rows pass through relation includes? |
| `CalendarEventCalendarModel` | `rowWhen` | `SExpr` | Which rows does the calendar show? |
| `CalendarEventCalendarModel` | `scopeField` | `field` | Only show entries owned by the signed-in user? |
| `CalendarEventCalendarModel` | `searchField` | `field` | Which column does the search box match against? |
| `CalendarEventCalendarModel` | `searchRelation` | `field` | Search through relation |
| `CalendarEventCalendarModel` | `startField` | `field` | Start field |
| `CalendarEventCalendar` | `agendaGroupBy` | `field` | Agenda group-by field |
| `CalendarEventCalendar` | `agendaItemActions` | `[ItemAction]` | Agenda item actions |
| `CalendarEventCalendar` | `agendaListBodyContent` | `render-ui` | Agenda list body content tree |
| `CalendarEventCalendar` | `badgeBinding` | `string` | Badge binding |
| `CalendarEventCalendar` | `bodyContent` | `render-ui` | Body content tree |
| `CalendarEventCalendar` | `bodySearch` | `boolean` | Show the calendar's own search box? |
| `CalendarEventCalendar` | `calendarLook` | `string` | Calendar look |
| `CalendarEventCalendar` | `descriptionBinding` | `string` | Description binding |
| `CalendarEventCalendar` | `errorContent` | `render-ui` | Error content tree |
| `CalendarEventCalendar` | `fields` | `[CalendarFieldSpec]` | Upcoming-events columns |
| `CalendarEventCalendar` | `filterBarLook` | `string` | Filter bar look |
| `CalendarEventCalendar` | `filters` | `[FilterSpec]` | Which filters should appear above the calendar? |
| `CalendarEventCalendar` | `onEventClick` | `event` | On Event Click |
| `CalendarEventCalendar` | `searchPlaceholder` | `string` | Search box placeholder text |
| `CalendarEventCalendar` | `showHeader` | `boolean` | Show the calendar's header row? |
| `CalendarEventCalendar` | `startField` | `field` | Start field |
| `CalendarEventCalendar` | `tableLook` | `string` | Table look |
| `CalendarEventCalendar` | `timeBinding` | `string` | Time binding |
| `CalendarEventCalendar` | `title` | `string` | Title |
| `CalendarEventCalendar` | `titleBinding` | `string` | Title binding |
| `CalendarEventCalendar` | `viewerRole` | `string` | Viewer's role |
| `CalendarEventCalendar` | `weekTimelineBodyContent` | `render-ui` | Week timeline body content tree |
| `CalendarEventCalendarRasm` | `calendarId` | `string` | Calendar kit id |
| `CalendarEventCalendarRasm` | `mode` | `string` | Calendar mode |
| `CalendarEventCalendarRasm` | `onEventClick` | `event` | On Event Click |
| `CalendarEventCalendarRasm` | `startField` | `field` | Start field |
| `CalendarEventCalendarRasm` | `titleBinding` | `string` | Title binding |

### `std-canvas-theme`

the drawing axes a native canvas paints with, resolved from the merged theme tokens (twin of orbital-core canvas_theme.rs, pinned by 124 Chromium fixtures). CANVAS_THEME_RESOLVE reads the color, typography, radii and type-scale tokens plus the diagram, geometry and surface strings (an absent token is the empty string) and emits CANVAS_THEME_RESULT: the 22 tones, the 8 series, the ground and surfaces as the rgb() or rgba() text Chromium computes, strokes, dash and dot lists, fill, marker, label, text sizes and corner. A missing series color rotates the primary hue in oklch by 45 degrees per step; hex, rgb() and rgba() tokens parse, any other form stays unresolved.

```clojure
uses CanvasTheme from "std/behaviors/std-canvas-theme"
```

Entity: `CanvasThemeRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CtMerge` | `THEME_KEYS`, `THEME_RESOLVE`, `THEME_MERGE`, `THEME_CSS_VARS`, `THEME_CSS_TEXT`, `THEME_CSS_SHEET`, `THEME_FONT_REFS`, `THEME_CARRY` | `THEME_KEYS_RESULT`, `THEME_RESOLVED`, `THEME_MERGED`, `THEME_CSS_VARS_RESULT`, `THEME_CSS_TEXT_RESULT`, `THEME_CSS_SHEET_RESULT`, `THEME_FONT_REFS_RESULT`, `THEME_CARRIED` |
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

a team-chat workspace laid out like Slack, for any conversation data; every trait reads only its own entity, so a consumer rebinds each one onto its own message, membership, person and channel entities (the field names here are the contract) and wires the emits to its persistor. WorkspaceShell lays out the columns: the rail (ChannelRail over PeopleRail), the open conversation (ConversationHeader, MessageFeed, MessageComposer) and the side panels (ThreadPanel, MembersPanel, PeoplePicker), which open beside the conversation and never cover it; on a phone the rail and the conversation take turns, with a back button in the header. ChannelRail lists the viewer's channel memberships under Channels with a New channel button (CHANNEL_PICKED opens one, NEW_CHANNEL_REQUESTED asks the consumer for a create form) and hands the direct messages' unread counts to PeopleRail, which lists everyone else under Direct messages; clicking a person emits PERSON_PICKED, for std-conversation's DirectMessageOpener, with no menu in between. ConversationHeader shows the name, topic, Private and Archived badges, the member count (opens the members) and Pinned. MessageFeed lists the conversation's messages (not thread replies) through the data-list feed variant: grouped per author, day dividers, hover actions (Reply in thread, Pin, plus the consumer's extraActions) and an N replies line that opens the thread. MessageComposer writes a message (Message #name) with an emoji picker and the consumer's tools as icon buttons and emits SEND_MESSAGE { data } for std-conversation's MessagePersistor. ThreadPanel shows the thread (first message, replies, a reply box that sends with threadRootId) or the pinned messages; MembersPanel the members with Add people; PeoplePicker the roster to add from (MEMBER_PICKED, for MemberAdder). REFRESH reloads after a write. The rails, the header and the feed are drawn in the browser: each reads through a host trait (ChannelRailData, PeopleRailData, ConversationHeaderData, MessageFeedData, which read the viewer and their rows) and keeps its last answer in the browser (the …Cache traits, std-answer-cache), so a return paints at once and the host's answer repaints it.

```clojure
uses ChatWorkspace from "std/behaviors/std-chat-workspace"
```

Entity: `WorkspaceMessage` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WorkspaceShell` | `CONVERSATION_OPEN`, `CONVERSATION_CLOSE` | `CONVERSATION_OPENED`, `CONVERSATION_CLOSED` |
| `ChannelRail` | `RAIL_SET`, `RAIL_FAILED`, `CHANNEL_ROW`, `OPEN_CHANNEL_NAME`, `NEW_CHANNEL`, `MARK_OPEN` | `CHANNEL_PICKED`, `DIRECT_UNREAD`, `NEW_CHANNEL_REQUESTED` |
| `ChannelRailData` | `RELOAD`, `RailMembershipsLoaded`, `RailLoadFailed` | `RAIL_FED`, `MY_CHANNELS`, `RAIL_FAILED`, `RailLoadFailed` |
| `ChannelRailCache` | `ASKED`, `CACHE_READ`, `CACHE_MISSED`, `ANSWERED`, `CACHE_KEPT`, `CLEAR`, `CACHE_LISTED`, `CACHE_OTHERS_LISTED` | `RailCached` |
| `ChannelBrowser` | `BROWSE_OPEN`, `BROWSE_CLOSE`, `JOINED`, `BROWSE_FED`, `JOIN_ROW`, `BROWSE_FAILED` | `BROWSE_REQUESTED`, `JOIN_PRESSED` |
| `ChannelBrowserData` | `BROWSE_REQUESTED`, `BrowseChannelsLoaded`, `BrowseLoadFailed`, `JOIN_PRESSED` | `BROWSE_FED`, `BROWSE_FAILED`, `CHANNEL_JOIN`, `BrowseLoadFailed` |
| `PeopleRail` | `PEOPLE_SET`, `UNREAD`, `PEOPLE_FAILED`, `NEW_MESSAGE`, `NEW_MESSAGE_CANCEL`, `PERSON_ROW`, `OPENED` | `PERSON_PICKED` |
| `PeopleRailData` | `RailPeopleLoaded`, `PeopleLoadFailed` | `PEOPLE_FED`, `PEOPLE_FAILED`, `PeopleLoadFailed` |
| `PeopleRailCache` | `ASKED`, `CACHE_READ`, `CACHE_MISSED`, `ANSWERED`, `CACHE_KEPT`, `CLEAR`, `CACHE_LISTED`, `CACHE_OTHERS_LISTED` | `PeopleCached` |
| `ConversationHeader` | `CONVERSATION_SHOWN`, `HEADER_SET`, `PAINT`, `MEMBERS_COUNTED` | `HEADER_BACK`, `MEMBERS_OPEN`, `PINNED_OPEN`, `PAINT`, `SEARCH_OPEN` |
| `ConversationHeaderData` | `CONVERSATION_SHOWN`, `HeaderChannelLoaded`, `HeaderLoadFailed` | `HEADER_FED`, `HeaderLoadFailed` |
| `ConversationHeaderCache` | `ASKED`, `CACHE_READ`, `CACHE_MISSED`, `ANSWERED`, `CACHE_KEPT`, `CLEAR`, `CACHE_LISTED`, `CACHE_OTHERS_LISTED` | `HeaderCached` |
| `MessageFeed` | `SHOW`, `FEED_SET`, `FEED_FAILED` | `THREAD_OPEN`, `PIN_TOGGLE`, `SENDER_OPEN` |
| `MessageFeedData` | `SHOW`, `REFRESH`, `FeedLoaded`, `FeedRepliesLoaded`, `FeedRepliesLoadFailed`, `FeedPeopleLoaded`, `FeedPeopleLoadFailed`, `FeedPaint`, `FeedLoadFailed` | `FEED_FED`, `FEED_FAILED`, `FeedLoadFailed`, `FeedRepliesLoadFailed`, `FeedRepliesLoaded`, `FeedPeopleLoadFailed`, `FeedPaint` |
| `MessageFeedCache` | `ASKED`, `CACHE_READ`, `CACHE_MISSED`, `ANSWERED`, `CACHE_KEPT`, `CLEAR`, `CACHE_LISTED`, `CACHE_OTHERS_LISTED` | `FeedCached` |
| `MessageComposer` | `OPENED`, `TOOL_PRESSED`, `DRAFT_CHANGED`, `SUGGEST`, `PAINT`, `TAGS_LOADED`, `TAG_SUGGESTION_PICKED`, `EMOJI_PICKED`, `APPEND`, `ATTACHED`, `DETACH`, `SEND` | `SEND_MESSAGE`, `TOOL_USED`, `TAG_PICKED`, `SUGGEST`, `PAINT` |
| `TagSource` | `TagRowsLoaded`, `TagLoadFailed` | `TAGS_LOADED` |
| `ThreadPanel` | `SWITCHED`, `THREAD_SHOW`, `PINNED_SHOW`, `PANEL_CLOSE`, `THREAD_FED`, `REPLY_DRAFT`, `REPLY_QUOTE`, `REPLY_SEND`, `REFRESH`, `PANEL_FAILED`, `PINNED_FED` | `PANEL_CLOSE`, `THREAD_REQUESTED`, `PINNED_REQUESTED`, `REPLY_PRESSED` |
| `ThreadPanelData` | `PanelPeopleLoaded`, `PanelPeopleLoadFailed`, `THREAD_REQUESTED`, `PINNED_REQUESTED`, `ThreadRowsLoaded`, `PinnedRowsLoaded`, `PanelLoadFailed`, `REPLY_PRESSED` | `THREAD_FED`, `PINNED_FED`, `PANEL_FAILED`, `SEND_MESSAGE`, `PanelLoadFailed`, `PanelPeopleLoaded`, `PanelPeopleLoadFailed` |
| `MembersPanel` | `MEMBERS_SHOW`, `HIDE`, `MEMBERS_FED`, `ADD_PEOPLE_PRESSED`, `MEMBER_ROW`, `MEMBER_REMOVE`, `REFRESH`, `MEMBERS_FAILED` | `ADD_PEOPLE`, `MEMBER_OPENED`, `MEMBERS_REQUESTED`, `MEMBER_REMOVE_PRESSED` |
| `MembersPanelData` | `MEMBERS_REQUESTED`, `PanelMembersLoaded`, `MembersLoadFailed`, `MEMBER_REMOVE_PRESSED` | `MEMBERS_FED`, `MEMBERS_FAILED`, `MEMBER_REMOVE_REQUESTED`, `MembersLoadFailed` |
| `MemberCounter` | `COUNT`, `RECOUNT`, `CountMembersLoaded`, `CountLoadFailed` | `MEMBERS_COUNTED`, `CountLoadFailed` |
| `SearchPanel` | `SEARCH_SHOW`, `SWITCHED`, `QUERY_CHANGED`, `SEARCH_RUN`, `SEARCH_FED`, `RESULT_OPEN`, `SEARCH_CLOSE`, `HIDE`, `SEARCH_FAILED` | `SEARCH_RESULT_PICKED`, `SEARCH_REQUESTED` |
| `SearchPanelData` | `SEARCH_REQUESTED`, `SearchRowsLoaded`, `SearchLoadFailed` | `SEARCH_FED`, `SEARCH_FAILED`, `SearchLoadFailed` |
| `PeoplePicker` | `PICK`, `HIDE`, `PICK_MEMBERS_FED`, `REFRESH`, `PICK_PEOPLE_FED`, `PERSON_ADD`, `PICK_FAILED` | `PICK_REQUESTED`, `PERSON_PRESSED` |
| `PeoplePickerData` | `PICK_REQUESTED`, `PickMembersLoaded`, `PickPeopleLoaded`, `PickLoadFailed`, `PERSON_PRESSED` | `PICK_MEMBERS_FED`, `PICK_PEOPLE_FED`, `PICK_FAILED`, `MEMBER_PICKED`, `PickLoadFailed`, `PickMembersLoaded` |
| `ChannelBrowserRasm` | `BROWSE_TOGGLED`, `BROWSE_RETRY`, `BROWSE_FED`, `JOINED`, `BROWSE_PAINT`, `BROWSE_FAILED`, `CHANNEL_ROW_PICKED` | `BROWSE_PAINT`, `RASM_VISIBLE`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `BROWSE_REQUESTED`, `JOIN_PRESSED` |
| `ThreadPanelRasm` | `SWITCHED`, `THREAD_SHOW`, `PINNED_OPEN_PRESSED`, `OTHER_PANEL_OPENED`, `PINNED_SHOW`, `PANEL_CLOSE`, `THREAD_FED`, `PINNED_FED`, `PANEL_FAILED`, `PANEL_RETRY`, `REFRESH`, `MESSAGE_PRESSED`, `REPLY_SEND_TAPPED`, `REPLY_SUBMITTED` | `RASM_VISIBLE`, `RASM_TEXT_SET`, `RASM_STATE_SET`, `RASM_CHAT_LOADING`, `RASM_CHAT_MESSAGES`, `RASM_FORM_SET`, `RASM_FORM_SUBMIT`, `THREAD_REQUESTED`, `PINNED_REQUESTED`, `REPLY_PRESSED`, `RASM_PANEL_OPENED` |
| `MembersPanelRasm` | `MEMBERS_SHOW`, `MEMBERS_OPEN_PRESSED`, `SWITCHED`, `HEADER_FED`, `OTHER_PANEL_OPENED`, `HIDE`, `MEMBERS_FED`, `MEMBERS_FAILED`, `MEMBERS_RETRY`, `REFRESH`, `MEMBER_ROW_PICKED`, `MEMBER_ROW_ACTION`, `ADD_PEOPLE_TAPPED` | `RASM_VISIBLE`, `RASM_TEXT_SET`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `MEMBERS_REQUESTED`, `MEMBER_REMOVE_PRESSED`, `MEMBER_OPENED`, `ADD_PEOPLE`, `RASM_PANEL_OPENED` |
| `SearchPanelRasm` | `SEARCH_SHOW`, `OTHER_PANEL_OPENED`, `HIDE`, `SEARCH_RUN_TAPPED`, `SEARCH_SUBMITTED`, `SEARCH_FED`, `SEARCH_FAILED`, `RESULT_PICKED` | `RASM_VISIBLE`, `RASM_TEXT_SET`, `RASM_FORM_SET`, `RASM_FORM_SUBMIT`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `SEARCH_REQUESTED`, `SEARCH_RESULT_PICKED`, `RASM_PANEL_OPENED` |
| `PeoplePickerRasm` | `PICK`, `OTHER_PANEL_OPENED`, `HIDE`, `PICK_MEMBERS_FED`, `PICK_PEOPLE_FED`, `PICK_PAINT`, `PICK_FAILED`, `PICK_RETRY`, `REFRESH`, `PICK_ROW_PICKED` | `PICK_PAINT`, `RASM_VISIBLE`, `RASM_TEXT_SET`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `PICK_REQUESTED`, `PERSON_PRESSED`, `RASM_PANEL_OPENED` |
| `ChannelRailRasm` | `RAIL_FED`, `RAIL_PAINT`, `RAIL_FAILED`, `RAIL_RETRY`, `CONVERSATION_ROW_PICKED`, `JOINED` | `RAIL_PAINT`, `RASM_TEXT_SET`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `RELOAD`, `CONVERSATION_PICKED` |
| `MessageFeedRasm` | `SHOW`, `FEED_FED`, `FEED_FAILED`, `PIN_PRESSED`, `LINK_PRESSED`, `FEED_RETRY`, `MESSAGE_PRESSED` | `RASM_STATE_SET`, `RASM_CHAT_LOADING`, `RASM_CHAT_MESSAGES`, `REFRESH`, `THREAD_OPEN`, `PIN_SET` |
| `MessageComposerRasm` | `OPENED`, `DRAFT_TYPED`, `TAGS_LOADED`, `SUGGESTION_PICKED`, `EMOJI_PICKED`, `SUGGESTIONS_PAINT`, `SEND_TAPPED`, `MESSAGE_SUBMITTED` | `RASM_VISIBLE`, `RASM_FORM_SET`, `RASM_FORM_SUBMIT`, `SEND_MESSAGE`, `TAG_PICKED`, `SUGGESTIONS_PAINT`, `RASM_LIST_ROWS` |
| `ConversationHeaderRasm` | `SHOWN`, `HEADER_FED` | `RASM_TEXT_SET`, `RASM_VISIBLE` |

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
| `ChannelRail` | `canCreate` | `boolean` | Can create channels |
| `ChannelRail` | `channelsTitle` | `string` | Title over the channels |
| `ChannelRail` | `defaultChannel` | `string` | Channel opened on entry |
| `ChannelRail` | `newChannelLabel` | `string` | Label of the new-channel button |
| `ChannelRail` | `noChannels` | `string` | Shown when the viewer belongs to no channel |
| `ChannelRailData` | `maxRows` | `number` | Most rows per load |
| `ChannelRailCache` | `store` | `string` | Store |
| `ChannelBrowser` | `browseLabel` | `string` | Label of the collapsible list of public channels |
| `ChannelBrowserData` | `maxRows` | `number` | Most channels listed |
| `PeopleRail` | `cancelLabel` | `string` | Label of the button that leaves the new-message list |
| `PeopleRail` | `directList` | `string` | Who the direct-messages list shows |
| `PeopleRail` | `directTitle` | `string` | Title over the people |
| `PeopleRail` | `newMessageLabel` | `string` | Label of the new-message button and its list |
| `PeopleRail` | `noConversations` | `string` | Shown when the viewer has no direct message yet |
| `PeopleRail` | `noConversationsHint` | `string` | Line under the no-conversations title |
| `PeopleRail` | `noPeople` | `string` | Shown when nobody else is in the roster |
| `PeopleRailData` | `maxRows` | `number` | Most rows per load |
| `PeopleRailCache` | `store` | `string` | Store |
| `ConversationHeader` | `archivedLabel` | `string` |  |
| `ConversationHeader` | `backLabel` | `string` |  |
| `ConversationHeader` | `membersLabel` | `string` |  |
| `ConversationHeader` | `pinnedLabel` | `string` |  |
| `ConversationHeader` | `privateLabel` | `string` |  |
| `ConversationHeader` | `searchLabel` | `string` |  |
| `ConversationHeaderCache` | `store` | `string` | Store |
| `MessageFeed` | `emptyDescription` | `string` |  |
| `MessageFeed` | `emptyTitle` | `string` |  |
| `MessageFeed` | `extraActions` | `[FeedAction]` | More actions on each message |
| `MessageFeed` | `moderatorActions` | `[FeedAction]` | Actions offered to a moderator |
| `MessageFeed` | `pinLabel` | `string` |  |
| `MessageFeed` | `replyLabel` | `string` |  |
| `MessageFeed` | `senderActionLabel` | `string` | Label of the open-sender action |
| `MessageFeedData` | `maxMessages` | `number` | Most messages shown |
| `MessageFeedData` | `moderator` | `boolean` | Viewer moderates |
| `MessageFeedCache` | `store` | `string` | Store |
| `MessageComposer` | `attachmentLabel` | `string` |  |
| `MessageComposer` | `detachLabel` | `string` |  |
| `MessageComposer` | `emojiLabel` | `string` |  |
| `MessageComposer` | `hint` | `string` | Hint line under the composer |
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
| `ThreadPanel` | `noPinned` | `string` |  |
| `ThreadPanel` | `pinnedTitle` | `string` |  |
| `ThreadPanel` | `replyPlaceholder` | `string` |  |
| `ThreadPanel` | `sendLabel` | `string` |  |
| `ThreadPanel` | `threadTitle` | `string` |  |
| `ThreadPanelData` | `maxRows` | `number` |  |
| `MembersPanel` | `addPeopleLabel` | `string` |  |
| `MembersPanel` | `canAdd` | `boolean` | Can add people |
| `MembersPanel` | `canRemove` | `boolean` | Can remove members |
| `MembersPanel` | `closeLabel` | `string` |  |
| `MembersPanel` | `leaveLabel` | `string` |  |
| `MembersPanel` | `membersTitle` | `string` |  |
| `MembersPanel` | `removeLabel` | `string` |  |
| `MembersPanel` | `retryLabel` | `string` |  |
| `MembersPanelData` | `maxRows` | `number` |  |
| `MemberCounter` | `maxRows` | `number` |  |
| `SearchPanel` | `closeLabel` | `string` |  |
| `SearchPanel` | `noResults` | `string` |  |
| `SearchPanel` | `searchPlaceholder` | `string` |  |
| `SearchPanel` | `searchTitle` | `string` |  |
| `SearchPanel` | `startDescription` | `string` |  |
| `SearchPanel` | `startTitle` | `string` |  |
| `SearchPanelData` | `maxResults` | `number` |  |
| `PeoplePicker` | `closeLabel` | `string` |  |
| `PeoplePicker` | `retryLabel` | `string` |  |
| `PeoplePicker` | `title` | `string` |  |
| `PeoplePickerData` | `maxRows` | `number` |  |
| `ChannelBrowserRasm` | `failedKey` | `MessageKey` | Failed title |
| `ChannelBrowserRasm` | `listId` | `string` | List id |
| `ChannelBrowserRasm` | `owner` | `string` | Owner |
| `ChannelBrowserRasm` | `retryKey` | `MessageKey` | Retry label |
| `ChannelBrowserRasm` | `stateId` | `string` | State id |
| `ThreadPanelRasm` | `chatId` | `string` | Chat id |
| `ThreadPanelRasm` | `composerId` | `string` | Composer id |
| `ThreadPanelRasm` | `formId` | `string` | Form id |
| `ThreadPanelRasm` | `nothingPinnedKey` | `MessageKey` | Nothing pinned |
| `ThreadPanelRasm` | `owner` | `string` | Owner |
| `ThreadPanelRasm` | `panelId` | `string` | Panel id |
| `ThreadPanelRasm` | `pinnedTitleKey` | `MessageKey` | Pinned title |
| `ThreadPanelRasm` | `replyControlId` | `string` | Reply field id |
| `ThreadPanelRasm` | `retryKey` | `MessageKey` | Retry label |
| `ThreadPanelRasm` | `stateId` | `string` | State id |
| `ThreadPanelRasm` | `threadTitleKey` | `MessageKey` | Thread title |
| `ThreadPanelRasm` | `titleId` | `string` | Title id |
| `MembersPanelRasm` | `canAdd` | `boolean` | Can the viewer add people? |
| `MembersPanelRasm` | `canRemove` | `boolean` | Can the viewer remove members? |
| `MembersPanelRasm` | `leaveKey` | `MessageKey` | Leave label |
| `MembersPanelRasm` | `listId` | `string` | List id |
| `MembersPanelRasm` | `owner` | `string` | Owner |
| `MembersPanelRasm` | `panelId` | `string` | Panel id |
| `MembersPanelRasm` | `removeKey` | `MessageKey` | Remove label |
| `MembersPanelRasm` | `retryKey` | `MessageKey` | Retry label |
| `MembersPanelRasm` | `stateId` | `string` | State id |
| `MembersPanelRasm` | `titleId` | `string` | Title id |
| `MembersPanelRasm` | `titleKey` | `MessageKey` | Title |
| `SearchPanelRasm` | `formId` | `string` | Form id |
| `SearchPanelRasm` | `listId` | `string` | List id |
| `SearchPanelRasm` | `noResultsKey` | `MessageKey` | No results |
| `SearchPanelRasm` | `owner` | `string` | Owner |
| `SearchPanelRasm` | `panelId` | `string` | Panel id |
| `SearchPanelRasm` | `queryControlId` | `string` | Query field id |
| `SearchPanelRasm` | `startBodyKey` | `MessageKey` | Start body |
| `SearchPanelRasm` | `startTitleKey` | `MessageKey` | Start title |
| `SearchPanelRasm` | `stateId` | `string` | State id |
| `SearchPanelRasm` | `titleId` | `string` | Title id |
| `SearchPanelRasm` | `titleKey` | `MessageKey` | Title |
| `PeoplePickerRasm` | `listId` | `string` | List id |
| `PeoplePickerRasm` | `owner` | `string` | Owner |
| `PeoplePickerRasm` | `panelId` | `string` | Panel id |
| `PeoplePickerRasm` | `retryKey` | `MessageKey` | Retry label |
| `PeoplePickerRasm` | `stateId` | `string` | State id |
| `PeoplePickerRasm` | `titleId` | `string` | Title id |
| `PeoplePickerRasm` | `titleKey` | `MessageKey` | Title |
| `ChannelRailRasm` | `defaultChannel` | `string` | Channel opened on entry |
| `ChannelRailRasm` | `emptyKey` | `MessageKey` | Empty title |
| `ChannelRailRasm` | `failedKey` | `MessageKey` | Failed title |
| `ChannelRailRasm` | `listId` | `string` | List id |
| `ChannelRailRasm` | `retryKey` | `MessageKey` | Retry label |
| `ChannelRailRasm` | `showDirect` | `boolean` | List direct messages too? |
| `ChannelRailRasm` | `stateId` | `string` | State id |
| `ChannelRailRasm` | `titleId` | `string` | Title id |
| `ChannelRailRasm` | `titleKey` | `MessageKey` | Title |
| `MessageFeedRasm` | `chatId` | `string` | Chat id |
| `MessageFeedRasm` | `emptyKey` | `MessageKey` | Empty title |
| `MessageFeedRasm` | `failedKey` | `MessageKey` | Failed title |
| `MessageFeedRasm` | `retryKey` | `MessageKey` | Retry label |
| `MessageFeedRasm` | `stateId` | `string` | State id |
| `MessageComposerRasm` | `composerId` | `string` | Composer id |
| `MessageComposerRasm` | `emojiPickerId` | `string` | Emoji picker id |
| `MessageComposerRasm` | `formId` | `string` | Form id |
| `MessageComposerRasm` | `maxSuggestions` | `number` | Max suggestions |
| `MessageComposerRasm` | `messageControlId` | `string` | Message field id |
| `MessageComposerRasm` | `owner` | `string` | Owner |
| `MessageComposerRasm` | `suggestionsId` | `string` | Suggestions id |
| `ConversationHeaderRasm` | `archivedId` | `string` | Archived mark id |
| `ConversationHeaderRasm` | `archivedKey` | `MessageKey` | Archived label |
| `ConversationHeaderRasm` | `owner` | `string` | Owner |
| `ConversationHeaderRasm` | `privateId` | `string` | Private mark id |
| `ConversationHeaderRasm` | `privateKey` | `MessageKey` | Private label |
| `ConversationHeaderRasm` | `subtitleId` | `string` | Topic id |
| `ConversationHeaderRasm` | `titleId` | `string` | Title id |

### `std-collection-fetch`

headless row loading for views. CollectionItemFetcher fetches every row of the linked entity on INIT and emits CollectionItemLoaded; CollectionItemRowFetcher fetches the one row INIT names by id and emits CollectionItemRowLoaded. A sibling view (a ui-* factory, stats, a Rasm view) listens to them. A failure emits the matching LoadFailed event and, unless notifyFailure is false, notifies with config.failureMessage followed by the error. Renders nothing.

```clojure
uses CollectionFetch from "std/behaviors/std-collection-fetch"
```

Entity: `CollectionItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CollectionItemFetcher` | `CollectionItemLoadFailed` | `CollectionItemLoaded`, `CollectionItemLoadFailed` |
| `CollectionItemRowFetcher` | `CollectionItemRowLoadFailed` | `CollectionItemRowLoaded`, `CollectionItemRowLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CollectionItemFetcher` | `failureMessage` | `string` | Failure message |
| `CollectionItemFetcher` | `maxRows` | `number` | Most rows per load |
| `CollectionItemFetcher` | `notifyFailure` | `boolean` | Toast a failed load? |
| `CollectionItemRowFetcher` | `failureMessage` | `string` | Failure message |
| `CollectionItemRowFetcher` | `notifyFailure` | `boolean` | Toast a failed load? |

### `std-confirmation`

std-confirmation as a Function: a confirm-before-you-act request split into a model and two views. ConfirmActionModel holds the pending request (REQUEST with the row to confirm, then CONFIRM, CANCEL or CLOSE), the fetch, and the CONFIRM domain emit, and announces every change as CONFIRM_SCENE { scene }. ConfirmActionConfirmation draws the scene as the web modal; ConfirmActionRasm paints it on the Rasm canvas as a dimmed full-surface backdrop with a centered card (the title, the message and the row's name as literal text, Cancel and Confirm as catalog-keyed buttons with their semantic roles); a press on the backdrop or Escape cancels, Tab cycles only the two buttons while it is open, and rtl mirrors the layout. Both views hand their presses back as CONFIRM_PRESSED, CANCEL_PRESSED and CLOSE_PRESSED.

```clojure
uses Confirmation from "std/behaviors/std-confirmation"
```

Entity: `ConfirmAction` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ConfirmActionModel` | `ConfirmActionLoadFailed`, `CONFIRM`, `REQUEST`, `ConfirmActionLoaded`, `CANCEL`, `CLOSE` | `CONFIRM`, `ConfirmActionLoadFailed`, `ConfirmActionLoaded`, `CONFIRM_SCENE` |
| `ConfirmActionConfirmation` | `CONFIRM_SCENE`, `CONFIRM_CLICK`, `CANCEL_CLICK`, `CLOSE` | `CONFIRM_PRESSED`, `CANCEL_PRESSED`, `CLOSE_PRESSED` |
| `ConfirmActionRasm` | `CONFIRM_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_RESIZE`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `RASM_KEYPRESS`, `CONFIRM_RASM_PAINT` | `CONFIRM_RASM_PAINT`, `RASM_PAINT`, `RASM_FOCUS_TRAP`, `RASM_FOCUS_RELEASE`, `CONFIRM_PRESSED`, `CANCEL_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ConfirmActionModel` | `alertMessage` | `string` | Alert message |
| `ConfirmActionModel` | `maxRows` | `number` | Most rows per load |
| `ConfirmActionModel` | `nameOf` | `SExpr` | What names the row in the dialog? |
| `ConfirmActionModel` | `title` | `string` | Modal title |
| `ConfirmActionConfirmation` | `alertMessage` | `string` | Alert message |
| `ConfirmActionConfirmation` | `confirmLabel` | `string` | Confirm button |
| `ConfirmActionConfirmation` | `icon` | `string` | Icon |
| `ConfirmActionConfirmation` | `title` | `string` | Modal title |
| `ConfirmActionRasm` | `buttonH` | `number` | Button height |
| `ConfirmActionRasm` | `cancelLabel` | `MessageKey` | Cancel label |
| `ConfirmActionRasm` | `confirmLabel` | `MessageKey` | Confirm label |
| `ConfirmActionRasm` | `gap` | `number` | Gap |
| `ConfirmActionRasm` | `height` | `number` | Height |
| `ConfirmActionRasm` | `id` | `string` | Id |
| `ConfirmActionRasm` | `lineH` | `number` | Line height |
| `ConfirmActionRasm` | `lookSet` | `string` | Look set |
| `ConfirmActionRasm` | `margin` | `number` | Margin |
| `ConfirmActionRasm` | `messageKey` | `MessageKey` | Message key |
| `ConfirmActionRasm` | `order` | `number` | Focus order |
| `ConfirmActionRasm` | `pad` | `number` | Padding |
| `ConfirmActionRasm` | `titleKey` | `MessageKey` | Title key |
| `ConfirmActionRasm` | `width` | `number` | Width |
| `ConfirmActionRasm` | `z` | `number` | Z |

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

std-date-range as a Function: a date range split into a model and two views. DateRangeModel owns the range (a DateRange runtime entity: from, to, and days, the preset it came from, 0 for a custom range): INIT starts it on config.initialDays, DATE_RANGE_PRESET { days } picks the last N days up to today, RANGE_PICKED { from, to, days? } takes a range a picker chose; each change emits DATE_RANGE_CHANGED { from, to, days } (so cross-trait listeners can route the range into data atoms: Browse REFETCH_FILTER, Stats / Graphs requery) and announces DATE_RANGE_SCENE { scene }. DateRangeFilter draws the scene as the web view: a compact calendar button (Looker / Tableau shape) that opens a popover containing the date-range-picker, after optional preset buttons (config.presets: label + days). DateRangeRasm paints the scene on the Rasm canvas: a row of preset buttons (the active one in the selected look) and the range as literal text; a press on a preset hands DATE_RANGE_PRESET { days } back. The Rasm view picks a custom range on a std-rasm-calendar in month mode (day presses go back as RANGE_PICKED).

```clojure
uses DateRange from "std/behaviors/std-date-range"
```

Entity: `DateRange` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DateRangeModel` | `DATE_RANGE_PRESET`, `RANGE_PICKED` | `DATE_RANGE_CHANGED`, `DATE_RANGE_SCENE` |
| `DateRangeFilter` | `DATE_RANGE_SCENE`, `OPEN_DATE_RANGE` | `DATE_RANGE_PRESET`, `DATE_RANGE_CHANGED` |
| `DateRangeRasm` | `DATE_RANGE_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `RASM_CALENDAR_DAY_TAPPED`, `DATE_RANGE_RASM_PAINT` | `DATE_RANGE_RASM_PAINT`, `RASM_PAINT`, `DATE_RANGE_PRESET`, `RANGE_PICKED`, `RASM_CALENDAR_SET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DateRangeModel` | `initialDays` | `number` | Initial preset |
| `DateRangeFilter` | `buttonLabel` | `string` | Trigger button |
| `DateRangeFilter` | `event` | `event` | Change event |
| `DateRangeFilter` | `fromLabel` | `string` | Start-date label |
| `DateRangeFilter` | `presets` | `[DateRangePreset]` | Preset ranges |
| `DateRangeFilter` | `toLabel` | `string` | End-date label |
| `DateRangeRasm` | `buttonLabel` | `string` | No-range text |
| `DateRangeRasm` | `calendarId` | `string` | Calendar id |
| `DateRangeRasm` | `gap` | `number` | Gap |
| `DateRangeRasm` | `id` | `string` | Id |
| `DateRangeRasm` | `lookSet` | `string` | Look set |
| `DateRangeRasm` | `order` | `number` | Focus order |
| `DateRangeRasm` | `presetW` | `number` | Preset width |
| `DateRangeRasm` | `presets` | `[DateRangePreset]` | Preset ranges |
| `DateRangeRasm` | `z` | `number` | Z |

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
| `DetailLayout` | `hideParent` | `boolean` | Hide the parent crumbs |
| `DetailLayout` | `tabLabels` | `[TabLabel]` | Tab crumb names |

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
| `SignatureSessionBrowse` | `SignatureSessionLoaded`, `SignatureSessionLoadFailed`, `SESSION_PICKED`, `REFETCH_PAGE`, `RETRY` | `SIGNATURE_SESSION_OPENED`, `CREATE`, `RESEND_REQUEST`, `CHECK_ENVELOPE_STATUS`, `SEND_FOR_SIGNATURE`, `REQUEST_DELETE`, `SignatureSessionLoaded`, `SignatureSessionLoadFailed` |
| `SignatureSessionCreateModel` | `ModalOptionsLoaded`, `ModalOptionsFailed`, `ModalAskNext`, `SAVE`, `ModalRecordLoadFailed`, `SEED`, `CREATE`, `ModalRecordLoaded`, `CLOSE`, `SUBMIT`, `SAVED`, `SAVE_REJECTED` | `SAVE`, `MODAL_SCENE`, `ModalRecordLoadFailed`, `ModalRecordLoaded`, `ModalOptionsLoaded`, `ModalOptionsFailed`, `ModalAskNext` |
| `SignatureSessionCreate` | `MODAL_SCENE`, `FORM_SUBMIT`, `CLOSE` | `SAVE_PRESSED`, `CLOSE_PRESSED` |
| `SignatureSessionDeleteModel` | `ConfirmActionLoadFailed`, `CONFIRM_DELETE`, `DELETE`, `ConfirmActionLoaded`, `CANCEL`, `CLOSE` | `CONFIRM_DELETE`, `ConfirmActionLoadFailed`, `ConfirmActionLoaded`, `CONFIRM_SCENE` |
| `SignatureSessionDelete` | `CONFIRM_SCENE`, `CONFIRM_CLICK`, `CANCEL_CLICK`, `CLOSE` | `CONFIRM_PRESSED`, `CANCEL_PRESSED`, `CLOSE_PRESSED` |
| `SignatureSessionPersistor` | `DO_CREATE`, `DO_RESEND`, `DO_DELETE`, `DELETED`, `DELETE_REFUSED`, `SESSION_WRITE_FAILED` | `GUARDED_DELETE`, `SESSION_CREATED`, `SESSION_RESENT`, `SESSION_DELETED`, `SESSION_WRITE_FAILED` |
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
| `SignatureSessionCreateModel` | `awaitSave` | `boolean` | Keep the form open until the save is confirmed? |
| `SignatureSessionCreateModel` | `fields` | `[field]` | Which fields does the form show? |
| `SignatureSessionCreateModel` | `maxRows` | `number` | Most rows per load |
| `SignatureSessionCreateModel` | `mode` | `string` | Is this for creating or editing? |
| `SignatureSessionCreateModel` | `relationFields` | `[std-modal::ModalRelationField]` | Which relation fields does the form pick from? |
| `SignatureSessionCreateModel` | `relationScopes` | `Map<string,string>` | Which field of a related row does each relation option carry? |
| `SignatureSessionCreateModel` | `relationsData` | `Map<string,[std-modal::ModalRelationOption]>` | Which options are authored for a relation field? |
| `SignatureSessionCreateModel` | `reopenOnOpen` | `boolean` | Does a second Open repaint the open form? |
| `SignatureSessionCreateModel` | `savedMessage` | `string` | What should the confirmation say? |
| `SignatureSessionCreate` | `conditionalFields` | `Map<string,SExpr>` | Which fields show only under a condition? |
| `SignatureSessionCreate` | `descriptionHints` | `boolean` | Should each field show its schema description as help text? |
| `SignatureSessionCreate` | `detailPattern` | `pattern` | Layout pattern |
| `SignatureSessionCreate` | `detailSlot` | `slot` | Render slot |
| `SignatureSessionCreate` | `fieldOverrides` | `[std-modal::ModalFieldOverride]` | Any per-field display copy overrides? |
| `SignatureSessionCreate` | `fields` | `[field]` | Which fields appear in the form? |
| `SignatureSessionCreate` | `icon` | `string` | Which icon appears in the modal header? |
| `SignatureSessionCreate` | `relationOptions` | `Map<string,SExpr>` | Which options does a relation field offer? |
| `SignatureSessionCreate` | `relationScopes` | `Map<string,string>` | Which field of a related row does each relation option carry? |
| `SignatureSessionCreate` | `sections` | `[std-modal::ModalSection]` | Which fieldsets group the fields? |
| `SignatureSessionCreate` | `submitLabel` | `string` | What should the submit button say? |
| `SignatureSessionCreate` | `title` | `string` | What should the modal heading say? |
| `SignatureSessionDeleteModel` | `alertMessage` | `string` | Alert message |
| `SignatureSessionDeleteModel` | `maxRows` | `number` | Most rows per load |
| `SignatureSessionDeleteModel` | `nameOf` | `SExpr` | What names the row in the dialog? |
| `SignatureSessionDeleteModel` | `title` | `string` | Modal title |
| `SignatureSessionDelete` | `alertMessage` | `string` | Alert message |
| `SignatureSessionDelete` | `confirmLabel` | `string` | Confirm button |
| `SignatureSessionDelete` | `icon` | `string` | Icon |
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
| `EsignGatewayHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `EsignGatewayHttp` | `recvBytes` | `number` | Read size |
| `EsignGatewayHttp` | `serverName` | `string` | Server name |
| `EsignGatewayHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `EsignGatewayHttp` | `statusLinePattern` | `string` | Status line |
| `EsignGatewayHttp` | `stepOwner` | `string` |  |
| `EsignGatewayHttp` | `streams` | `[string]` | Streams |
| `EsignGatewayHttp` | `targetPattern` | `string` | Target |
| `EsignGatewayHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `EsignGatewayHttp` | `tokenPattern` | `string` | Token |
| `EsignGatewayHttp` | `valuePattern` | `string` | Header value |
| `EsignGatewayTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `EsignGatewayTimeout` | `stepOwner` | `string` |  |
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
| `ESignRequestSigning` | `ESignRequestLoaded`, `ESignRequestLoadFailed`, `REFETCH_PAGE`, `SEND_REQUEST`, `REVOKE_REQUEST` | `SEND_REQUEST`, `REVOKE_REQUEST`, `ESignRequestLoaded`, `ESignRequestLoadFailed`, `ESIGN_REQUEST_OPENED` |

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
| `ESignRequestSigning` | `rowOpenEvent` | `event` | On row click |
| `ESignRequestSigning` | `tableLook` | `string` | Table look |
| `ESignRequestSigning` | `title` | `string` | Section title |
| `ESignRequestSigning` | `viewerRole` | `string` | Viewer's role |

### `std-event-log`

generic chronological event feed (Stripe activity log / GitHub PR timeline / Linear event feed style), split into a model and two views. EventLogModel holds the fetches, kind filter, search, paging and the backfill save, and announces every change as EVENT_LOG_SCENE; EventLogTimeline draws it on the web as a vertical `timeline` with type-coded dots, a chip-bar of kind filters and an inline form for logging events that weren't auto-captured; EventLogRasm paints the same scene on the Rasm canvas. `config.kindOptions` maps each kind → status/icon/label so consuming molecules/organisms get type-coded visuals without re-implementing topology. Topology = loading / viewing / backfilling / error.

```clojure
uses EventLog from "std/behaviors/std-event-log"
```

Entity: `EventLogView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `EventLogModel` | `EventLogLoaded`, `EventLogLoadFailed`, `EventLogSaved`, `EventLogSaveFailed`, `APPLY_FILTER`, `REFETCH_QUERY`, `EventLogRelatedLoaded`, `REFETCH_FILTER`, `REFETCH_PAGE`, `OPEN_BACKFILL`, `RELATION_OPTIONS`, `SAVE_BACKFILL`, `CANCEL_BACKFILL` | `EventLogRelatedLoaded`, `EventLogLoaded`, `EventLogLoadFailed`, `RELATION_OPTIONS_ASK`, `EventLogSaved`, `EventLogSaveFailed`, `EVENT_LOG_SCENE` |
| `EventLogHeaderSkeleton` | none | none |
| `EventLogListSkeleton` | none | none |
| `EventLogTimeline` | `EVENT_LOG_SCENE`, `OPEN_BACKFILL_CLICK`, `CANCEL_BACKFILL_CLICK`, `SAVE_BACKFILL_CLICK`, `APPLY_FILTER_CLICK`, `REFETCH_QUERY_CLICK`, `REFETCH_FILTER_CLICK`, `REFETCH_PAGE_CLICK` | `OPEN_BACKFILL_PRESSED`, `CANCEL_BACKFILL_PRESSED`, `SAVE_BACKFILL_PRESSED`, `APPLY_FILTER_PRESSED`, `REFETCH_QUERY_PRESSED`, `REFETCH_FILTER_PRESSED`, `REFETCH_PAGE_PRESSED` |
| `EventLogRasm` | `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_MEASURED`, `EVENT_LOG_SCENE`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `EVENT_LOG_HIT`, `RASM_FORM_SUBMITTED`, `RASM_TEXT_CHANGED`, `EVENT_LOG_PAINT` | `EVENT_LOG_PAINT`, `EVENT_LOG_HIT`, `RASM_PAINT`, `RASM_EXTENT`, `APPLY_FILTER_PRESSED`, `REFETCH_PAGE_PRESSED`, `CANCEL_BACKFILL_PRESSED`, `OPEN_BACKFILL_PRESSED`, `SAVE_BACKFILL_PRESSED`, `REFETCH_QUERY_PRESSED`, `RASM_FORM_SET`, `RASM_FORM_SUBMIT`, `RASM_VISIBLE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `EventLogModel` | `cardLook` | `string` |  |
| `EventLogModel` | `dateField` | `field` | Date field |
| `EventLogModel` | `formFields` | `[field]` | Backfill fields |
| `EventLogModel` | `kindField` | `field` | Which column holds each entry's kind? |
| `EventLogModel` | `kindOptions` | `[KindOption]` | Event kinds |
| `EventLogModel` | `pageSize` | `number` | How many entries per page? |
| `EventLogModel` | `relatedEntity` | `entity` | Related entity |
| `EventLogModel` | `relatedMaxRows` | `number` | Related rows matched per search |
| `EventLogModel` | `relatedSearchField` | `field` | Related search field |
| `EventLogModel` | `searchField` | `field` | Which column does the search box match against? |
| `EventLogModel` | `searchRelation` | `field` | Search through relation |
| `EventLogHeaderSkeleton` | `ariaBusy` | `boolean` | Aria-busy |
| `EventLogHeaderSkeleton` | `ariaCurrent` | `string` | Aria-current |
| `EventLogHeaderSkeleton` | `ariaDescribedby` | `string` | Aria-describedby |
| `EventLogHeaderSkeleton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `EventLogHeaderSkeleton` | `ariaHidden` | `boolean` | Aria-hidden |
| `EventLogHeaderSkeleton` | `ariaLabel` | `string` | Aria-label |
| `EventLogHeaderSkeleton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `EventLogHeaderSkeleton` | `ariaLive` | `string` | Aria-live |
| `EventLogHeaderSkeleton` | `ariaPressed` | `string` | Aria-pressed |
| `EventLogHeaderSkeleton` | `ariaSelected` | `boolean` | Aria-selected |
| `EventLogHeaderSkeleton` | `className` | `string` | Class Name |
| `EventLogHeaderSkeleton` | `columns` | `number` | Columns |
| `EventLogHeaderSkeleton` | `dir` | `string` | Dir |
| `EventLogHeaderSkeleton` | `enter` | `string` | Enter |
| `EventLogHeaderSkeleton` | `enterDelay` | `number` | Enter Delay |
| `EventLogHeaderSkeleton` | `fields` | `number` | Fields |
| `EventLogHeaderSkeleton` | `lang` | `string` | Lang |
| `EventLogHeaderSkeleton` | `role` | `string` | Role |
| `EventLogHeaderSkeleton` | `rows` | `number` | Rows |
| `EventLogHeaderSkeleton` | `skeleton` | `string` | Skeleton |
| `EventLogHeaderSkeleton` | `spec` | `string` | Spec |
| `EventLogHeaderSkeleton` | `tabIndex` | `number` | Tab Index |
| `EventLogHeaderSkeleton` | `variant` | `string` | Variant |
| `EventLogListSkeleton` | `ariaBusy` | `boolean` | Aria-busy |
| `EventLogListSkeleton` | `ariaCurrent` | `string` | Aria-current |
| `EventLogListSkeleton` | `ariaDescribedby` | `string` | Aria-describedby |
| `EventLogListSkeleton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `EventLogListSkeleton` | `ariaHidden` | `boolean` | Aria-hidden |
| `EventLogListSkeleton` | `ariaLabel` | `string` | Aria-label |
| `EventLogListSkeleton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `EventLogListSkeleton` | `ariaLive` | `string` | Aria-live |
| `EventLogListSkeleton` | `ariaPressed` | `string` | Aria-pressed |
| `EventLogListSkeleton` | `ariaSelected` | `boolean` | Aria-selected |
| `EventLogListSkeleton` | `className` | `string` | Class Name |
| `EventLogListSkeleton` | `columns` | `number` | Columns |
| `EventLogListSkeleton` | `dir` | `string` | Dir |
| `EventLogListSkeleton` | `enter` | `string` | Enter |
| `EventLogListSkeleton` | `enterDelay` | `number` | Enter Delay |
| `EventLogListSkeleton` | `fields` | `number` | Fields |
| `EventLogListSkeleton` | `lang` | `string` | Lang |
| `EventLogListSkeleton` | `role` | `string` | Role |
| `EventLogListSkeleton` | `rows` | `number` | Rows |
| `EventLogListSkeleton` | `skeleton` | `string` | Skeleton |
| `EventLogListSkeleton` | `spec` | `string` | Spec |
| `EventLogListSkeleton` | `tabIndex` | `number` | Tab Index |
| `EventLogListSkeleton` | `variant` | `string` | Variant |
| `EventLogTimeline` | `allLabel` | `string` | All label |
| `EventLogTimeline` | `bodySearch` | `boolean` | Show the log's own search box? |
| `EventLogTimeline` | `cardLook` | `string` | Card look |
| `EventLogTimeline` | `dateField` | `field` | Date field |
| `EventLogTimeline` | `descriptionField` | `field` | Description field |
| `EventLogTimeline` | `filterBarLook` | `string` | Filter bar look |
| `EventLogTimeline` | `filters` | `[FilterSpec]` | Which filters should appear above the feed? |
| `EventLogTimeline` | `formFields` | `[field]` | Backfill fields |
| `EventLogTimeline` | `kindLabels` | `[string]` | Kind labels |
| `EventLogTimeline` | `searchPlaceholder` | `string` | Search box placeholder text |
| `EventLogTimeline` | `statusField` | `field` | Status field |
| `EventLogTimeline` | `timelineLook` | `string` | Timeline look |
| `EventLogTimeline` | `title` | `string` | Section title |
| `EventLogTimeline` | `titleField` | `field` | Title field |
| `EventLogRasm` | `allLabel` | `string` | All label |
| `EventLogRasm` | `backLabel` | `string` | Back label |
| `EventLogRasm` | `backfillTitle` | `string` | Log event title |
| `EventLogRasm` | `bodySearch` | `boolean` | Show a search box? |
| `EventLogRasm` | `btnH` | `number` | Button height |
| `EventLogRasm` | `btnW` | `number` | Button width |
| `EventLogRasm` | `capH` | `number` | Caption height |
| `EventLogRasm` | `chipH` | `number` | Chip height |
| `EventLogRasm` | `chipW` | `number` | Chip width |
| `EventLogRasm` | `countSuffix` | `string` | Count suffix |
| `EventLogRasm` | `descriptionFieldId` | `string` | Description field id |
| `EventLogRasm` | `dotR` | `number` | Dot radius |
| `EventLogRasm` | `formH` | `number` | Log event form height |
| `EventLogRasm` | `formId` | `string` | Log event form id |
| `EventLogRasm` | `gap` | `number` | Gap |
| `EventLogRasm` | `gutter` | `number` | Rail gutter |
| `EventLogRasm` | `id` | `string` | Id |
| `EventLogRasm` | `kindFieldId` | `string` | Kind field id |
| `EventLogRasm` | `kindLabels` | `[string]` | Kind labels |
| `EventLogRasm` | `lineH` | `number` | Line height |
| `EventLogRasm` | `loadingLabel` | `string` | Loading label |
| `EventLogRasm` | `logLabel` | `string` | Log event label |
| `EventLogRasm` | `lookSet` | `string` | Look set |
| `EventLogRasm` | `nextLabel` | `string` | Next label |
| `EventLogRasm` | `pad` | `number` | Card padding |
| `EventLogRasm` | `pageLabel` | `string` | Page label |
| `EventLogRasm` | `prevLabel` | `string` | Previous label |
| `EventLogRasm` | `saveLabel` | `string` | Save label |
| `EventLogRasm` | `searchFieldId` | `string` | Search field id |
| `EventLogRasm` | `searchH` | `number` | Search box height |
| `EventLogRasm` | `title` | `string` | Section title |
| `EventLogRasm` | `titleFieldId` | `string` | Title field id |
| `EventLogRasm` | `titleH` | `number` | Title height |
| `EventLogRasm` | `z` | `number` | Z |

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

std-filter as a Function: a filter bar split into a model and a web view. FilterTargetModel holds every facet's selection, fetches the data-driven options and the option counts, emits FILTER and FILTERS_APPLIED for every change (a press from the bar arrives as FilterTargetFilter.FILTER or CLEAR_FILTERS, a host may route into APPLY_FILTER and CLEAR_FILTERS), and announces the finished bar as FILTER_SCENE { scene } with the resolved facets, the all-label and the selections. FilterTargetFilter draws the scene as the filter-group bar and hands every press back as FILTER or CLEAR_FILTERS; FilterTargetRasm drives a std-rasm-facets chip group from the same scene and hands its presses back as FILTER_PRESSED and CLEAR_PRESSED. Every FILTER a host hears comes from the model.

```clojure
uses Filter from "std/behaviors/std-filter"
```

Entity: `FilterTarget` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FilterTargetModel` | `FilterOptionsLoaded1`, `FilterOptionsLoaded2`, `FilterOptionsLoaded3`, `FilterCountsLoaded`, `FilterTargetLoadFailed`, `APPLY_FILTER`, `CLEAR_FILTERS` | `FilterOptionsLoaded1`, `FilterOptionsLoaded2`, `FilterOptionsLoaded3`, `FilterCountsLoaded`, `FilterTargetLoadFailed`, `FILTER`, `FILTERS_APPLIED`, `FILTER_SCENE` |
| `FilterTargetFilter` | `FILTER_SCENE` | `FILTER`, `CLEAR_FILTERS` |
| `FilterTargetRasm` | `FILTER_SCENE`, `FILTER_CHIP_TOGGLED`, `FILTER_CLEAR_TAPPED` | `RASM_FACETS_SET`, `FILTER_PRESSED`, `CLEAR_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FilterTargetModel` | `countEntity` | `entity` | Entity whose rows are counted |
| `FilterTargetModel` | `countExcludeOwnField` | `string` | Field naming the owner whose rows are not counted |
| `FilterTargetModel` | `countFields` | `[string]` | Facets that show a count per option |
| `FilterTargetModel` | `countMatchField` | `string` | Field the counted rows must match |
| `FilterTargetModel` | `countMatchValue` | `string` | Value the count match field must equal |
| `FilterTargetModel` | `filteredEntity` | `entity` | Filtered entity |
| `FilterTargetModel` | `filters` | `[FilterBarSpec]` | Filter controls |
| `FilterTargetModel` | `initialSelections` | `[FilterSelection]` | Facets selected when the bar first draws |
| `FilterTargetModel` | `maxRows` | `number` | Most rows per load |
| `FilterTargetModel` | `optionSources` | `[FilterOptionSource]` | Facets whose options come from data |
| `FilterTargetModel` | `optionsEntity` | `entity` | Options entity of the first data facet |
| `FilterTargetModel` | `optionsEntity2` | `entity` | Options entity of the second data facet |
| `FilterTargetModel` | `optionsEntity3` | `entity` | Options entity of the third data facet |
| `FilterTargetFilter` | `countSeparator` | `string` | Count separator |
| `FilterTargetFilter` | `event` | `event` | Filter event |
| `FilterTargetFilter` | `facetLabels` | `[FilterFacetLabel]` | Facet and option labels |
| `FilterTargetFilter` | `filterBarLook` | `string` | Filter bar look |
| `FilterTargetFilter` | `filterBarVariant` | `string` | Filter bar layout |
| `FilterTargetRasm` | `facetLabels` | `[FilterFacetLabel]` | Facet and option labels |
| `FilterTargetRasm` | `facetsId` | `string` | Facets id |

### `std-form-advanced`

full-typed form-section primitive split into a model and a web view. FormEntryModel holds the `editing` and `submitted` states, the fetches, the create persist and the emits, takes a configurable `fields` array (each entry mirrors @almadar/ui's `form-section` field schema: `{ name, label, type?, values?, relation?, required? }`) and announces every change as FORM_ENTRY_SCENE { scene } with a `phase` of editing or submitted. FormEntryFormAdvanced draws the scene as the web form and hands its submit, cancel and new-entry presses back as SUBMIT_PRESSED, CANCEL_PRESSED and RESET_PRESSED. There is no Rasm view: the form's fields are a dynamic list and the Rasm kit has no data-driven form atom (kit gap; std-rasm-textfield is one fixed field per id). Agents drive shape by overriding `config.fields` on the view per call site; the model keeps only maxRows.

```clojure
uses FormAdvanced from "std/behaviors/std-form-advanced"
```

Entity: `FormEntry` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FormEntryModel` | `FormOptionsLoaded`, `FormOptionsFailed`, `FormAskNext`, `CANCEL`, `SUBMIT`, `FormEntryLoaded`, `FormEntryLoadFailed`, `RESET`, `FormEntrySaved`, `FormEntrySaveFailed` | `FormOptionsLoaded`, `FormOptionsFailed`, `FormAskNext`, `FormEntryLoaded`, `FormEntryLoadFailed`, `FormEntrySaved`, `FormEntrySaveFailed`, `FORM_ENTRY_SCENE` |
| `FormEntryFormAdvanced` | `FORM_ENTRY_SCENE`, `SUBMIT`, `CANCEL`, `RESET` | `SUBMIT_PRESSED`, `CANCEL_PRESSED`, `RESET_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FormEntryModel` | `maxRows` | `number` | Most rows per load |
| `FormEntryModel` | `relationFields` | `[FormRelationField]` | Which relation fields does the form pick from? |
| `FormEntryModel` | `relationScopes` | `Map<string,string>` | Which field of a related row does each relation option carry? |
| `FormEntryModel` | `relationsData` | `Map<string,[FormRelationOption]>` | Which options are authored for a relation field? |
| `FormEntryFormAdvanced` | `cancelLabel` | `string` | Cancel button |
| `FormEntryFormAdvanced` | `fields` | `[FieldSpec]` | Form fields |
| `FormEntryFormAdvanced` | `icon` | `string` | Header icon |
| `FormEntryFormAdvanced` | `newEntryLabel` | `string` | New entry button |
| `FormEntryFormAdvanced` | `showCancel` | `boolean` | Show cancel |
| `FormEntryFormAdvanced` | `submitLabel` | `string` | Submit button |
| `FormEntryFormAdvanced` | `successMessage` | `string` | Confirmation message |
| `FormEntryFormAdvanced` | `successTitle` | `string` | Confirmation title |
| `FormEntryFormAdvanced` | `title` | `string` | Form title |

### `std-gallery`

std-gallery as a Function: an image gallery split into a model and two views. GalleryItemModel loads the GalleryItems, applies the search, filter and page, answers an item pick and a close, and announces every change as GALLERY_SCENE { scene }. GalleryItemGallery draws the scene as the web media-gallery grid with its search box, filter bar, pager and lightbox modal; GalleryItemRasm drives the Rasm deck of cards, state block and previous and next buttons from it. The web view hands the person's inputs back as REFETCH_QUERY_PRESSED, REFETCH_FILTER_PRESSED, REFETCH_PAGE_PRESSED, VIEW_PRESSED and CLOSE_PRESSED; the Rasm view hands back the search and page inputs.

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
| `GalleryItemModel` | `GalleryItemLoaded`, `GalleryItemLoadFailed`, `REFETCH_QUERY`, `GalleryItemRelatedLoaded`, `REFETCH_FILTER`, `REFETCH_PAGE`, `GalleryItemPageLoaded`, `VIEW`, `CLOSE` | `GalleryItemRelatedLoaded`, `VIEW`, `GalleryItemLoaded`, `GalleryItemPageLoaded`, `GalleryItemLoadFailed`, `GALLERY_SCENE` |
| `GalleryItemGallery` | `GALLERY_SCENE`, `REFETCH_QUERY`, `REFETCH_FILTER`, `REFETCH_PAGE`, `VIEW`, `CLOSE` | `REFETCH_QUERY_PRESSED`, `REFETCH_FILTER_PRESSED`, `REFETCH_PAGE_PRESSED`, `VIEW_PRESSED`, `CLOSE_PRESSED` |
| `GalleryItemRasm` | `GALLERY_SCENE`, `GALLERY_SEARCH_CHANGED`, `GALLERY_PAGE_TAPPED` | `RASM_STATE_SET`, `RASM_CARDS`, `RASM_PAGER_SET`, `REFETCH_QUERY_PRESSED`, `REFETCH_PAGE_PRESSED` |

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
| `GalleryItemModel` | `imageField` | `field` | Image field |
| `GalleryItemModel` | `maxRows` | `number` | Gallery image cap |
| `GalleryItemModel` | `nameField` | `field` | Name field |
| `GalleryItemModel` | `pageSize` | `number` | How many images to fetch per page? |
| `GalleryItemModel` | `relatedEntity` | `entity` | Related entity |
| `GalleryItemModel` | `relatedMaxRows` | `number` | Related rows matched per search |
| `GalleryItemModel` | `relatedSearchField` | `field` | Related search field |
| `GalleryItemModel` | `searchField` | `field` | Which column does the search box match against? |
| `GalleryItemModel` | `searchRelation` | `field` | Search through relation |
| `GalleryItemGallery` | `bodySearch` | `boolean` | Show the gallery's own search box? |
| `GalleryItemGallery` | `filterBarLook` | `string` | Filter bar look |
| `GalleryItemGallery` | `filters` | `[FilterSpec]` | Which filters should appear above the gallery? |
| `GalleryItemGallery` | `searchPlaceholder` | `string` | Search box placeholder text |
| `GalleryItemGallery` | `title` | `string` | Section title |
| `GalleryItemRasm` | `deckId` | `string` | Deck id |
| `GalleryItemRasm` | `pagerId` | `string` | Pager id |
| `GalleryItemRasm` | `stateId` | `string` | State id |

### `std-gantt-schedule`

GENERIC Gantt/timeline atom split into a model and a web view. TaskGanttScheduleModel fetches a task collection on INIT (scoped by the page's :id when parentField is set), applies the std-filter selection, keeps the rows and the zoom, and announces every change as GANTT_SCENE { scene }. TaskGanttSchedule draws the scene as bars on a day-scale axis via the gantt pattern, with group headers, dependency arrows, a today marker and optional week/month/quarter zoom buttons; it hands the zoom and Retry presses back as ZOOM_PRESSED and RETRY_PRESSED. Fully rebindable: a host overrides the model's linked entity and points the field-mapping configs (labelField/startField/endField/durationField/statusField/groupField) at its own columns; clicking a bar emits the config-named onBarClick event with the row id. No drag-edit. No Rasm view yet: the kit has no timeline atom.

```clojure
uses GanttSchedule from "std/behaviors/std-gantt-schedule"
```

Entity: `GanttItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TaskGanttScheduleModel` | `TaskLoadedFetched`, `RowsIncluded`, `TaskLoaded`, `TaskLoadFailed`, `RETRY`, `SET_ZOOM`, `APPLY_FILTERS` | `IncludeRows`, `TaskLoadedFetched`, `TaskLoaded`, `TaskLoadFailed`, `GANTT_SCENE` |
| `TaskGanttSchedule` | `GANTT_SCENE`, `ZOOM_CLICK`, `RETRY_CLICK`, `BAR_CLICK` | `ZOOM_PRESSED`, `RETRY_PRESSED`, `BAR_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TaskGanttScheduleModel` | `maxRows` | `number` | Most rows per load |
| `TaskGanttScheduleModel` | `parentField` | `field` | Which field ties these rows to the page's record? |
| `TaskGanttScheduleModel` | `relationsIncluded` | `boolean` | Do the loaded rows pass through relation includes? |
| `TaskGanttScheduleModel` | `zoomable` | `boolean` | Offer week, month and quarter zoom? |
| `TaskGanttSchedule` | `clickableBars` | `boolean` | Clickable bars |
| `TaskGanttSchedule` | `dayWidth` | `number` | Day width |
| `TaskGanttSchedule` | `durationField` | `field` | Duration field |
| `TaskGanttSchedule` | `emptyDescription` | `string` | Empty schedule description |
| `TaskGanttSchedule` | `emptyIcon` | `icon` | Empty schedule icon |
| `TaskGanttSchedule` | `emptyTitle` | `string` | Empty schedule title |
| `TaskGanttSchedule` | `endField` | `string` | End field |
| `TaskGanttSchedule` | `filterTrait` | `trait` | Filter bar |
| `TaskGanttSchedule` | `groupField` | `field` | Group field |
| `TaskGanttSchedule` | `labelField` | `field` | Label field |
| `TaskGanttSchedule` | `links` | `[GanttLinkSpec]` | Dependency links |
| `TaskGanttSchedule` | `onBarClick` | `event` | On bar click |
| `TaskGanttSchedule` | `rangeEnd` | `string` | Range end |
| `TaskGanttSchedule` | `rangeStart` | `string` | Range start |
| `TaskGanttSchedule` | `showLegend` | `boolean` | Show a legend for the bar colours? |
| `TaskGanttSchedule` | `showToday` | `boolean` | Show today marker |
| `TaskGanttSchedule` | `startField` | `string` | Start field |
| `TaskGanttSchedule` | `statusColorMap` | `Map<string,BarColor>` | Bar colour per status |
| `TaskGanttSchedule` | `statusField` | `field` | Status field |
| `TaskGanttSchedule` | `statusLabels` | `Map<string,string>` | Legend label per status |
| `TaskGanttSchedule` | `title` | `string` | Title |

### `std-geosearch`

location-aware search variant split into a model and views. GeoSearchResultModel owns the GeoSearchResult runtime entity (term, center, radius) and the GEO_SEARCH emit that cross-trait listeners route into geo-aware data atoms, and announces every change as GEO_SCENE { scene }. GeoSearchResultSearch draws the scene as search-input + map-view + range-slider; GeoSearchRasm drives the Rasm text field and range slider (the Rasm kit has no map atom, so the map is not drawn on Rasm). Both views hand input back as GEO_TERM_PRESSED and GEO_RADIUS_PRESSED.

```clojure
uses Geosearch from "std/behaviors/std-geosearch"
```

Entity: `GeoSearchResult` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GeoSearchResultModel` | `GEO_TERM`, `GEO_RADIUS` | `GEO_SEARCH`, `GEO_SCENE` |
| `GeoSearchResultSearch` | `GEO_SCENE`, `GEO_TERM_INPUT`, `GEO_RADIUS_INPUT` | `GEO_TERM_PRESSED`, `GEO_RADIUS_PRESSED` |
| `GeoSearchRasm` | `GEO_SCENE`, `GEO_TERM_CHANGED`, `GEO_RADIUS_CHANGED` | `GEO_TERM_PRESSED`, `GEO_RADIUS_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GeoSearchResultModel` | `defaultCenterLat` | `number` | Default center latitude |
| `GeoSearchResultModel` | `defaultCenterLng` | `number` | Default center longitude |
| `GeoSearchResultModel` | `defaultRadiusKm` | `number` | Default radius (km) |
| `GeoSearchResultSearch` | `placeholder` | `string` | Search placeholder |

### `std-graphs`

embeddable chart atom, split into a model and a view. GraphItemModel holds the rows and the chart's shape: ITEMS_LOADED keeps the rows whose @config.filterField equals @config.filterValue (blank = all), groups them by @config.categoryField, or (timeAxis=true) by the @config.period bucket of @config.timeField (ISO text, or epoch milliseconds when @config.dateEncoding is epochMs) — rows without a time value (or, by category, without a category value) are left out unless @config.nullCategoryLabel names a bucket for them — and aggregates per bucket. Multi-series rendering via @config.series (preformatted ChartSeries shape). Histograms via chartType=histogram pass pre-binned @payload.data through unchanged. Stacked / 100% stacked bars via @config.stack. Post-process sort + limit. The model announces every change as GRAPH_SCENE { scene } (whether rows arrived, the chart type and look, the points, the series, stacking, time axis, height, legend and values). GraphItemGraph draws the scene as the web chart (a skeleton before any rows when there is nothing to plot) with the texts it owns: title, subtitle, the category display labels and the empty-state title, description and icon; clicking a data point emits UI:@config.drillEvent with { label, value, seriesLabel? }. Drop into a dashboard alongside std-stats / std-browse.

```clojure
uses Graphs from "std/behaviors/std-graphs"
```

Entity: `GraphItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GraphItemModel` | `ITEMS_LOADED` | `GRAPH_SCENE` |
| `GraphItemGraph` | `GRAPH_SCENE` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GraphItemModel` | `aggregation` | `string` | Aggregation |
| `GraphItemModel` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `GraphItemModel` | `chartType` | `string` | Chart type |
| `GraphItemModel` | `dateEncoding` | `string` | How is the date field stored? |
| `GraphItemModel` | `epoch` | `instant` | Epoch |
| `GraphItemModel` | `filterField` | `string` | Only count rows where field |
| `GraphItemModel` | `filterValue` | `string` | Equals |
| `GraphItemModel` | `height` | `number` | Chart height |
| `GraphItemModel` | `limit` | `number` | Top N |
| `GraphItemModel` | `look` | `string` | Chart look |
| `GraphItemModel` | `nullCategoryLabel` | `string` | No-category label |
| `GraphItemModel` | `period` | `string` | Group by month / quarter / week / day / year |
| `GraphItemModel` | `rowEntity` | `entity` | Entity of the rows |
| `GraphItemModel` | `series` | `[SeriesSpec]` | Series |
| `GraphItemModel` | `showLegend` | `boolean` | Show legend |
| `GraphItemModel` | `showValues` | `boolean` | Show values |
| `GraphItemModel` | `sortDir` | `string` | Sort direction |
| `GraphItemModel` | `sortField` | `string` | Sort by |
| `GraphItemModel` | `stack` | `string` | Stacking |
| `GraphItemModel` | `timeAxis` | `boolean` | Time axis |
| `GraphItemModel` | `timeField` | `string` | Date field |
| `GraphItemModel` | `valueField` | `string` | Value field |
| `GraphItemGraph` | `categoryLabels` | `Map<string,string>` | Category labels |
| `GraphItemGraph` | `drillEvent` | `event` | Drill event |
| `GraphItemGraph` | `emptyDescription` | `string` | Empty chart description |
| `GraphItemGraph` | `emptyIcon` | `icon` | Empty chart icon |
| `GraphItemGraph` | `emptyTitle` | `string` | Empty chart title |
| `GraphItemGraph` | `subtitle` | `string` | Subtitle |
| `GraphItemGraph` | `title` | `string` | Title |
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
| `UploadedImageModel` | `UploadedImageLoaded`, `UploadedImageLoadFailed`, `UPLOAD`, `DELETE`, `DELETED`, `DELETE_REFUSED`, `REFETCH_PAGE`, `UploadedImageDeleted`, `UploadedImageDeleteFailed`, `UploadedImageStorageFailed`, `UploadedImageStored`, `UploadedImageCreated`, `UploadedImageUploadFailed` | `GUARDED_DELETE`, `STORAGE_UPLOAD_MANY`, `IMAGES_SCENE`, `UPLOAD`, `UploadedImageLoaded`, `UploadedImageLoadFailed`, `UploadedImageCreated`, `UploadedImageUploadFailed`, `UploadedImageDeleted`, `UploadedImageDeleteFailed` |
| `UploadedImageHeaderSkeleton` | none | none |
| `UploadedImageGridSkeleton` | none | none |
| `UploadedImageUploadingTitle` | none | none |
| `UploadedImageUploadedTitle` | none | none |
| `UploadedImageUpload` | `IMAGES_SCENE`, `UPLOAD`, `PAGE_CLICK` | `UPLOAD_PRESSED`, `PAGE_PRESSED` |
| `UploadedImageRasm` | `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `IMAGES_SCENE`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `IMAGES_PAINT` | `IMAGES_PAINT`, `RASM_PAINT`, `RASM_EXTENT`, `DELETE_PRESSED`, `PAGE_PRESSED` |
| `StorageClient` | `STORAGE_UPLOAD`, `STORAGE_UPLOAD_MANY`, `STORAGE_DOWNLOAD`, `STORAGE_LIST`, `STORAGE_DELETE`, `STORAGE_GET_SIGNED_URL`, `STORAGE_DO_UPLOAD`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL` | `STORAGE_UPLOADED_MANY`, `STORAGE_FAILED`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_UPLOAD`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL`, `STORAGE_REQUEST` |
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
| `UploadedImageModel` | `bucket` | `string` | Storage bucket |
| `UploadedImageModel` | `guardedDelete` | `boolean` | Is a delete checked against dependent rows? |
| `UploadedImageModel` | `maxBytesPerImage` | `number` | Size limit (bytes) |
| `UploadedImageModel` | `pageSize` | `number` | How many images to fetch per page? |
| `UploadedImageHeaderSkeleton` | `ariaBusy` | `boolean` | Aria-busy |
| `UploadedImageHeaderSkeleton` | `ariaCurrent` | `string` | Aria-current |
| `UploadedImageHeaderSkeleton` | `ariaDescribedby` | `string` | Aria-describedby |
| `UploadedImageHeaderSkeleton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `UploadedImageHeaderSkeleton` | `ariaHidden` | `boolean` | Aria-hidden |
| `UploadedImageHeaderSkeleton` | `ariaLabel` | `string` | Aria-label |
| `UploadedImageHeaderSkeleton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `UploadedImageHeaderSkeleton` | `ariaLive` | `string` | Aria-live |
| `UploadedImageHeaderSkeleton` | `ariaPressed` | `string` | Aria-pressed |
| `UploadedImageHeaderSkeleton` | `ariaSelected` | `boolean` | Aria-selected |
| `UploadedImageHeaderSkeleton` | `className` | `string` | Class Name |
| `UploadedImageHeaderSkeleton` | `columns` | `number` | Columns |
| `UploadedImageHeaderSkeleton` | `dir` | `string` | Dir |
| `UploadedImageHeaderSkeleton` | `enter` | `string` | Enter |
| `UploadedImageHeaderSkeleton` | `enterDelay` | `number` | Enter Delay |
| `UploadedImageHeaderSkeleton` | `fields` | `number` | Fields |
| `UploadedImageHeaderSkeleton` | `lang` | `string` | Lang |
| `UploadedImageHeaderSkeleton` | `role` | `string` | Role |
| `UploadedImageHeaderSkeleton` | `rows` | `number` | Rows |
| `UploadedImageHeaderSkeleton` | `skeleton` | `string` | Skeleton |
| `UploadedImageHeaderSkeleton` | `spec` | `string` | Spec |
| `UploadedImageHeaderSkeleton` | `tabIndex` | `number` | Tab Index |
| `UploadedImageHeaderSkeleton` | `variant` | `string` | Variant |
| `UploadedImageGridSkeleton` | `ariaBusy` | `boolean` | Aria-busy |
| `UploadedImageGridSkeleton` | `ariaCurrent` | `string` | Aria-current |
| `UploadedImageGridSkeleton` | `ariaDescribedby` | `string` | Aria-describedby |
| `UploadedImageGridSkeleton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `UploadedImageGridSkeleton` | `ariaHidden` | `boolean` | Aria-hidden |
| `UploadedImageGridSkeleton` | `ariaLabel` | `string` | Aria-label |
| `UploadedImageGridSkeleton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `UploadedImageGridSkeleton` | `ariaLive` | `string` | Aria-live |
| `UploadedImageGridSkeleton` | `ariaPressed` | `string` | Aria-pressed |
| `UploadedImageGridSkeleton` | `ariaSelected` | `boolean` | Aria-selected |
| `UploadedImageGridSkeleton` | `className` | `string` | Class Name |
| `UploadedImageGridSkeleton` | `columns` | `number` | Columns |
| `UploadedImageGridSkeleton` | `dir` | `string` | Dir |
| `UploadedImageGridSkeleton` | `enter` | `string` | Enter |
| `UploadedImageGridSkeleton` | `enterDelay` | `number` | Enter Delay |
| `UploadedImageGridSkeleton` | `fields` | `number` | Fields |
| `UploadedImageGridSkeleton` | `lang` | `string` | Lang |
| `UploadedImageGridSkeleton` | `role` | `string` | Role |
| `UploadedImageGridSkeleton` | `rows` | `number` | Rows |
| `UploadedImageGridSkeleton` | `skeleton` | `string` | Skeleton |
| `UploadedImageGridSkeleton` | `spec` | `string` | Spec |
| `UploadedImageGridSkeleton` | `tabIndex` | `number` | Tab Index |
| `UploadedImageGridSkeleton` | `variant` | `string` | Variant |
| `UploadedImageUploadingTitle` | `align` | `string` | Align |
| `UploadedImageUploadingTitle` | `ariaBusy` | `boolean` | Aria-busy |
| `UploadedImageUploadingTitle` | `ariaCurrent` | `string` | Aria-current |
| `UploadedImageUploadingTitle` | `ariaDescribedby` | `string` | Aria-describedby |
| `UploadedImageUploadingTitle` | `ariaExpanded` | `boolean` | Aria-expanded |
| `UploadedImageUploadingTitle` | `ariaHidden` | `boolean` | Aria-hidden |
| `UploadedImageUploadingTitle` | `ariaLabel` | `string` | Aria-label |
| `UploadedImageUploadingTitle` | `ariaLabelledby` | `string` | Aria-labelledby |
| `UploadedImageUploadingTitle` | `ariaLive` | `string` | Aria-live |
| `UploadedImageUploadingTitle` | `ariaPressed` | `string` | Aria-pressed |
| `UploadedImageUploadingTitle` | `ariaSelected` | `boolean` | Aria-selected |
| `UploadedImageUploadingTitle` | `asProp` | `string` | As |
| `UploadedImageUploadingTitle` | `children` | `node` | Children |
| `UploadedImageUploadingTitle` | `className` | `string` | Class Name |
| `UploadedImageUploadingTitle` | `color` | `string` | Color |
| `UploadedImageUploadingTitle` | `content` | `node` | Content |
| `UploadedImageUploadingTitle` | `dir` | `string` | Dir |
| `UploadedImageUploadingTitle` | `enter` | `string` | Enter |
| `UploadedImageUploadingTitle` | `enterDelay` | `number` | Enter Delay |
| `UploadedImageUploadingTitle` | `format` | `string` | Format |
| `UploadedImageUploadingTitle` | `lang` | `string` | Lang |
| `UploadedImageUploadingTitle` | `level` | `number` | Level |
| `UploadedImageUploadingTitle` | `overflow` | `string` | Overflow |
| `UploadedImageUploadingTitle` | `role` | `string` | Role |
| `UploadedImageUploadingTitle` | `size` | `string` | Size |
| `UploadedImageUploadingTitle` | `skeleton` | `string` | Skeleton |
| `UploadedImageUploadingTitle` | `style` | `Map<string,string>` | Style |
| `UploadedImageUploadingTitle` | `tabIndex` | `number` | Tab Index |
| `UploadedImageUploadingTitle` | `truncate` | `boolean` | Truncate |
| `UploadedImageUploadingTitle` | `variant` | `string` | Variant |
| `UploadedImageUploadingTitle` | `weight` | `string` | Weight |
| `UploadedImageUploadedTitle` | `align` | `string` | Align |
| `UploadedImageUploadedTitle` | `ariaBusy` | `boolean` | Aria-busy |
| `UploadedImageUploadedTitle` | `ariaCurrent` | `string` | Aria-current |
| `UploadedImageUploadedTitle` | `ariaDescribedby` | `string` | Aria-describedby |
| `UploadedImageUploadedTitle` | `ariaExpanded` | `boolean` | Aria-expanded |
| `UploadedImageUploadedTitle` | `ariaHidden` | `boolean` | Aria-hidden |
| `UploadedImageUploadedTitle` | `ariaLabel` | `string` | Aria-label |
| `UploadedImageUploadedTitle` | `ariaLabelledby` | `string` | Aria-labelledby |
| `UploadedImageUploadedTitle` | `ariaLive` | `string` | Aria-live |
| `UploadedImageUploadedTitle` | `ariaPressed` | `string` | Aria-pressed |
| `UploadedImageUploadedTitle` | `ariaSelected` | `boolean` | Aria-selected |
| `UploadedImageUploadedTitle` | `asProp` | `string` | As |
| `UploadedImageUploadedTitle` | `children` | `node` | Children |
| `UploadedImageUploadedTitle` | `className` | `string` | Class Name |
| `UploadedImageUploadedTitle` | `color` | `string` | Color |
| `UploadedImageUploadedTitle` | `content` | `node` | Content |
| `UploadedImageUploadedTitle` | `dir` | `string` | Dir |
| `UploadedImageUploadedTitle` | `enter` | `string` | Enter |
| `UploadedImageUploadedTitle` | `enterDelay` | `number` | Enter Delay |
| `UploadedImageUploadedTitle` | `format` | `string` | Format |
| `UploadedImageUploadedTitle` | `lang` | `string` | Lang |
| `UploadedImageUploadedTitle` | `level` | `number` | Level |
| `UploadedImageUploadedTitle` | `overflow` | `string` | Overflow |
| `UploadedImageUploadedTitle` | `role` | `string` | Role |
| `UploadedImageUploadedTitle` | `size` | `string` | Size |
| `UploadedImageUploadedTitle` | `skeleton` | `string` | Skeleton |
| `UploadedImageUploadedTitle` | `style` | `Map<string,string>` | Style |
| `UploadedImageUploadedTitle` | `tabIndex` | `number` | Tab Index |
| `UploadedImageUploadedTitle` | `truncate` | `boolean` | Truncate |
| `UploadedImageUploadedTitle` | `variant` | `string` | Variant |
| `UploadedImageUploadedTitle` | `weight` | `string` | Weight |
| `UploadedImageUpload` | `accept` | `string` | MIME filter |
| `UploadedImageUpload` | `maxBytesPerImage` | `number` | Size limit (bytes) |
| `UploadedImageUpload` | `maxImages` | `number` | Max images |
| `UploadedImageUpload` | `title` | `string` | Section title |
| `UploadedImageRasm` | `btnH` | `number` | Button height |
| `UploadedImageRasm` | `btnW` | `number` | Pager button width |
| `UploadedImageRasm` | `capH` | `number` | Caption height |
| `UploadedImageRasm` | `gap` | `number` | Gap |
| `UploadedImageRasm` | `id` | `string` | Id |
| `UploadedImageRasm` | `loadingLabel` | `string` | Loading caption |
| `UploadedImageRasm` | `lookSet` | `string` | Look set |
| `UploadedImageRasm` | `nextLabel` | `string` | Next label |
| `UploadedImageRasm` | `order` | `number` | Focus order |
| `UploadedImageRasm` | `prevLabel` | `string` | Previous label |
| `UploadedImageRasm` | `removeLabel` | `string` | Remove label |
| `UploadedImageRasm` | `tileW` | `number` | Tile width |
| `UploadedImageRasm` | `title` | `string` | Section title |
| `UploadedImageRasm` | `titleH` | `number` | Title height |
| `UploadedImageRasm` | `uploadedLabel` | `string` | Uploaded caption |
| `UploadedImageRasm` | `uploadingLabel` | `string` | Uploading caption |
| `UploadedImageRasm` | `z` | `number` | Z |
| `StorageClient` | `bucket` | `string` | Default bucket |
| `StorageClient` | `clientKeyPrefix` | `string` | Keys a client may touch |
| `StorageClient` | `clientOps` | `[string]` | What a client may do |
| `StorageClient` | `clientSignIn` | `boolean` | Clients must be signed in |
| `StorageClient` | `stepOwner` | `string` |  |
| `StorageGate` | `hostEnv` | `string` | Host variable |
| `StorageGate` | `keyIdEnv` | `string` | Access key id variable |
| `StorageGate` | `port` | `number` | Port |
| `StorageGate` | `publicUrlEnv` | `string` | Public url variable |
| `StorageGate` | `region` | `string` | Signing region |
| `StorageGate` | `regionEnv` | `string` | Region variable |
| `StorageGate` | `stepOwner` | `string` |  |
| `StorageGate` | `tls` | `boolean` | TLS |
| `StorageCall` | `bucketPublic` | `boolean` | Is the bucket itself publicly readable? |
| `StorageCall` | `pathPrefix` | `string` | Path prefix |
| `StorageCall` | `pathStyle` | `boolean` | Bucket in the path |
| `StorageCall` | `stepOwner` | `string` |  |
| `StorageSigner` | `secretAccessKey` | `secret` | Secret access key credential |
| `StorageSigner` | `stepOwner` | `string` |  |
| `StorageKeyed` | `stepOwner` | `string` |  |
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
| `StorageHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `StorageHttp` | `recvBytes` | `number` | Read size |
| `StorageHttp` | `serverName` | `string` | Server name |
| `StorageHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `StorageHttp` | `statusLinePattern` | `string` | Status line |
| `StorageHttp` | `stepOwner` | `string` |  |
| `StorageHttp` | `streams` | `[string]` | Streams |
| `StorageHttp` | `targetPattern` | `string` | Target |
| `StorageHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `StorageHttp` | `tokenPattern` | `string` | Token |
| `StorageHttp` | `valuePattern` | `string` | Header value |
| `StorageTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `StorageTimeout` | `stepOwner` | `string` |  |
| `StorageTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `StorageRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `StorageRetry` | `maxAttempts` | `number` | Maximum attempts |
| `StorageRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `StorageRetry` | `multiplier` | `number` | Backoff multiplier |
| `StorageRetry` | `stepOwner` | `string` |  |

### `std-import`

std-import as a Function: a source menu (Paste text / Markdown files defaults; caller can override via config.sources) plus the OS file picker for file-kind sources, split into a model and two views. ImportMenuModel resolves the picked source, opens the OS file picker for file-kind sources and emits IMPORT_REQUESTED { source, files } on the bus (source is the picked SourceOption descriptor; files carries file metadata when the picker ran, empty otherwise), and announces the sources as IMPORT_SCENE { scene }. ImportMenu draws the scene as the web dropdown menu; ImportMenuRasm hands the scene to the Rasm kit (a pressable trigger, an overlay and a list with one row per source) and turns the kit's presses back into IMPORT_SOURCE_PRESSED. The actual import work is delegated to a sibling std-migration-job, which listens for IMPORT_REQUESTED and drives the migration service. Mirrors std-export: the menu emits each entry's own literal event field, so overriding the event alone does not retarget the click — also set sources[].event to match.

```clojure
uses Import from "std/behaviors/std-import"
```

Entity: `ImportPanel` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ImportMenuModel` | `IMPORT_SOURCE_CHOSEN`, `IMPORT_REQUESTED`, `IMPORT_FAILED`, `FILES_PICKED`, `PICK_FAILED` | `IMPORT_REQUESTED`, `IMPORT_FAILED`, `FILES_PICKED`, `PICK_FAILED`, `IMPORT_SCENE` |
| `ImportMenu` | `IMPORT_SCENE`, `IMPORT_SOURCE_PICKED` | `IMPORT_SOURCE_PRESSED` |
| `ImportMenuRasm` | `IMPORT_SCENE`, `IMPORT_OPEN_PRESSED`, `IMPORT_ROW_PRESSED` | `RASM_PRESS_SET`, `RASM_LIST_ROWS`, `RASM_OVERLAY_OPEN`, `RASM_OVERLAY_CLOSE`, `IMPORT_SOURCE_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ImportMenuModel` | `accept` | `string` | Accepted file types |
| `ImportMenuModel` | `menuSources` | `[SourceOption]` | Import source menu entries |
| `ImportMenuModel` | `sources` | `[SourceOption]` | Import sources |
| `ImportMenu` | `buttonLabel` | `string` | Button label |
| `ImportMenuRasm` | `buttonId` | `string` | Trigger id |
| `ImportMenuRasm` | `buttonLabelKey` | `string` | Button label key |
| `ImportMenuRasm` | `listId` | `string` | List id |
| `ImportMenuRasm` | `overlayId` | `string` | Overlay id |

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

std-modal as a Function: a record form in a modal split into a model and two views. ModalRecordModel holds the open and close, the row to show, the save handshake and the notifications, and announces every change as MODAL_SCENE; ModalRecordModal draws the scene as the web form; ModalRecordRasm paints it on the Rasm canvas, editable through a std-rasm-form when formFields is set and read-only otherwise. The web view hands its presses back as SAVE_PRESSED and CLOSE_PRESSED; the Rasm view hands CLOSE_PRESSED and, for its form, SAVE_VALUES_PRESSED, which the consumer maps to its entity and sends as SUBMIT.

```clojure
uses Modal from "std/behaviors/std-modal"
```

Entity: `ModalRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ModalRecordModel` | `ModalOptionsLoaded`, `ModalOptionsFailed`, `ModalAskNext`, `SAVE`, `ModalRecordLoadFailed`, `SEED`, `OPEN`, `ModalRecordLoaded`, `CLOSE`, `SUBMIT`, `SAVED`, `SAVE_REJECTED` | `SAVE`, `MODAL_SCENE`, `ModalRecordLoadFailed`, `ModalRecordLoaded`, `ModalOptionsLoaded`, `ModalOptionsFailed`, `ModalAskNext` |
| `ModalRecordModal` | `MODAL_SCENE`, `FORM_SUBMIT`, `CLOSE` | `SAVE_PRESSED`, `CLOSE_PRESSED` |
| `ModalRecordRasm` | `MODAL_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_RESIZE`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `RASM_FORM_SUBMITTED`, `RASM_KEYPRESS`, `MODAL_RASM_PAINT` | `MODAL_RASM_PAINT`, `RASM_PAINT`, `RASM_FOCUS_TRAP`, `RASM_PLACE`, `RASM_FOCUS_RELEASE`, `CLOSE_PRESSED`, `RASM_FORM_SET`, `RASM_FORM_SUBMIT`, `SAVE_VALUES_PRESSED`, `ACTION_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ModalRecordModel` | `awaitSave` | `boolean` | Keep the form open until the save is confirmed? |
| `ModalRecordModel` | `fields` | `[field]` | Which fields does the form show? |
| `ModalRecordModel` | `maxRows` | `number` | Most rows per load |
| `ModalRecordModel` | `mode` | `string` | Is this for creating or editing? |
| `ModalRecordModel` | `relationFields` | `[ModalRelationField]` | Which relation fields does the form pick from? |
| `ModalRecordModel` | `relationScopes` | `Map<string,string>` | Which field of a related row does each relation option carry? |
| `ModalRecordModel` | `relationsData` | `Map<string,[ModalRelationOption]>` | Which options are authored for a relation field? |
| `ModalRecordModel` | `reopenOnOpen` | `boolean` | Does a second Open repaint the open form? |
| `ModalRecordModel` | `savedMessage` | `string` | What should the confirmation say? |
| `ModalRecordModal` | `conditionalFields` | `Map<string,SExpr>` | Which fields show only under a condition? |
| `ModalRecordModal` | `descriptionHints` | `boolean` | Should each field show its schema description as help text? |
| `ModalRecordModal` | `detailPattern` | `pattern` | Layout pattern |
| `ModalRecordModal` | `detailSlot` | `slot` | Render slot |
| `ModalRecordModal` | `fieldOverrides` | `[ModalFieldOverride]` | Any per-field display copy overrides? |
| `ModalRecordModal` | `fields` | `[field]` | Which fields appear in the form? |
| `ModalRecordModal` | `icon` | `string` | Which icon appears in the modal header? |
| `ModalRecordModal` | `relationOptions` | `Map<string,SExpr>` | Which options does a relation field offer? |
| `ModalRecordModal` | `relationScopes` | `Map<string,string>` | Which field of a related row does each relation option carry? |
| `ModalRecordModal` | `sections` | `[ModalSection]` | Which fieldsets group the fields? |
| `ModalRecordModal` | `submitLabel` | `string` | What should the submit button say? |
| `ModalRecordModal` | `title` | `string` | What should the modal heading say? |
| `ModalRecordRasm` | `actions` | `[RasmModalAction]` | Actions |
| `ModalRecordRasm` | `buttonH` | `number` | Button height |
| `ModalRecordRasm` | `cancelLabel` | `MessageKey` | Cancel label |
| `ModalRecordRasm` | `deniedLabel` | `MessageKey` | Refused by an access rule |
| `ModalRecordRasm` | `errorH` | `number` | Error line height |
| `ModalRecordRasm` | `fieldH` | `number` | Field height |
| `ModalRecordRasm` | `fields` | `[string]` | Fields |
| `ModalRecordRasm` | `formFields` | `[RasmFormField]` | Form fields |
| `ModalRecordRasm` | `formId` | `string` | Form id |
| `ModalRecordRasm` | `gap` | `number` | Gap |
| `ModalRecordRasm` | `height` | `number` | Height |
| `ModalRecordRasm` | `id` | `string` | Id |
| `ModalRecordRasm` | `lineH` | `number` | Line height |
| `ModalRecordRasm` | `lookSet` | `string` | Look set |
| `ModalRecordRasm` | `margin` | `number` | Margin |
| `ModalRecordRasm` | `order` | `number` | Focus order |
| `ModalRecordRasm` | `pad` | `number` | Padding |
| `ModalRecordRasm` | `pickerControl` | `string` | Picker control |
| `ModalRecordRasm` | `pickerH` | `number` | Picker height |
| `ModalRecordRasm` | `saveLabel` | `MessageKey` | Save label |
| `ModalRecordRasm` | `title` | `string` | Title |
| `ModalRecordRasm` | `titleKey` | `MessageKey` | Title key |
| `ModalRecordRasm` | `titleParams` | `RasmTextParams` | Title params |
| `ModalRecordRasm` | `width` | `number` | Width |
| `ModalRecordRasm` | `z` | `number` | Z |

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

### `std-page-presence`

who else is on a page right now. While a viewer has the page open, PagePresenceBeat sends a beat every beatSeconds; PagePresenceModel stamps the viewer's own row (one per page key and person) with the beat's time and reads the rows of the same page key stamped in the last windowSeconds, leaving the viewer out, and PagePresence draws them as a line of names. A page key a composer moves with PRESENCE_SCOPE (a record's id) narrows presence to one record. A viewer who leaves stops beating and drops off the line once the window passes.

```clojure
uses PagePresence from "std/behaviors/std-page-presence"
```

Entity: `PresenceScene` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PagePresenceBeat` | none | `PRESENCE_BEAT` |
| `PagePresenceModel` | `PRESENCE_SCOPE`, `PRESENCE_BEAT`, `PRESENCE_FAILED`, `PRESENCE_STAMPED`, `PRESENCE_READ_FAILED`, `PRESENCE_READ` | `PRESENCE_SCENE`, `PRESENCE_BEAT`, `PRESENCE_UNAVAILABLE` |
| `PagePresence` | `PRESENCE_SCENE`, `PRESENCE_UNAVAILABLE` | none |
| `PagePresencePreview` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PagePresenceModel` | `pageKey` | `string` | Page key |
| `PagePresenceModel` | `windowSeconds` | `number` | Seconds a beat counts |
| `PagePresence` | `hereText` | `string` | Words after the names |
| `PagePresence` | `unavailableText` | `string` | Text when presence fails |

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

std-panel-launcher as a Function: a floating button that opens a side panel holding one trait (an assistant, a help panel, a cart), split into a model and two views. PanelLauncherModel holds whether the panel is open, the busy flag, the hint and the heading an opener chose (OPEN, CLOSE, LAUNCHER_OPEN, LAUNCHER_CLOSE, LAUNCHER_HINT, LAUNCHER_BUSY, HINT_HUSHED) and announces every change as PANEL_SCENE { scene }. PanelLauncher draws the scene on the web: closed, the button floats bottom-right; open, the panel shows `contentTrait` under the heading (a `headings` row, else `title`) and the button steps aside; the panel slot defaults to `dock`, which pushes the page aside on wide screens and becomes a side sheet below 1024px. PanelLauncherRasm paints the same scene on the Rasm canvas as a pill button at the inline end of the bottom edge (with the hint bubble above it) and, open, opens a std-rasm-overlay sheet whose content rect it fills with the heading, a close button and the rect it places for `contentId`; the overlay owns the scrim, the sheet and Escape. Both views hand their presses back as OPEN_PRESSED, CLOSE_PRESSED and HINT_HUSHED_PRESSED. List the trait on every page that should carry the button — it never injects itself.

```clojure
uses PanelLauncher from "std/behaviors/std-panel-launcher"
```

Entity: `PanelLauncherView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PanelLauncherModel` | `LAUNCHER_HINT`, `LAUNCHER_BUSY`, `HINT_HUSHED`, `LAUNCHER_OPEN`, `OPEN`, `CLOSE`, `LAUNCHER_CLOSE` | `PANEL_SCENE`, `LAUNCHER_HINT_HUSHED`, `LAUNCHER_CLOSED` |
| `PanelLauncher` | `PANEL_SCENE`, `OPEN`, `CLOSE`, `HINT_HUSHED` | `OPEN_PRESSED`, `CLOSE_PRESSED`, `HINT_HUSHED_PRESSED` |
| `PanelLauncherRasm` | `PANEL_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_RESIZE`, `RASM_PLACE`, `LAUNCHER_RASM_PLACED`, `RASM_OVERLAY_DISMISSED`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `LAUNCHER_RASM_PAINT` | `LAUNCHER_RASM_PAINT`, `LAUNCHER_RASM_PLACED`, `RASM_PAINT`, `RASM_PLACE`, `RASM_OVERLAY_OPEN`, `RASM_OVERLAY_CLOSE`, `OPEN_PRESSED`, `CLOSE_PRESSED`, `HINT_HUSHED_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PanelLauncher` | `busyImage` | `string` | Busy picture |
| `PanelLauncher` | `button` | `boolean` | Show the floating button? |
| `PanelLauncher` | `buttonView` | `render-ui` | Button view |
| `PanelLauncher` | `closeLabel` | `string` | Close button label |
| `PanelLauncher` | `contentTrait` | `trait` | What does the panel hold? |
| `PanelLauncher` | `headingTrait` | `trait` | What does a heading open show? |
| `PanelLauncher` | `headings` | `[PanelHeading]` | Headings by opener |
| `PanelLauncher` | `icon` | `icon` | Button icon |
| `PanelLauncher` | `image` | `string` | Button picture |
| `PanelLauncher` | `label` | `string` | Button label |
| `PanelLauncher` | `panelSlot` | `slot` | Where the panel opens |
| `PanelLauncher` | `panelView` | `render-ui` | Panel view |
| `PanelLauncher` | `title` | `string` | Panel title |
| `PanelLauncherRasm` | `bodyId` | `string` | Body id |
| `PanelLauncherRasm` | `button` | `boolean` | Show the button? |
| `PanelLauncherRasm` | `buttonH` | `number` | Button height |
| `PanelLauncherRasm` | `buttonW` | `number` | Button width |
| `PanelLauncherRasm` | `closeH` | `number` | Close height |
| `PanelLauncherRasm` | `closeKey` | `MessageKey` | Close label key |
| `PanelLauncherRasm` | `closeW` | `number` | Close width |
| `PanelLauncherRasm` | `contentId` | `string` | Content id |
| `PanelLauncherRasm` | `gap` | `number` | Gap |
| `PanelLauncherRasm` | `headerH` | `number` | Header height |
| `PanelLauncherRasm` | `headings` | `[PanelHeading]` | Headings by opener |
| `PanelLauncherRasm` | `hintH` | `number` | Hint height |
| `PanelLauncherRasm` | `hintW` | `number` | Hint width |
| `PanelLauncherRasm` | `id` | `string` | Id |
| `PanelLauncherRasm` | `labelKey` | `MessageKey` | Button label key |
| `PanelLauncherRasm` | `lookSet` | `string` | Look set |
| `PanelLauncherRasm` | `margin` | `number` | Margin |
| `PanelLauncherRasm` | `order` | `number` | Focus order |
| `PanelLauncherRasm` | `overlayId` | `string` | Overlay id |
| `PanelLauncherRasm` | `titleKey` | `MessageKey` | Title key |
| `PanelLauncherRasm` | `z` | `number` | Z |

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

std-quick-search as a Function: split into a model and two views. QuickSearchModel holds the typed text and the records, asks the app for them and navigates, and announces every change as QUICK_SEARCH_SCENE { scene }; QuickSearch draws the scene as the web search box and QuickSearchRasm paints it through a Rasm textfield and list; both hand typing, picks and Enter back as QUICK_SEARCH_TYPED_PRESSED, QUICK_SEARCH_PICK_PRESSED and QUICK_SEARCH_SUBMIT_PRESSED. std-quick-search — a search box that suggests as the viewer types, for a top bar: the first suggestion opens the full results page for the typed text, the rest are records (each with a badge naming its kind, in the colour the app gives that kind) matched on the text. The records arrive from the app as QUICK_SEARCH_ROWS events, one per kind, after the box asks for them with QUICK_SEARCH_LOAD on the first text typed since it mounted (a page that is only looked at reads nothing); the box holds them, narrows them to the typed text and never reads app data itself. With askEachQuery on, the box asks on every typed text instead, carrying it, and keeps only rows answering its current text, for a library too large to hold in the page. Typing navigates nowhere; picking a suggestion opens it, and Enter with no suggestion highlighted opens the results page for the typed text.

```clojure
uses QuickSearch from "std/behaviors/std-quick-search"
```

Entity: `QuickSearchView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `QuickSearchModel` | `QUICK_SEARCH_TYPED`, `QUICK_SEARCH_ROWS`, `QUICK_SEARCH_PAINT`, `QUICK_SEARCH_PICKED`, `QUICK_SEARCH_SUBMITTED`, `QUICK_SEARCH_SCOPE_CLEARED`, `QUICK_SEARCH_SCOPE_SET` | `QUICK_SEARCH_LOAD`, `QUICK_SEARCH_PAINT`, `QUICK_SEARCH_SCENE` |
| `QuickSearch` | `QUICK_SEARCH_SCENE`, `QUICK_SEARCH_INPUT`, `QUICK_SEARCH_PICK`, `QUICK_SEARCH_SUBMIT`, `QUICK_SEARCH_SCOPE_CLEAR` | `QUICK_SEARCH_TYPED_PRESSED`, `QUICK_SEARCH_PICK_PRESSED`, `QUICK_SEARCH_SUBMIT_PRESSED`, `QUICK_SEARCH_SCOPE_CLEAR_PRESSED` |
| `QuickSearchRasm` | `QUICK_SEARCH_SCENE`, `BUFFER_EDITED`, `RASM_KEYPRESS`, `QUICK_SEARCH_ROW_PRESSED` | `RASM_LIST_ROWS`, `QUICK_SEARCH_TYPED_PRESSED`, `QUICK_SEARCH_PICK_PRESSED`, `QUICK_SEARCH_SUBMIT_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `QuickSearchModel` | `askEachQuery` | `boolean` | Ask the app on every typed text? |
| `QuickSearchModel` | `echoRouteQuery` | `boolean` | Show the results page text in the box? |
| `QuickSearchModel` | `enabled` | `boolean` | Suggest as the viewer types? |
| `QuickSearchModel` | `maxSuggestions` | `number` | Most record suggestions |
| `QuickSearchModel` | `resultsPath` | `string` | Results page path |
| `QuickSearchModel` | `scope` | `QuickSearchScope` | Search inside |
| `QuickSearch` | `debounceMs` | `number` | Typing pause |
| `QuickSearch` | `expandOnPhone` | `boolean` | Open full screen on a phone? |
| `QuickSearch` | `kindLabels` | `Map<string,string>` | Kind tags |
| `QuickSearch` | `placeholder` | `string` | Placeholder text |
| `QuickSearch` | `resultsLabel` | `string` | Results suggestion kind |
| `QuickSearchRasm` | `fieldId` | `string` | Field id |
| `QuickSearchRasm` | `listId` | `string` | List id |
| `QuickSearchRasm` | `resultsLabel` | `string` | Results suggestion kind |
| `QuickSearchRasm` | `resultsPrefix` | `string` | Results row title |

### `std-rating-review`

Airbnb / Amazon / Google Maps style review surface, split into models and views. RatingReviewBoardModel holds the review board (loading / viewing / composing / submitting / submitted / error, the three sorts, helpful votes, the fetch and the persist) and announces every change as REVIEW_SCENE { scene }; RatingReviewBoard draws the scene as the web page (header with aggregate score + Write CTA, per-star distribution bars, sort tabs, the reviews list, the compose form) and RatingReviewRasm drives the Rasm kit atoms (the review rows, the average and the count, the state block, the sort and submit buttons) from the same scene. RatingReviewSubmitModel and RatingReviewSubmit are the same split for the standalone compose form, announcing REVIEW_SUBMIT_SCENE. The views hand every press back as WRITE_REVIEW_PRESSED, RATE_DRAFT_PRESSED, SUBMIT_REVIEW_PRESSED, CANCEL_REVIEW_PRESSED, CHANGE_SORT_PRESSED, MARK_HELPFUL_PRESSED and RESTART_PRESSED.

```clojure
uses RatingReview from "std/behaviors/std-rating-review"
```

Entity: `ReviewView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RatingReviewBoardModel` | `ReviewsLoaded`, `ReviewsLoadFailed`, `ReviewSaved`, `ReviewSaveFailed`, `WRITE_REVIEW`, `CHANGE_SORT`, `MARK_HELPFUL`, `RATE_DRAFT`, `COMMENT_CHANGED`, `SUBMIT_REVIEW`, `CANCEL_REVIEW`, `RESTART` | `ReviewsLoaded`, `ReviewsLoadFailed`, `ReviewSaved`, `ReviewSaveFailed`, `REVIEW_SCENE` |
| `RatingReviewBoard` | `REVIEW_SCENE`, `WRITE_REVIEW`, `RATE_DRAFT`, `SUBMIT_REVIEW`, `CANCEL_REVIEW`, `CHANGE_SORT`, `MARK_HELPFUL`, `RESTART` | `WRITE_REVIEW_PRESSED`, `RATE_DRAFT_PRESSED`, `SUBMIT_REVIEW_PRESSED`, `CANCEL_REVIEW_PRESSED`, `CHANGE_SORT_PRESSED`, `MARK_HELPFUL_PRESSED`, `RESTART_PRESSED`, `REVIEW_OPENED` |
| `RatingReviewRasm` | `REVIEW_SCENE`, `REVIEW_WRITE`, `REVIEW_CANCEL`, `REVIEW_SORT_RECENT`, `REVIEW_SORT_HIGHEST`, `REVIEW_SORT_LOWEST`, `REVIEW_SUBMIT`, `REVIEW_COMMENT_CHANGED`, `REVIEW_RATING_CHOSEN` | `RASM_TEXT_SET`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `RASM_PRESS_SET`, `RASM_CHOICE_SET`, `WRITE_REVIEW_PRESSED`, `CANCEL_REVIEW_PRESSED`, `CHANGE_SORT_PRESSED`, `SUBMIT_REVIEW_PRESSED`, `REVIEW_COMMENT_CHANGED_PRESSED`, `RATE_DRAFT_PRESSED` |
| `RatingReviewSubmitModel` | `RATE_DRAFT`, `SUBMIT_REVIEW`, `CANCEL_REVIEW`, `ReviewSaved`, `ReviewSaveFailed`, `RESTART` | `ReviewSaved`, `ReviewSaveFailed`, `REVIEW_SUBMIT_SCENE` |
| `RatingReviewSubmit` | `REVIEW_SUBMIT_SCENE`, `RATE_DRAFT`, `SUBMIT_REVIEW`, `CANCEL_REVIEW`, `RESTART` | `RATE_DRAFT_PRESSED`, `SUBMIT_REVIEW_PRESSED`, `CANCEL_REVIEW_PRESSED`, `RESTART_PRESSED` |
| `RatingReviewPageNav` | `OPEN_REVIEW_FORM` | `OPEN_REVIEW_FORM` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RatingReviewBoardModel` | `maxRows` | `number` | Most rows read |
| `RatingReviewBoardModel` | `starDistribution` | `[StarBucket]` | Star bars |
| `RatingReviewBoard` | `cancelLabel` | `string` | Cancel button |
| `RatingReviewBoard` | `cardLook` | `string` | Card look |
| `RatingReviewBoard` | `reviewFields` | `[string]` | Review form fields |
| `RatingReviewBoard` | `rowOpenEvent` | `event` | On row click |
| `RatingReviewBoard` | `sortOptions` | `[SortOption]` | Sort tabs |
| `RatingReviewBoard` | `subjectTitle` | `string` | Subject title |
| `RatingReviewBoard` | `submitLabel` | `string` | Submit button |
| `RatingReviewBoard` | `writeLabel` | `string` | Write CTA |
| `RatingReviewRasm` | `averageId` | `string` | Average id |
| `RatingReviewRasm` | `countId` | `string` | Count id |
| `RatingReviewRasm` | `highestId` | `string` | Highest button id |
| `RatingReviewRasm` | `listId` | `string` | List id |
| `RatingReviewRasm` | `lowestId` | `string` | Lowest button id |
| `RatingReviewRasm` | `ratingId` | `string` | Rating choice id |
| `RatingReviewRasm` | `ratingSuffix` | `string` | Rating suffix |
| `RatingReviewRasm` | `recentId` | `string` | Recent button id |
| `RatingReviewRasm` | `stateId` | `string` | State id |
| `RatingReviewRasm` | `submitId` | `string` | Submit button id |
| `RatingReviewRasm` | `submittingLabel` | `string` | Submitting title |
| `RatingReviewRasm` | `thanksLabel` | `string` | Thanks title |
| `RatingReviewSubmit` | `allowComment` | `boolean` | Allow comment |
| `RatingReviewSubmit` | `cancelLabel` | `string` | Cancel button |
| `RatingReviewSubmit` | `cardLook` | `string` | Card look |
| `RatingReviewSubmit` | `maxStars` | `number` | Max stars |
| `RatingReviewSubmit` | `submitLabel` | `string` | Submit button |
| `RatingReviewSubmit` | `title` | `string` | Form title |
| `RatingReviewPageNav` | `navSlot` | `slot` | Link slot |

### `std-record-detail`

split into a model and a web view. RecordItemDetailModel owns the fetch-one-record state machine and the document editing session and announces every change as DETAIL_SCENE { scene }; RecordItemDetail is the web view that draws the scene as the detail-panel (or the document surface) and raises the pattern events. Originally: single primitive: detail-panel. Owns the fetch-one-record state machine (loading → viewing → error, with RETRY), the record counterpart to std-browse's collection machine. Consumers configure fields/sections/actions and the title/subtitle/status bindings; the atom fetches by the id (or, for slug-routed records, the slug) carried on INIT and renders the panel. `detailLook` (panel default / modal / page / document) selects the render body, exactly as std-browse's browseLook selects a collection shape. The `document` look is for records whose shape IS a document (wiki page, note, article): the pure writing surface — a big inline-editable title with the rich-text body DIRECTLY beneath it, Edit/Done and the actions menu tucked into the header corner — where clicking the body drops a cursor in, every typing pause autosaves (CONTENT_SAVED, which the host persists QUIETLY — no refetch, or the editor unmounts mid-keystroke), and Done emits CONTENT_COMMITTED (the host refetches and snapshots version history on this one). Metadata never sits between the title and the words: compose the sibling RecordItemDetails trait beside the doc for a Gutenberg-style settings rail. A row minted blank by a document-first create arrives with draft=1 on INIT and opens straight in the editor. Pair with std-detail-layout for the back + breadcrumb chrome — that atom owns navigation, this one owns the record — exactly as a list page pairs std-browse with std-app-layout.

```clojure
uses RecordDetail from "std/behaviors/std-record-detail"
```

Entity: `RecordItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RecordItemDetailModel` | `OPEN_VIEW`, `RecordItemLoadedFetched`, `RowsIncluded`, `RecordItemLoaded`, `RecordItemSlugLoadedFetched`, `RecordItemSlugLoaded`, `RecordItemLoadFailed`, `CONTENT_CHANGE`, `TITLE_COMMITTED`, `DONE_EDITING`, `CLOSE_VIEW`, `EDIT_CONTENT`, `RETRY` | `IncludeRows`, `RecordItemLoadedFetched`, `RecordItemSlugLoadedFetched`, `CRUMB_LABEL`, `RecordItemLoaded`, `RecordItemSlugLoaded`, `RecordItemLoadFailed`, `CONTENT_SAVED`, `CONTENT_COMMITTED`, `DETAIL_SCENE` |
| `RecordItemDetail` | `DETAIL_SCENE` | `EDIT`, `DELETE`, `TITLE_COMMITTED`, `CLOSE_VIEW`, `EDIT_CONTENT`, `DONE_EDITING`, `CONTENT_CHANGE` |
| `RecordLinkChips` | `SHOW_LINKS` | `RELATION_OPEN` |
| `RecordItemWithLinks` | none | none |
| `RecordItemDetails` | `SHOW_DETAILS`, `OPEN_DETAILS`, `CLOSE`, `META_CHANGE` | `META_SAVED`, `RELATION_OPEN` |
| `RecordItemDetailRasm` | `DETAIL_SCENE`, `DETAIL_EDIT_TAPPED`, `DETAIL_DELETE_TAPPED`, `DETAIL_CLOSE_TAPPED`, `DETAIL_RETRY` | `RASM_VISIBLE`, `RASM_TEXT_SET`, `RASM_STATE_SET`, `RASM_FIELDS_SET`, `EDIT_PRESSED`, `DELETE_PRESSED`, `CLOSE_PRESSED`, `RETRY_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RecordItemDetailModel` | `contentField` | `field` | Which field holds the document body? |
| `RecordItemDetailModel` | `coverField` | `field` | Which field is the cover image? |
| `RecordItemDetailModel` | `crumbKey` | `MessageKey` | Breadcrumb message key |
| `RecordItemDetailModel` | `crumbKeyWhen` | `boolean` | Use the breadcrumb message key? |
| `RecordItemDetailModel` | `crumbParents` | `[CrumbLink]` | Ancestor crumbs |
| `RecordItemDetailModel` | `crumbTab` | `boolean` | Name the opened tab in the breadcrumb? |
| `RecordItemDetailModel` | `detailLook` | `string` | Detail look |
| `RecordItemDetailModel` | `iconField` | `field` | Which field is the document icon? |
| `RecordItemDetailModel` | `maxRows` | `number` | Most rows per load |
| `RecordItemDetailModel` | `namesCrumb` | `boolean` | Name the breadcrumb after the record? |
| `RecordItemDetailModel` | `openOn` | `string` | When does this surface load? |
| `RecordItemDetailModel` | `recordKind` | `string` | Which kind of record is this surface? |
| `RecordItemDetailModel` | `relationsIncluded` | `boolean` | Do the loaded rows pass through relation includes? |
| `RecordItemDetailModel` | `slugField` | `field` | Which field is the address key? |
| `RecordItemDetailModel` | `subtitleEntity` | `entity` | Subtitle's related entity |
| `RecordItemDetailModel` | `subtitleField` | `field` | Which field is the subtitle? |
| `RecordItemDetailModel` | `subtitleRelatedField` | `field` | Related subtitle field |
| `RecordItemDetailModel` | `subtitleRelation` | `field` | Subtitle through a relation |
| `RecordItemDetailModel` | `titleField` | `field` | Which field is the record's title? |
| `RecordItemDetailModel` | `titleFields` | `[field]` | Which fields make up the title, in order? |
| `RecordItemDetail` | `actions` | `[RecordAction]` | What actions can users take on this record? |
| `RecordItemDetail` | `allowEdit` | `boolean` | Allow editing the document? |
| `RecordItemDetail` | `autosaveHint` | `string` | Autosave hint |
| `RecordItemDetail` | `avatarField` | `field` | Which field is the avatar? |
| `RecordItemDetail` | `bodyContent` | `render-ui` | Body content tree |
| `RecordItemDetail` | `closeEvent` | `event` | Which action closes the record? |
| `RecordItemDetail` | `coverField` | `field` | Which field is the cover image? |
| `RecordItemDetail` | `detailLook` | `string` | Detail look |
| `RecordItemDetail` | `documentBodyContent` | `render-ui` | Document look body (reading) |
| `RecordItemDetail` | `documentEditingContent` | `render-ui` | Document look body (editing) |
| `RecordItemDetail` | `doneLabel` | `string` | Done button label |
| `RecordItemDetail` | `editLabel` | `string` | Edit button label |
| `RecordItemDetail` | `fields` | `[RecordFieldSpec]` | Which fields appear in the record panel? |
| `RecordItemDetail` | `latitudeField` | `field` | Which field is the latitude? |
| `RecordItemDetail` | `lineItemColumns` | `[LineItemColumn]` | Which line-item columns? |
| `RecordItemDetail` | `lineItemsField` | `field` | Which relation holds the line items? |
| `RecordItemDetail` | `loadingContent` | `render-ui` | Loading placeholder |
| `RecordItemDetail` | `longitudeField` | `field` | Which field is the longitude? |
| `RecordItemDetail` | `maxInlineActions` | `number` | How many actions before collapsing? |
| `RecordItemDetail` | `mediaField` | `field` | Which field holds the images? |
| `RecordItemDetail` | `modalBodyContent` | `render-ui` | Modal look body |
| `RecordItemDetail` | `pageBodyContent` | `render-ui` | Page look body |
| `RecordItemDetail` | `placeholder` | `string` | Placeholder text |
| `RecordItemDetail` | `recordLook` | `string` | Record look |
| `RecordItemDetail` | `rowEntity` | `entity` |  |
| `RecordItemDetail` | `sections` | `[RecordSection]` | How should the fields be grouped? |
| `RecordItemDetail` | `showActions` | `boolean` | Show the action buttons? |
| `RecordItemDetail` | `stageField` | `field` | Which field is the lifecycle stage? |
| `RecordItemDetail` | `stages` | `[RecordStage]` | What is the lifecycle, in order? |
| `RecordItemDetail` | `tabs` | `[RecordTab]` | Which tabs follow the overview? |
| `RecordItemDetail` | `threadField` | `field` | Which relation holds the thread? |
| `RecordItemDetail` | `totals` | `[RecordFieldSpec]` | Which fields are the totals? |
| `RecordItemDetail` | `viewerRole` | `string` | Viewer's role |
| `RecordLinkChips` | `linkChipsContent` | `render-ui` | Link chips row |
| `RecordLinkChips` | `linkFields` | `[LinkField]` | Which related records get a link chip? |
| `RecordItemDetails` | `detailsContent` | `render-ui` | Details drawer content tree |
| `RecordItemDetails` | `detailsTitle` | `string` | Details drawer heading |
| `RecordItemDetails` | `metaFields` | `[MetaFieldSpec]` | Which metadata properties appear in the details drawer? |
| `RecordItemDetailRasm` | `closeId` | `string` | Close id |
| `RecordItemDetailRasm` | `closeShown` | `boolean` | Offer Close? |
| `RecordItemDetailRasm` | `deleteId` | `string` | Delete id |
| `RecordItemDetailRasm` | `deleteShown` | `boolean` | Offer Delete? |
| `RecordItemDetailRasm` | `editId` | `string` | Edit id |
| `RecordItemDetailRasm` | `editShown` | `boolean` | Offer Edit? |
| `RecordItemDetailRasm` | `fields` | `[RecordFieldSpec]` | Which fields appear? |
| `RecordItemDetailRasm` | `fieldsId` | `string` | Fields id |
| `RecordItemDetailRasm` | `loadFailedKey` | `MessageKey` | Load failed title |
| `RecordItemDetailRasm` | `noKey` | `MessageKey` | No label |
| `RecordItemDetailRasm` | `notFoundBodyKey` | `MessageKey` | Not found body |
| `RecordItemDetailRasm` | `notFoundTitleKey` | `MessageKey` | Not found title |
| `RecordItemDetailRasm` | `notReadableKey` | `MessageKey` | Not readable body |
| `RecordItemDetailRasm` | `owner` | `string` | Owner |
| `RecordItemDetailRasm` | `retryKey` | `MessageKey` | Retry label |
| `RecordItemDetailRasm` | `sections` | `[RecordSection]` | Field sections |
| `RecordItemDetailRasm` | `stateId` | `string` | State id |
| `RecordItemDetailRasm` | `subtitleId` | `string` | Subtitle id |
| `RecordItemDetailRasm` | `titleId` | `string` | Title id |
| `RecordItemDetailRasm` | `yesKey` | `MessageKey` | Yes label |

### `std-record-drawer`

a record opened from a list in a right-hand drawer while the list stays, split into a model and two views. RecordDrawerModel holds everything that decides (the shown trail, expand, back, open as page, the URL, the OPEN_RECORD, OPEN_FULL_PAGE, DRAWER_ACTION and BACK_TO_LIST emits) and announces DRAWER_SCENE; RecordDrawer draws the scene as a web drawer and hands presses back as *_PRESSED; RecordDrawerRasm drives the Rasm kit's overlay, title, back, expand, open-page and close atoms from the same scene (title-row actions are drawn by the web view only). The drawer's title row carries two icons: expand (widens the drawer in place, again to narrow it) and open as page (closes the drawer and emits OPEN_FULL_PAGE {id} for the record's own page router; `openPage` off hides it). When the record was opened from another drawer's list (a count such as Blocked · 2), the first row is Back to that list, which emits BACK_TO_LIST so the list drawer reopens. The record itself (its actions, tabs, fields) is `contentTrait`, told which record through OPEN_RECORD. Everything opens in the drawer, cross-linked records too: PUSH {id, kind, label} adds a record on top of the shown one and Back returns to the previous record (Back to <its label>); VIEW starts a fresh trail. `kinds` maps each kind of record to the children (traits) that show it (empty: `contentTrait` shows every record). The URL carries the shown record as ?open=kind:id (replaced, never stacked). A page that lands with `open` in its INIT payload (the full page's Back to the side panel) opens the drawer on that record.

```clojure
uses RecordDrawer from "std/behaviors/std-record-drawer"
```

Entity: `RecordDrawerView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RecordDrawerModel` | `VIEW`, `PUSH`, `CLOSE`, `CANCEL`, `EXPAND`, `LABEL`, `ACTION`, `OPEN_PAGE`, `BACK` | `OPEN_RECORD`, `OPEN_FULL_PAGE`, `DRAWER_ACTION`, `BACK_TO_LIST`, `DRAWER_SCENE` |
| `RecordDrawer` | `DRAWER_SCENE`, `EXPAND`, `OPEN_PAGE`, `BACK`, `CLOSE`, `CANCEL`, `ACTION` | `EXPAND_PRESSED`, `OPEN_PAGE_PRESSED`, `BACK_PRESSED`, `CLOSE_PRESSED`, `CANCEL_PRESSED`, `ACTION_PRESSED` |
| `RecordDrawerRasm` | `DRAWER_SCENE`, `DRAWER_BACK_TAP`, `DRAWER_EXPAND_TAP`, `DRAWER_OPEN_PAGE_TAP`, `DRAWER_CLOSE_TAP`, `RASM_OVERLAY_DISMISSED` | `RASM_OVERLAY_OPEN`, `RASM_OVERLAY_CLOSE`, `RASM_TEXT_SET`, `RASM_PRESS_SET`, `RASM_PRESS_KEY`, `RASM_VISIBLE`, `EXPAND_PRESSED`, `OPEN_PAGE_PRESSED`, `BACK_PRESSED`, `CLOSE_PRESSED`, `CANCEL_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RecordDrawerModel` | `openPage` | `boolean` | Does the record have its own page? |
| `RecordDrawer` | `actions` | `[DrawerAction]` | Title-row actions for a drawer with no kinds |
| `RecordDrawer` | `actionsContent` | `render-ui` | Title-row actions body |
| `RecordDrawer` | `backLabel` | `string` | Back button label without a name |
| `RecordDrawer` | `backPrefix` | `string` | Back button prefix |
| `RecordDrawer` | `bodyHeader` | `render-ui` | Body header row |
| `RecordDrawer` | `collapseLabel` | `string` | Narrow icon label |
| `RecordDrawer` | `contentTrait` | `trait` | What does the drawer hold? |
| `RecordDrawer` | `expandLabel` | `string` | Expand icon label |
| `RecordDrawer` | `kinds` | `[DrawerKind]` | Which kinds of record does the drawer hold? |
| `RecordDrawer` | `maxInlineActions` | `number` | How many actions before collapsing? |
| `RecordDrawer` | `moreLabel` | `string` | More actions icon label |
| `RecordDrawer` | `openPageLabel` | `string` | Open full page icon label |
| `RecordDrawer` | `title` | `string` | Drawer title |
| `RecordDrawer` | `viewerRole` | `string` | Viewer's role |
| `RecordDrawer` | `width` | `string` | Drawer width |
| `RecordDrawerRasm` | `backButton` | `string` | Back button id |
| `RecordDrawerRasm` | `backLabel` | `MessageKey` | Back button label without a name |
| `RecordDrawerRasm` | `backPrefix` | `string` | Back button prefix |
| `RecordDrawerRasm` | `closeButton` | `string` | Close button id |
| `RecordDrawerRasm` | `collapseKey` | `MessageKey` | Narrow key |
| `RecordDrawerRasm` | `expandButton` | `string` | Expand button id |
| `RecordDrawerRasm` | `expandKey` | `MessageKey` | Expand key |
| `RecordDrawerRasm` | `openPageButton` | `string` | Open page button id |
| `RecordDrawerRasm` | `overlay` | `string` | Overlay id |
| `RecordDrawerRasm` | `title` | `string` | Drawer title |
| `RecordDrawerRasm` | `titleText` | `string` | Title text id |

### `std-recurrence`

recurring-rule definition + upcoming runs (Stripe Subscriptions / Cron Hub style). The viewing state shows a plain-English rule sentence and the next N dated runs as an agenda timeline. Per-run exception modal supports skip / reschedule. Topology = loading / defining_rule / viewing / awaiting_exception_decision / cancelled / error.

```clojure
uses Recurrence from "std/behaviors/std-recurrence"
```

Entity: `RecurrenceView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RecurrenceEditor` | `RecurrenceLoaded`, `RecurrenceLoadFailed`, `RecurrenceSaved`, `RecurrenceSaveFailed`, `EDIT_RULE`, `OPEN_EXCEPTION`, `EXCEPTION_PAINT`, `CANCEL_SCHEDULE`, `SAVE_RULE`, `CANCEL_RULE`, `SKIP_OCCURRENCE`, `RESCHEDULE_DATE_CHOSEN`, `RESCHEDULE_OCCURRENCE`, `CLOSE_EXCEPTION`, `RESTART` | `EDIT_RULE`, `SAVE_RULE`, `CANCEL_RULE`, `OPEN_EXCEPTION`, `CLOSE_EXCEPTION`, `SKIP_OCCURRENCE`, `RESCHEDULE_OCCURRENCE`, `RESCHEDULE_DATE_CHOSEN`, `EXCEPTION_PAINT`, `CANCEL_SCHEDULE`, `RESTART`, `RecurrenceLoaded`, `RecurrenceLoadFailed`, `RecurrenceSaved`, `RecurrenceSaveFailed` |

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

std-related as a Function: a relation-rendering list split into a model and two views. RelatedItemListModel loads the RelatedItem collection (unfiltered by default, or scoped to one parent through relationField and SHOW_RELATED { key }), pages it, and announces every change as RELATED_SCENE { scene }, and answers a pressed row with SELECT_RELATED { id, name }. RelatedItemList draws the scene as the web list with its pager and retry button; RelatedItemListRasm drives a std-rasm-text title, a std-rasm-state block, a std-rasm-list of rows and a std-rasm-pressable pager by id. Both views hand their presses back as ROW_PRESSED, PAGE_PRESSED and RETRY_PRESSED.

```clojure
uses Related from "std/behaviors/std-related"
```

Entity: `RelatedItem` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RelatedItemListModel` | `SHOW_RELATED`, `RelatedItemLoaded`, `RelatedItemLoadFailed`, `ROW_PRESSED`, `REFETCH_PAGE`, `RETRY` | `RelatedItemLoaded`, `RelatedItemLoadFailed`, `SELECT_RELATED`, `RELATED_SCENE` |
| `RelatedItemList` | `RELATED_SCENE`, `RELATED_ROW_OPENED`, `RELATED_OPEN_PRESSED`, `REFETCH_PAGE`, `RETRY` | `ROW_PRESSED`, `PAGE_PRESSED`, `RETRY_PRESSED` |
| `RelatedItemListRasm` | `RELATED_SCENE`, `RELATED_ROW_PICKED`, `RELATED_PAGE_TAPPED`, `RELATED_RETRY` | `RASM_TEXT_SET`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `RASM_PAGER_SET`, `ROW_PRESSED`, `PAGE_PRESSED`, `RETRY_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RelatedItemListModel` | `labelField` | `field` | Which field labels each related row? |
| `RelatedItemListModel` | `pageSize` | `number` | How many related rows to fetch per page? |
| `RelatedItemListModel` | `relationField` | `field` | Relation field |
| `RelatedItemList` | `tableLook` | `string` | Table look |
| `RelatedItemList` | `title` | `string` | Section title |
| `RelatedItemListRasm` | `listId` | `string` | List id |
| `RelatedItemListRasm` | `pagerId` | `string` | Pager id |
| `RelatedItemListRasm` | `retryLabel` | `MessageKey` | Retry label |
| `RelatedItemListRasm` | `stateId` | `string` | State id |
| `RelatedItemListRasm` | `title` | `MessageKey` | Title |
| `RelatedItemListRasm` | `titleId` | `string` | Title id |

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

persisted query + alert subscription, split into a model and a web view. SavedSearchModel owns the SavedSearch rows (one per saved query): it loads them page by page, toggles an alert, renames, changes the frequency, deletes, tracks the live search and saves it, persisting each change, and announces every change as SAVED_SEARCH_SCENE { scene }. SavedSearchManage draws the scene as the saved-search data-grid, the edit form, the loading skeleton or the error alert, and hands every press back to the model as an *_PRESSED event.

```clojure
uses SavedSearch from "std/behaviors/std-saved-search"
```

Entity: `SavedSearch` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SavedSearchModel` | `SavedSearchLoaded`, `SavedSearchLoadFailed`, `REFETCH_PAGE`, `TOGGLE_ALERT`, `DELETE`, `DELETED`, `DELETE_REFUSED`, `TRACK_QUERY`, `TRACK_FILTERS`, `SAVE_CURRENT`, `EDIT`, `SavedSearchUpdated`, `SavedSearchDeleted`, `SavedSearchCreated`, `RENAME`, `CHANGE_FREQUENCY`, `SAVE`, `CANCEL` | `GUARDED_DELETE`, `SavedSearchLoaded`, `SavedSearchLoadFailed`, `SavedSearchCreated`, `SavedSearchUpdated`, `SavedSearchDeleted`, `SAVED_SEARCH_SCENE`, `SAVED_SEARCH_LOADING` |
| `SavedSearchManage` | `SAVED_SEARCH_LOADING`, `SAVED_SEARCH_SCENE`, `TOGGLE_ALERT`, `DELETE`, `EDIT`, `RENAME`, `CHANGE_FREQUENCY`, `SAVE`, `CANCEL`, `REFETCH_PAGE` | `TOGGLE_ALERT`, `DELETE`, `EDIT`, `RENAME`, `CHANGE_FREQUENCY`, `SAVE`, `CANCEL`, `TOGGLE_ALERT_PRESSED`, `DELETE_PRESSED`, `EDIT_PRESSED`, `RENAME_PRESSED`, `CHANGE_FREQUENCY_PRESSED`, `SAVE_PRESSED`, `CANCEL_PRESSED`, `REFETCH_PAGE_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SavedSearchModel` | `defaultSearchName` | `string` | Default saved-search name |
| `SavedSearchModel` | `guardedDelete` | `boolean` | Is a delete checked against dependent rows? |
| `SavedSearchModel` | `pageSize` | `number` | How many saved searches to fetch per page? |
| `SavedSearchManage` | `itemActions` | `[ItemAction]` | Row actions |
| `SavedSearchManage` | `itemClickEvent` | `event` | Row click |
| `SavedSearchManage` | `tableLook` | `string` | Table look |
| `SavedSearchManage` | `title` | `string` | Section title |
| `SavedSearchManage` | `viewerRole` | `string` | Viewer's role |

### `std-scatter`

embeddable scatter / bubble chart atom. ITEMS_LOADED maps @payload.data into {x,y,label,size,color} points using configured fields (no aggregation step — distinct from std-graphs). Drop into a dashboard alongside std-stats / std-graphs for two-numeric correlation views.

```clojure
uses Scatter from "std/behaviors/std-scatter"
```

Entity: `ScatterItem` (runtime)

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

### `std-selection-bar`

a generic multi-select set plus a contextual bulk-action bar, composed by any list or map, split into a model and two views. SelectionBarModel holds the selection: SELECT_TOGGLE and SELECT_SET change the selected ids, SELECT_CLEAR empties them, SELECT_MODE turns select mode on or off (off clears). Its actions are the configured ones plus any a composer feeds with SELECT_ACTIONS; an action whose minCount or maxCount the count falls outside, or whose whenFacts do not hold, is not offered and is refused if pressed. The offered actions are ranked (rank, plus 10 per boostFacts fact that holds, plus how often the person used it); pinned ones always stay in the bar, the next ones fill it up to maxInline, the rest go under More; the first offered action whose suggestFacts hold is suggested with its suggestKey text. The model announces every change as SELECTION_BAR_SCENE { scene } with the count, the shown actions, the More actions and the suggestion. SelectionBar draws the scene as the web bar; SelectionBarRasm hands it to std-rasm-list rows (the shown actions, the More actions while More is open, the suggestion) and std-rasm-pressable buttons (More, Clear). A pressed action emits SELECTION_ACTION { action, ids, labels, key } where action is the configured action's event string; every change emits SELECTION_CHANGED { ids, count }. An action with run: companion is an intent for the app's companion instead: pressing it hands every selected item (the bar's kind, its id, label and ref) to the companion as ASSISTANT_CONTEXT, asks the action's prompt at once as ASSISTANT_ASK when it has one (with no prompt the person types the question), and clears the selection; the companion then acts with the same declared inputs a button would fire.

```clojure
uses SelectionBar from "std/behaviors/std-selection-bar"
```

Entity: `SelectionBarView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SelectionBarModel` | `SELECTION_BAR_REFRESH`, `SELECT_MODE`, `SELECT_TOGGLE`, `SELECT_SET`, `SELECT_CLEAR`, `SELECTION_ACTION_PRESSED`, `SELECT_FACTS`, `SELECT_ACTIONS`, `SELECT_USAGE`, `SELECTION_SUGGESTION_DISMISS` | `SELECTION_BAR_REFRESH`, `SELECTION_BAR_SCENE`, `SELECTION_ACTION`, `ASSISTANT_CONTEXT`, `ASSISTANT_OPEN`, `ASSISTANT_ASK`, `SELECTION_CHANGED` |
| `SelectionBar` | `SELECTION_BAR_SCENE`, `SELECTION_BAR_ACTION`, `SELECTION_BAR_DISMISS`, `SELECTION_BAR_CLEAR` | `ACTION_PICKED`, `CLEAR_PICKED`, `DISMISS_PICKED` |
| `SelectionBarRasm` | `SELECTION_BAR_SCENE`, `SELECTION_BAR_MORE_PRESSED`, `SELECTION_BAR_ROWS`, `SELECTION_BAR_LIST_ACTION`, `SELECTION_BAR_MORE_ACTION`, `SELECTION_BAR_TIP_ACTION`, `SELECTION_BAR_TIP_DISMISS`, `SELECTION_BAR_CLEAR_PRESSED` | `SELECTION_BAR_ROWS`, `RASM_LIST_ROWS`, `RASM_PRESS_SET`, `ACTION_PICKED`, `CLEAR_PICKED`, `DISMISS_PICKED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SelectionBarModel` | `actions` | `[SelectionAction]` | Bulk actions |
| `SelectionBarModel` | `key` | `string` | Bar key |
| `SelectionBarModel` | `kind` | `string` | What it selects |
| `SelectionBarModel` | `maxInline` | `number` | Actions in the bar |
| `SelectionBar` | `clearLabel` | `string` | Clear button label |
| `SelectionBar` | `countLabel` | `string` | Count label |
| `SelectionBar` | `dismissLabel` | `string` | Suggestion dismiss label |
| `SelectionBar` | `doItLabel` | `string` | Suggestion accept label |
| `SelectionBar` | `moreLabel` | `string` | More menu label |
| `SelectionBar` | `slot` | `slot` | Where the bar shows |
| `SelectionBarRasm` | `countKey` | `MessageKey` | Count label key |
| `SelectionBarRasm` | `dismissKey` | `MessageKey` | Suggestion dismiss key |
| `SelectionBarRasm` | `listId` | `string` | Bar list id |
| `SelectionBarRasm` | `moreButtonId` | `string` | More button id |
| `SelectionBarRasm` | `moreListId` | `string` | More list id |
| `SelectionBarRasm` | `tipListId` | `string` | Suggestion list id |

### `std-signature-capture`

a drawn-signature pad. The signer draws, clears, or submits; on submit the signature persists and the atom emits SignatureSubmitted. One job: capture a signature and report when done.

```clojure
uses SignatureCapture from "std/behaviors/std-signature-capture"
```

Entity: `Signature` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SignatureCaptureModel` | `CHANGE`, `CLEAR`, `SUBMIT`, `SignatureSubmitted`, `SignatureSubmitFailed` | `SignatureSubmitted`, `SignatureSubmitFailed`, `SIGNATURE_SCENE` |
| `SignatureCapture` | `SIGNATURE_SCENE`, `PAD_CHANGED`, `CLEAR_CLICK`, `SUBMIT_CLICK` | `CHANGE_PRESSED`, `CLEAR_PRESSED`, `SUBMIT_PRESSED` |
| `SignatureCaptureRasm` | `SIGNATURE_SCENE`, `CLEAR_ACTION` | `RASM_STATE_SET`, `RASM_SKETCH_CLEAR`, `CLEAR_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SignatureCapture` | `instructions` | `string` | Instructions |
| `SignatureCapture` | `title` | `string` | Pad title |
| `SignatureCaptureRasm` | `padId` | `string` |  |
| `SignatureCaptureRasm` | `stateId` | `string` |  |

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

generic presentation atom. An ordered list of slide nodes (`config.slides`, any render tree or @trait) shown one at a time, with a previous/next arrow on either side, a dot strip and a k / n counter underneath, and NEXT / PREV events that step one slide through `config.slideCount` slides, for whatever the call site maps to them (a key map, a wheel or swipe gesture, a remote). A deck whose body is a canvas scene can also be driven by clicks on its drawables: the canvas sends PICK and `config.pickTargets` names the slide each drawable goes to. The cursor clamps at either end unless `loop` is on. Each visit mounts the slide fresh, so its own entry animations replay. Carries no content or visual style: a realization supplies the slides and restyles via `bodyContent`. The default body picks the slide inside a mapped-children lambda, which expands static slides only; a deck whose slides hold stateful traits (forms, live lists) overrides `bodyContent` with one `presence` per slide gated on `@entity.slideIndex` and `animate: false` (an animated presence keeps the old slide in the layout while it exits, so the new one shows below it for a moment). Every move emits SLIDE_CHANGED for speaker notes, timers or analytics.

```clojure
uses SlideDeck from "std/behaviors/std-slide-deck"
```

Entity: `SlideDeck` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SlideDeckPresenter` | `GO_TO`, `NEXT`, `PREV`, `PICK`, `HOLD` | `SLIDE_CHANGED` |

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

embeddable analytics-card atom, split into a model and two views: StatsItemModel aggregates and announces STATS_SCENE { cards }, StatsItemStats draws it as the web card grid and StatsItemRasm paints it as a Rasm card grid. ITEMS_LOADED aggregates @payload.data per @config.metrics (count|sum|avg|min|max|variance|distinct — distinct counts the distinct non-empty values of the metric's distinctField — with optional where, baselineWhere (typed MetricWhere AND lists: = != < <= > >= against value/bound or another column via otherField, `in` over values, relative windows within / older-than / older-than-ms over days), format, icon, max, target, trend, trendPolarity, sparkline) and renders one stat-display per entry. Variance metrics compute actual - baseline using the `where` and `baselineWhere` row conditions and report the signed delta as trend. When ITEMS_LOADED carries baseline (the comparison period's rows), every other metric runs the same where and aggregation over them and reports value - baseline as trend, or the percent change when its trendFormat is percent (no trend over a zero baseline). clickEvent emits UI:{clickEvent} { metricLabel } when a card is clicked. Drop into a dashboard alongside std-browse / std-search / std-filter. `config.statsLook` switches the whole body between the default per-metric card grid ('cards'), a Stripe-dashboard KPI tile row ('kpi-tiles'), a single hero metric card ('hero-metric'), and a chart-first sparkline tile grid ('sparkline-row').

```clojure
uses Stats from "std/behaviors/std-stats"
```

Entity: `StatsItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StatsItemModel` | `ITEMS_LOADED` | `STATS_SCENE` |
| `StatsItemStats` | `STATS_SCENE` | none |
| `StatsItemRasm` | `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_MEASURED`, `STATS_SCENE`, `STATS_RASM_PAINT` | `STATS_RASM_PAINT`, `RASM_PAINT`, `RASM_EXTENT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StatsItemModel` | `metrics` | `[MetricSpec]` | Metrics |
| `StatsItemModel` | `rowEntity` | `entity` | Row entity |
| `StatsItemStats` | `bodyContent` | `render-ui` | Body content tree |
| `StatsItemStats` | `heroMetricBodyContent` | `render-ui` | Hero metric body content tree |
| `StatsItemStats` | `kpiTilesBodyContent` | `render-ui` | KPI tiles body content tree |
| `StatsItemStats` | `metricLabels` | `[string]` | Metric labels |
| `StatsItemStats` | `minCardWidth` | `number` | Narrowest stat card (px) |
| `StatsItemStats` | `sparklineRowBodyContent` | `render-ui` | Sparkline row body content tree |
| `StatsItemStats` | `statLook` | `string` | Stat display look |
| `StatsItemStats` | `statsLook` | `string` | Stats look |
| `StatsItemStats` | `theme` | `string` | Theme |
| `StatsItemStats` | `title` | `string` | Section title |
| `StatsItemStats` | `viewPattern` | `pattern` | Render pattern |
| `StatsItemRasm` | `cardH` | `number` | Card height |
| `StatsItemRasm` | `gap` | `number` | Gap |
| `StatsItemRasm` | `id` | `string` | Id |
| `StatsItemRasm` | `lineH` | `number` | Line height |
| `StatsItemRasm` | `lookSet` | `string` | Look set |
| `StatsItemRasm` | `metricLabels` | `[string]` | Metric labels |
| `StatsItemRasm` | `minCardW` | `number` | Narrowest card (px) |
| `StatsItemRasm` | `pad` | `number` | Card padding |
| `StatsItemRasm` | `title` | `string` | Section title |
| `StatsItemRasm` | `valueH` | `number` | Value row height |
| `StatsItemRasm` | `z` | `number` | Z |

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

generic N-step sequential decision chain (Stripe Connect / TurboTax / Vercel deploy style), split into a model and two views. `config.steps` is an array of step definitions `{ key, label, description, icon, allowedRoles?: [string] }`. StepFlowModel holds the chain (loading / running / approved / rejected / escalated / error), the role gate (when a step declares `allowedRoles`, only users whose `@user.role` is in that list can advance through it), the ADVANCE / BACK / REJECT / ESCALATE / RESTART events and the persisted step index, and announces every change as STEP_FLOW_SCENE { scene } with a `phase`. StepFlowReview draws the scene on the web: the current step in a prominent body card under a `wizard-progress` stepper bar, one primary button that ADVANCEs (and finalizes on the last step), and the REJECT / ESCALATE / RESTART outcomes. StepFlowRasm drives the Rasm kit from it (step title and description text, the primary, back, reject, escalate and restart pressables, a state block for loading, error and the three outcomes); the Rasm stepper bar is not driven because std-rasm-stepper takes its steps only from config and has no data event to move the current step. Both views hand their presses back as ADVANCE_PRESSED, BACK_PRESSED, REJECT_PRESSED, ESCALATE_PRESSED and RESTART_PRESSED.

```clojure
uses StepFlow from "std/behaviors/std-step-flow"
```

Entity: `StepFlowView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StepFlowModel` | `StepItemsLoaded`, `StepItemsLoadFailed`, `StepItemsSaved`, `StepItemsSaveFailed`, `ADVANCE`, `BACK`, `REJECT`, `ESCALATE`, `RESTART` | `StepItemsLoaded`, `StepItemsLoadFailed`, `STEP_FLOW_SCENE` |
| `StepFlowReview` | `ADVANCE`, `BACK`, `REJECT`, `ESCALATE`, `RESTART`, `STEP_FLOW_SCENE` | `ADVANCE_PRESSED`, `BACK_PRESSED`, `REJECT_PRESSED`, `ESCALATE_PRESSED`, `RESTART_PRESSED` |
| `StepFlowRasm` | `STEP_FLOW_SCENE`, `STEP_ADVANCE_TAP`, `STEP_BACK_TAP`, `STEP_REJECT_TAP`, `STEP_ESCALATE_TAP`, `STEP_RESTART_TAP` | `RASM_STATE_SET`, `RASM_STEPPER_SET`, `RASM_TEXT_SET`, `RASM_PRESS_SET`, `ADVANCE_PRESSED`, `BACK_PRESSED`, `REJECT_PRESSED`, `ESCALATE_PRESSED`, `RESTART_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StepFlowModel` | `checkRoles` | `boolean` | Check step roles |
| `StepFlowModel` | `maxRows` | `number` | Most rows per load |
| `StepFlowModel` | `steps` | `[StepSpec]` | Steps |
| `StepFlowReview` | `backLabel` | `string` | Back label |
| `StepFlowReview` | `bodyContent` | `render-ui` | Body content tree |
| `StepFlowReview` | `cardLook` | `string` | Card look |
| `StepFlowReview` | `completedText` | `string` | Completed text |
| `StepFlowReview` | `continueLabel` | `string` | Continue label |
| `StepFlowReview` | `escalateLabel` | `string` | Escalate label |
| `StepFlowReview` | `escalatedText` | `string` | Escalated text |
| `StepFlowReview` | `finishLabel` | `string` | Finish label |
| `StepFlowReview` | `rejectLabel` | `string` | Reject label |
| `StepFlowReview` | `restartLabel` | `string` | Restart label |
| `StepFlowReview` | `stepDescriptions` | `[string]` | Step descriptions |
| `StepFlowReview` | `stepLabels` | `[string]` | Step labels |
| `StepFlowReview` | `title` | `string` | Flow title |
| `StepFlowRasm` | `backId` | `string` | Back id |
| `StepFlowRasm` | `backLabel` | `MessageKey` | Back label |
| `StepFlowRasm` | `completedText` | `string` | Completed text |
| `StepFlowRasm` | `continueLabel` | `string` | Continue label |
| `StepFlowRasm` | `descriptionId` | `string` | Description id |
| `StepFlowRasm` | `escalateId` | `string` | Escalate id |
| `StepFlowRasm` | `escalateLabel` | `MessageKey` | Escalate label |
| `StepFlowRasm` | `escalatedText` | `string` | Escalated text |
| `StepFlowRasm` | `finishLabel` | `string` | Finish label |
| `StepFlowRasm` | `primaryId` | `string` | Primary id |
| `StepFlowRasm` | `rejectId` | `string` | Reject id |
| `StepFlowRasm` | `rejectLabel` | `MessageKey` | Reject label |
| `StepFlowRasm` | `restartId` | `string` | Restart id |
| `StepFlowRasm` | `restartLabel` | `MessageKey` | Restart label |
| `StepFlowRasm` | `stateId` | `string` | State block id |
| `StepFlowRasm` | `stepDescriptions` | `[string]` | Step descriptions |
| `StepFlowRasm` | `stepLabels` | `[string]` | Step labels |
| `StepFlowRasm` | `stepperId` | `string` | Stepper id |
| `StepFlowRasm` | `titleId` | `string` | Title id |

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

embeddable tab-navigation atom split into a model and two views. TabsItemModel holds the selected tab: INIT selects defaultTab, a TAB_CHANGED switches it, or with linkTabs on navigates to the tab's tabLinks page (navigation reads only tabLinks), and announces the selection as TABS_SCENE { scene }. TabsItemTabs draws the scene as the web tabs strip from @config.tabs ([{id, label, icon?, badge?, content?}]) and the matching @trait.X content. TabsItemRasm paints the scene on the Rasm canvas as a strip of tab buttons inside the rect RASM_PLACE gives its id (literal labels, a badge at each tab's end, the selected tab in its selected look, rtl mirroring a horizontal strip); a press or activate on a tab raises TAB_CHANGED. Events remap at the call site for routing, persistence, analytics.

```clojure
uses Tabs from "std/behaviors/std-tabs"
```

Entity: `TabsItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TabsItemModel` | `TAB_CHANGED` | `TABS_SCENE` |
| `TabsItemTabs` | `TABS_SCENE` | `TAB_CHANGED` |
| `TabsItemRasm` | `TABS_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `TABS_RASM_PAINT` | `TABS_RASM_PAINT`, `RASM_PAINT`, `TAB_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TabsItemModel` | `defaultTab` | `string` | Default tab |
| `TabsItemModel` | `linkTabs` | `boolean` | Do the tabs go to pages? |
| `TabsItemModel` | `tabLinks` | `[TabLink]` | Tab pages |
| `TabsItemTabs` | `bodyContent` | `render-ui` | Body content tree |
| `TabsItemTabs` | `orientation` | `string` | Orientation |
| `TabsItemTabs` | `tabs` | `[TabSpec]` | Tabs |
| `TabsItemTabs` | `variant` | `string` | Tab style |
| `TabsItemRasm` | `id` | `string` | Id |
| `TabsItemRasm` | `lookSet` | `string` | Look set |
| `TabsItemRasm` | `order` | `number` | Focus order |
| `TabsItemRasm` | `orientation` | `string` | Orientation |
| `TabsItemRasm` | `pad` | `number` | Padding |
| `TabsItemRasm` | `tabH` | `number` | Tab height |
| `TabsItemRasm` | `tabs` | `[TabSpec]` | Tabs |
| `TabsItemRasm` | `z` | `number` | Z |

### `std-tag-strip`

std-tag-strip as a Function: inline tag editing ON the document surface, split into a model and two views. TagStripModel holds the tag logic: the shared `tags` collection is read, a typed name that matches an existing tag attaches it, an unknown name is created in the shared taxonomy first, a removed chip resolves the remaining names, and TAGS_CHANGED { id, tagIds } is emitted for the host organism to route into its persistor's update; every change is announced as TAG_STRIP_SCENE { scene } (the attached tags, the tags still available, a busy or error phase, the read-only flag). TagStrip draws the scene as the web tag input with its one-click chips for every unattached tag; TagStripRasm hands the scene to the Rasm kit (an attached-tag list whose trailing mark removes, a text field whose Enter adds, a suggestion list whose row adds, a state block for busy and error) by the ids it is configured with. Both views hand their presses back as ADD_TAG_PRESSED and REMOVE_TAG_PRESSED. Binds any record carrying a tagIds relation array; the tag store is the shared `tags` collection (std-tag-taxonomy's).

```clojure
uses TagStrip from "std/behaviors/std-tag-strip"
```

Entity: `StripTag` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TagStripModel` | `TagStripOptions`, `TagStripLoadFailed`, `SHOW_TAG_STRIP`, `ADD_TAG`, `REMOVE_TAG`, `TagStripTagCreated`, `TagStripAddOptions`, `TagStripRemoveOptions` | `TAGS_CHANGED`, `TAG_STRIP_SCENE`, `TagStripOptions`, `TagStripAddOptions`, `TagStripRemoveOptions`, `TagStripTagCreated`, `TagStripLoadFailed` |
| `TagStrip` | `TAG_STRIP_SCENE`, `ADD_TAG`, `REMOVE_TAG` | `ADD_TAG_PRESSED`, `REMOVE_TAG_PRESSED` |
| `TagStripRasm` | `TAG_STRIP_SCENE`, `TAG_CHIP_TRAIL`, `TAG_SUGGEST_PRESSED`, `TAG_ADD_SUBMITTED` | `ADD_TAG_PRESSED`, `REMOVE_TAG_PRESSED`, `RASM_STATE_SET`, `RASM_VISIBLE`, `RASM_LIST_ROWS`, `RASM_TEXTFIELD_SET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TagStripModel` | `maxRows` | `number` | Tag store cap |
| `TagStripModel` | `readOnly` | `boolean` | Read-only? |
| `TagStrip` | `helperText` | `string` | Helper text |
| `TagStrip` | `placeholder` | `string` | Input placeholder |
| `TagStrip` | `title` | `string` | Strip caption |
| `TagStripRasm` | `addFieldId` | `string` | Add field id |
| `TagStripRasm` | `chipListId` | `string` | Attached list id |
| `TagStripRasm` | `id` | `string` | Strip id |
| `TagStripRasm` | `removeMark` | `string` | Remove mark |
| `TagStripRasm` | `stateId` | `string` | State block id |
| `TagStripRasm` | `suggestListId` | `string` | Suggestion list id |

### `std-tag-taxonomy`

std-tag-taxonomy as a Function: a hierarchical category tag tree (parent/child) split into a model and two views. TagBrowseModel fetches root-level Tag rows (parentId = "") on INIT; SELECT_TAG drills into the chosen tag's children by fetching rows whose parentId matches it, binding @entity.id to that parent so the level is remembered; SHOW_ROOT resets back to the root level; NEW_TAG, COMMIT_TAG, CANCEL_TAG and CLOSE run the create flow at the open level; TagSelected is emitted on selection for consumers to filter content by tag. The model announces every change as TAG_BROWSE_SCENE { scene }. TagBrowse draws the scene as the web data-grid with a back affordance, a create modal and alerts; TagBrowseRasm turns the same scene into the Rasm kit atoms' input events (the level list, the back and new pressables, the create dialog, its name field and buttons, the state block), addressed by configured ids, and hands their presses back. Both views hand presses back to the model as *_PRESSED events. Flat taxonomies (all parentId "") render exactly one level.

```clojure
uses TagTaxonomy from "std/behaviors/std-tag-taxonomy"
```

Entity: `Tag` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TagBrowseModel` | `LEVEL_RELOAD`, `TagLoaded`, `TagLoadFailed`, `REFETCH_PAGE`, `TAG_ROW_OPENED`, `SELECT_TAG`, `SHOW_ROOT`, `NEW_TAG`, `COMMIT_TAG`, `CANCEL_TAG`, `CLOSE`, `TagCreated`, `TagCreateFailed`, `TagSelected` | `SELECT_TAG`, `TagLoaded`, `TagLoadFailed`, `TagSelected`, `LEVEL_RELOAD`, `TagCreated`, `TagCreateFailed`, `TAG_BROWSE_SCENE` |
| `TagBrowse` | `TAG_BROWSE_SCENE`, `TAG_ROW_CLICK`, `TAG_OPEN_CLICK`, `SHOW_ROOT_CLICK`, `NEW_TAG_CLICK`, `COMMIT_CLICK`, `CANCEL_CLICK`, `CLOSE`, `PAGE_CLICK` | `TAG_ROW_PRESSED`, `TAG_OPEN_PRESSED`, `SHOW_ROOT_PRESSED`, `NEW_TAG_PRESSED`, `COMMIT_PRESSED`, `CANCEL_PRESSED`, `CLOSE_PRESSED`, `PAGE_PRESSED` |
| `TagBrowseRasm` | `TAG_BROWSE_SCENE`, `TAG_LEVEL_ROW_PRESSED`, `TAG_BACK_PRESSED`, `TAG_NEW_PRESSED`, `TAG_NAME_CHANGED`, `TAG_COMMIT_PRESSED`, `TAG_CANCEL_PRESSED`, `RASM_OVERLAY_DISMISSED` | `RASM_LIST_ROWS`, `RASM_STATE_SET`, `RASM_PRESS_SET`, `RASM_VISIBLE`, `RASM_OVERLAY_OPEN`, `RASM_OVERLAY_CLOSE`, `RASM_TEXTFIELD_SET`, `TAG_OPEN_PRESSED`, `SHOW_ROOT_PRESSED`, `NEW_TAG_PRESSED`, `COMMIT_PRESSED`, `CANCEL_PRESSED`, `CLOSE_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TagBrowseModel` | `allowEdit` | `boolean` | Allow editing |
| `TagBrowseModel` | `pageSize` | `number` | How many tags per page? |
| `TagBrowse` | `createLabel` | `string` | Create-button label |
| `TagBrowse` | `rootLabel` | `string` | Back-to-root label |
| `TagBrowse` | `tableLook` | `string` | Table look |
| `TagBrowse` | `title` | `string` | Section title |
| `TagBrowseRasm` | `backId` | `string` | Back pressable id |
| `TagBrowseRasm` | `dialogId` | `string` | Create dialog id |
| `TagBrowseRasm` | `levelListId` | `string` | Level list id |
| `TagBrowseRasm` | `nameFieldId` | `string` | Name field id |
| `TagBrowseRasm` | `newId` | `string` | New pressable id |
| `TagBrowseRasm` | `stateId` | `string` | State block id |
| `TagBrowseRasm` | `visibleOwner` | `string` | Visibility owner |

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

the viewer's theme switcher: a select listing the themes the app offers, the one in effect selected. Picking one runs theme/set where the pick happens, in the viewer's browser, so @currentTheme of every orbital, an orbital's own theme included, becomes that key and the whole app repaints at once; the empty entry (the default label) runs theme/clear and the declared themes apply again. A key the program does not declare (the app's theme, an orbital's theme or the app's themes list) is refused with undeclared-theme and the reason is shown under the select. The kernel holds the pick for the viewer's session. The picker runs in the browser. With keep on, it is also kept in the bound ThemePick entity, one row per viewer (id the viewer's @user.id), and bound again when the picker mounts, through ThemeKeeper, the server trait composed beside it; an importing orbital that wants it kept beyond the session turns keep on, composes ThemeKeeper and retags the entity, for example [persistent: theme_picks]. Compose ThemePicker once per page, in the slot where the select belongs.

```clojure
uses ThemePicker from "std/behaviors/std-theme-picker"
```

Entity: `ThemePick` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ThemePicker` | `PICKS_READ`, `PICKS_UNREAD`, `THEME_PICKED`, `THEME_MODE_TOGGLED`, `THEME_BOUND`, `THEME_CLEARED`, `THEME_REFUSED`, `THEME_SHOWN`, `MODE_WANTED`, `MODE_ANNOUNCE`, `PICK_KEPT`, `THEME_MENU_OPENED`, `PICK_UNKEPT` | `THEME_CHOSEN`, `PICKS_WANTED`, `PICK_KEEP`, `THEME_MODE_SHOWN`, `MODE_ANNOUNCE` |
| `ThemeKeeper` | `PICKS_WANTED`, `READ_DONE`, `READ_FAILED`, `PICK_KEEP`, `KEEP_DONE`, `KEEP_FAILED` | `KEPT_PICKS_READ`, `KEPT_PICKS_UNREAD`, `PICK_KEPT`, `PICK_UNKEPT` |
| `ThemeRestore` | `RESTORE_WANTED`, `RESTORE_READ`, `RESTORE_UNREAD`, `RESTORE_BOUND`, `RESTORE_REFUSED` | `THEME_CHOSEN`, `THEME_RESTORE_FAILED` |
| `ThemeLocal` | `LOCAL_READ`, `LOCAL_UNREAD`, `LOCAL_BOUND`, `LOCAL_REFUSED`, `THEME_CHOSEN`, `LOCAL_KEPT`, `LOCAL_UNKEPT` | `THEME_RESTORE_FAILED`, `THEME_APPLIED`, `THEME_LOCAL_MISSING` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ThemePicker` | `allStylesLabel` | `string` | All-styles chip |
| `ThemePicker` | `compact` | `boolean` | Compact |
| `ThemePicker` | `darkLabel` | `string` | Dark button label |
| `ThemePicker` | `defaultLabel` | `string` | Default entry |
| `ThemePicker` | `families` | `[ThemeFamilyOption]` | Theme families |
| `ThemePicker` | `keep` | `boolean` | Keep the pick |
| `ThemePicker` | `label` | `string` | Label |
| `ThemePicker` | `lightLabel` | `string` | Light button label |
| `ThemePicker` | `opener` | `boolean` | Open from an icon |
| `ThemePicker` | `pickerContent` | `render-ui` | Picker body |
| `ThemePicker` | `slot` | `slot` | Slot |
| `ThemePicker` | `styles` | `[ThemeStyleOption]` | Style filters |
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
| `ThemeResolve` | `THEME_KEYS`, `THEME_RESOLVE`, `THEME_MERGE`, `THEME_CSS_VARS`, `THEME_CSS_TEXT`, `THEME_CSS_SHEET`, `THEME_FONT_REFS`, `THEME_CARRY` | `THEME_KEYS_RESULT`, `THEME_RESOLVED`, `THEME_MERGED`, `THEME_CSS_VARS_RESULT`, `THEME_CSS_TEXT_RESULT`, `THEME_CSS_SHEET_RESULT`, `THEME_FONT_REFS_RESULT`, `THEME_CARRIED` |

### `std-thread`

forum-style nested replies with collapse, split into a model and two views. Owns ThreadPost (persistent). ThreadPostModel holds the fetch, persist and notify state machine and announces every change as THREAD_SCENE { phase, data, totalCount, totalPages, page, draft, parentId, error, focusedRow }; ThreadPostBrowse draws the scene as the web list, composer, skeleton and alert, and ThreadPostRasm paints it on the Rasm canvas (the post cards with their author, content, votes and a Reply button, each reply indented, a previous and next pager, the composer heading with the draft and Submit and Cancel). Both views hand their presses back as SELECT_PRESSED, REPLY_PRESSED, EDIT_REPLY_PRESSED, SUBMIT_REPLY_PRESSED, CANCEL_REPLY_PRESSED and PAGE_PRESSED. INIT fetches, scoped by @config.threadRootId when set (blank = every root, the default). The list holds top-level posts, each with its replies nested (one level). REPLY persists a child post under @payload.parentId in the same thread root, stamped with the real @user identity, and adds it to the parent's replies and replyCount. A consumer that mounts this as page comments forwards its own document-opened signal to SET_THREAD_ROOT { rootId } on the model, which stamps @entity.replyRootId (scratch — the persisted threadRootId column is written only by the reply persist create) and refetches filtered by the payload; a plain INIT re-entry now also falls back through @entity.replyRootId before @config.threadRootId, so it stays scoped to the last SET_THREAD_ROOT instead of re-widening — only the after-create/after-select refetches still scope directly off their own event payload. Layer 3 variants override the web view's `bodyContent` to deliver chat-bubble, email-threaded, or linear-comments UX while inheriting the same traits, state machine, emits, and listens. A non-empty sectionTitle switches the default bodyContent into titled-comments mode: header + post list + a standalone composer button (without it an empty thread has no REPLY emitter at all — the affordance only existed per-row).

```clojure
uses Thread from "std/behaviors/std-thread"
```

Entity: `ThreadPost` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ThreadPostModel` | `ThreadPostLoadedFetched`, `RowsIncluded`, `ThreadPostLoaded`, `ThreadPostLoadFailed`, `SET_THREAD_ROOT`, `REFETCH_PAGE`, `REPLY`, `ThreadPostCreated`, `ReplyParentLoaded`, `ReplyParentLoadFailed`, `ReplyParentUpdated`, `SELECT`, `EDIT_REPLY`, `SUBMIT_REPLY`, `CANCEL_REPLY`, `ThreadPostCreateFailed` | `IncludeRows`, `ThreadPostLoadedFetched`, `THREAD_SCENE`, `ThreadPostLoaded`, `ThreadPostLoadFailed`, `ThreadPostCreated`, `ReplyParentLoaded`, `ReplyParentUpdated`, `ReplyParentLoadFailed`, `ThreadPostCreateFailed` |
| `ThreadPostBrowse` | `THREAD_SCENE`, `SELECT`, `REPLY`, `EDIT_REPLY`, `SUBMIT_REPLY`, `CANCEL_REPLY`, `PAGE_CLICK` | `SELECT_PRESSED`, `REPLY_PRESSED`, `EDIT_REPLY_PRESSED`, `SUBMIT_REPLY_PRESSED`, `CANCEL_REPLY_PRESSED`, `PAGE_PRESSED` |
| `ThreadReplyButton` | none | `REPLY` |
| `ThreadReplyGate` | none | none |
| `ThreadPostRasm` | `THREAD_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_MEASURED`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `RASM_TEXT_CHANGED`, `RASM_FORM_SUBMITTED`, `THREAD_ACT`, `THREAD_PAINT` | `RASM_FORM_SET`, `RASM_FORM_SUBMIT`, `EDIT_REPLY_PRESSED`, `THREAD_PAINT`, `THREAD_ACT`, `RASM_PAINT`, `RASM_EXTENT`, `SELECT_PRESSED`, `REPLY_PRESSED`, `SUBMIT_REPLY_PRESSED`, `CANCEL_REPLY_PRESSED`, `PAGE_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ThreadPostModel` | `authorAvatarUrl` | `string` | Author picture |
| `ThreadPostModel` | `pageSize` | `number` | How many thread post rows to fetch per page? |
| `ThreadPostModel` | `relationsIncluded` | `boolean` | Do the loaded posts pass through relation includes? |
| `ThreadPostModel` | `rootIsTask` | `boolean` | Thread root is a task |
| `ThreadPostModel` | `threadRootId` | `string` | Root post id |
| `ThreadPostBrowse` | `bodyContent` | `render-ui` | Body content tree |
| `ThreadPostBrowse` | `composerLabel` | `string` | composerLabel |
| `ThreadPostBrowse` | `inlineComposer` | `boolean` | inlineComposer |
| `ThreadPostBrowse` | `itemActions` | `[ItemAction]` | Row actions |
| `ThreadPostBrowse` | `replyRoles` | `[string]` | Roles that can reply |
| `ThreadPostBrowse` | `sectionTitle` | `string` | sectionTitle |
| `ThreadPostBrowse` | `tableLook` | `string` | Table look |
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
| `ThreadReplyButton` | `role` | `string` | Role |
| `ThreadReplyButton` | `size` | `string` | Size |
| `ThreadReplyButton` | `skeleton` | `string` | Skeleton |
| `ThreadReplyButton` | `tabIndex` | `number` | Tab Index |
| `ThreadReplyButton` | `variant` | `string` | Variant |
| `ThreadReplyGate` | `content` | `trait` | Gated content |
| `ThreadReplyGate` | `roles` | `[string]` | Visible to roles |
| `ThreadReplyGate` | `viewerRole` | `string` | Viewer's role |
| `ThreadPostRasm` | `btnH` | `number` | Button height |
| `ThreadPostRasm` | `btnW` | `number` | Button width |
| `ThreadPostRasm` | `cancelKey` | `MessageKey` | Cancel key |
| `ThreadPostRasm` | `capH` | `number` | Caption height |
| `ThreadPostRasm` | `fieldH` | `number` | Reply field height |
| `ThreadPostRasm` | `gap` | `number` | Gap |
| `ThreadPostRasm` | `id` | `string` | Id |
| `ThreadPostRasm` | `indent` | `number` | Reply indent |
| `ThreadPostRasm` | `lineH` | `number` | Line height |
| `ThreadPostRasm` | `loadingKey` | `MessageKey` | Loading key |
| `ThreadPostRasm` | `lookSet` | `string` | Look set |
| `ThreadPostRasm` | `nextKey` | `MessageKey` | Next key |
| `ThreadPostRasm` | `pad` | `number` | Padding |
| `ThreadPostRasm` | `prevKey` | `MessageKey` | Previous key |
| `ThreadPostRasm` | `replyErrorId` | `string` | Reply error id |
| `ThreadPostRasm` | `replyFieldId` | `string` | Reply field id |
| `ThreadPostRasm` | `replyFormId` | `string` | Reply form id |
| `ThreadPostRasm` | `replyKey` | `MessageKey` | Reply key |
| `ThreadPostRasm` | `submitKey` | `MessageKey` | Submit key |
| `ThreadPostRasm` | `writeKey` | `MessageKey` | Composer heading key |
| `ThreadPostRasm` | `z` | `number` | Z |

### `std-tree`

generic hierarchical node browser, split into a model and a web view. TreeBrowseModel fetches a flat TreeNode collection, keeps the open node, and announces every change as TREE_SCENE { scene } with the nodes mapped to id, label, parentId and icon; TreeBrowse draws the scene through file-tree's flat `items` mode (parentId-nested at render time by the component, not the .lolo) and hands its presses back as NODE_PRESSED, CHILD_PRESSED, QUERY_CHANGED, FILTER_CHANGED and RETRY_PRESSED. NODE_OPENED is the external handoff for a selected node's id. Rebindable: pass `fields` at the call site to retarget the model at any parent-pointer entity (categories, org units, comment threads). Search/filter are wired (REFETCH_QUERY/REFETCH_FILTER re-fetch the flat node set server-side). `look: rail` renders the compact sidebar-navigation form (slim caption, nav-styled rows) for mounting in an app layout's sidebarTrait; SET_CURRENT marks the open record so the row highlights and its ancestors auto-expand; `childAction: true` renders a hover plus-affordance per row emitting CHILD_REQUESTED { parentId } for the host's create-draft writer; pagination is deliberately NOT offered — a hierarchy is not a paged list, and paging a flat node set would sever children from parents that fell on another page.

```clojure
uses Tree from "std/behaviors/std-tree"
```

Entity: `TreeNode` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TreeBrowseModel` | `SET_CURRENT`, `TreeNodeLoaded`, `TreeNodeLoadFailed`, `REFETCH_QUERY`, `REFETCH_FILTER`, `OPEN_NODE`, `ADD_CHILD`, `RETRY` | `NODE_OPENED`, `CHILD_REQUESTED`, `TREE_SCENE`, `TreeNodeLoaded`, `TreeNodeLoadFailed` |
| `TreeBrowse` | `TREE_SCENE`, `NODE_CLICK`, `CHILD_CLICK`, `QUERY_CLICK`, `FILTER_CLICK`, `RETRY_CLICK` | `NODE_PRESSED`, `CHILD_PRESSED`, `QUERY_CHANGED`, `FILTER_CHANGED`, `RETRY_PRESSED` |
| `TreeBrowseRasm` | `TREE_SCENE`, `TREE_PAINT`, `TREE_ROW_TOGGLED`, `TREE_ROW_PICKED`, `TREE_ROW_ACTION`, `TREE_RETRY` | `TREE_PAINT`, `RASM_TEXT_SET`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `NODE_PRESSED`, `CHILD_PRESSED`, `RETRY_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TreeBrowseModel` | `iconField` | `field` | Icon column |
| `TreeBrowseModel` | `initialFilterField` | `field` | Which field does the first load filter on? |
| `TreeBrowseModel` | `initialFilterValue` | `string` | What value does the first load filter for? |
| `TreeBrowseModel` | `labelField` | `field` | Label column |
| `TreeBrowseModel` | `maxRows` | `number` | Nodes loaded at most |
| `TreeBrowseModel` | `parentField` | `field` | Parent column |
| `TreeBrowse` | `bodySearch` | `boolean` | Show the tree's own search box? |
| `TreeBrowse` | `childAction` | `boolean` | Row + affordance? |
| `TreeBrowse` | `childActionLabel` | `string` | Row + tooltip |
| `TreeBrowse` | `filterBarLook` | `string` | Filter bar look |
| `TreeBrowse` | `filters` | `[FilterSpec]` | Which filters should appear above the tree? |
| `TreeBrowse` | `look` | `string` | Tree look |
| `TreeBrowse` | `searchPlaceholder` | `string` | Search box placeholder text |
| `TreeBrowse` | `title` | `string` | Section title |
| `TreeBrowseRasm` | `childAction` | `boolean` | Row add action? |
| `TreeBrowseRasm` | `childActionKey` | `MessageKey` | Row add label |
| `TreeBrowseRasm` | `listId` | `string` | List id |
| `TreeBrowseRasm` | `retryLabel` | `MessageKey` | Retry label |
| `TreeBrowseRasm` | `stateId` | `string` | State id |
| `TreeBrowseRasm` | `title` | `MessageKey` | Title |
| `TreeBrowseRasm` | `titleId` | `string` | Title id |

### `std-undo-toast`

time-limited undo for a reversible action, split into a model and two views. UndoToastModel holds the offer and the timer: UNDO_OFFER { token, message } opens an offer and arms a timer of `seconds`; a newer offer replaces the older one. Undo emits UNDO { token }; dismissing or the timer running out emits UNDO_EXPIRED { token }. The timer is keyed by token, so an older token's timer never closes a newer offer. The model announces every change as UNDO_TOAST_SCENE { scene }. UndoToast draws the scene as the web toast; UndoToastRasm paints it on the Rasm canvas as a card at the bottom centre of the surface (the message as literal text, an Undo button with its role, Escape dismisses, rtl mirrors). Both views hand their presses back as UNDO_CLICKED and DISMISS_CLICKED.

```clojure
uses UndoToast from "std/behaviors/std-undo-toast"
```

Entity: `UndoToastView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `UndoTimer` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `UndoToastModel` | `UNDO_OFFER`, `UNDO_TIMER_ELAPSED`, `UNDO_PRESSED`, `UNDO_DISMISSED` | `UNDO`, `UNDO_EXPIRED`, `UNDO_TIMER_START`, `UNDO_TIMER_CANCEL`, `UNDO_TOAST_SCENE` |
| `UndoToast` | `UNDO_TOAST_SCENE`, `UNDO_TOAST_UNDO`, `UNDO_TOAST_DISMISS` | `UNDO_CLICKED`, `DISMISS_CLICKED` |
| `UndoToastRasm` | `UNDO_TOAST_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_RESIZE`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `RASM_KEYPRESS`, `UNDO_RASM_PAINT` | `UNDO_RASM_PAINT`, `RASM_PAINT`, `UNDO_CLICKED`, `DISMISS_CLICKED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `UndoTimer` | `delayMs` | `number` | Delay (ms) |
| `UndoToastModel` | `seconds` | `number` | Seconds to undo |
| `UndoToast` | `slot` | `slot` | Where the toast shows |
| `UndoToast` | `undoLabel` | `string` | Undo button label |
| `UndoToastRasm` | `buttonW` | `number` | Button width |
| `UndoToastRasm` | `height` | `number` | Height |
| `UndoToastRasm` | `id` | `string` | Id |
| `UndoToastRasm` | `lookSet` | `string` | Look set |
| `UndoToastRasm` | `margin` | `number` | Margin |
| `UndoToastRasm` | `order` | `number` | Focus order |
| `UndoToastRasm` | `pad` | `number` | Padding |
| `UndoToastRasm` | `undoLabel` | `MessageKey` | Undo label |
| `UndoToastRasm` | `width` | `number` | Width |
| `UndoToastRasm` | `z` | `number` | Z |

### `std-version-history`

wiki/CMS revision history with diff + rollback, split into a model and a web view. RevisionModel holds the revisions: it browses them, opens detail, compares the opened revision with the newest, rolls back by emitting RevisionRolledBack { row } for the consumer to restore onto its source document, and announces every change as REVISION_SCENE { scene } with a phase (loading, browsing, single, comparing, failed, rollingBack) and the values that phase draws. RevisionManage is the web view: a rebindable single-entity trait that draws the scene as the skeleton, the revision grid with its pager, the single-revision page, the side-by-side diff, the error alert or the rolling-back spinner, and hands its presses (OPEN_REVISION, COMPARE, CLOSE_VIEW, ROLLBACK, REFETCH_PAGE) back to the model. RevisionRasm drives the Rasm kit's list, pager, state block, fields and Back, Compare and Restore buttons from the same scene and hands its presses back as OPEN_PRESSED, CLOSE_PRESSED, COMPARE_PRESSED, ROLLBACK_PRESSED and PAGE_PRESSED. A consumer rebinds both to its own entity via `linkedEntity`. `config.scopeField` (on the model) names the Revision field holding the parent document id; a page-mounted `{id}` route param scopes INIT's own fetch, and a consumer forwards SHOW_HISTORY { key } (via a `listens` override) to rescope the feed to one document — unset scopeField (default) or no id keeps today's unfiltered global feed. Rollback and retry refetches stay scoped.

```clojure
uses VersionHistory from "std/behaviors/std-version-history"
```

Entity: `Revision` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RevisionModel` | `RevisionLoaded`, `RevisionLoadFailed`, `SHOW_HISTORY`, `REFETCH_PAGE`, `OPEN_REVISION`, `ROLLBACK`, `CLOSE_VIEW`, `COMPARE` | `RevisionLoaded`, `RevisionLoadFailed`, `RevisionRolledBack`, `REVISION_SCENE` |
| `RevisionManage` | `REVISION_SCENE` | `OPEN_REVISION`, `CLOSE_VIEW`, `COMPARE`, `ROLLBACK`, `REFETCH_PAGE` |
| `RevisionRasm` | `REVISION_SCENE`, `REVISION_ROW_PICKED`, `REVISION_ROW_ACTION`, `REVISION_PAGE_TAPPED`, `REVISION_RETRY`, `REVISION_BACK_TAPPED`, `REVISION_COMPARE_TAPPED`, `REVISION_RESTORE_TAPPED` | `RASM_VISIBLE`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `RASM_PAGER_SET`, `RASM_FIELDS_SET`, `OPEN_PRESSED`, `CLOSE_PRESSED`, `COMPARE_PRESSED`, `ROLLBACK_PRESSED`, `PAGE_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RevisionModel` | `pageSize` | `number` | How many revisions to fetch per page? |
| `RevisionModel` | `scopeField` | `field` | Scope field |
| `RevisionManage` | `itemActions` | `[ItemAction]` | Row actions |
| `RevisionManage` | `itemClickEvent` | `event` | Row click |
| `RevisionManage` | `statLook` | `string` | Stat display look |
| `RevisionManage` | `tableLook` | `string` | Table look |
| `RevisionManage` | `title` | `string` | Section title |
| `RevisionManage` | `viewerRole` | `string` | Viewer's role |
| `RevisionRasm` | `authorKey` | `MessageKey` | Author label |
| `RevisionRasm` | `backId` | `string` | Back id |
| `RevisionRasm` | `compareId` | `string` | Compare id |
| `RevisionRasm` | `contentKey` | `MessageKey` | Content label |
| `RevisionRasm` | `fieldsId` | `string` | Fields id |
| `RevisionRasm` | `listId` | `string` | List id |
| `RevisionRasm` | `openKey` | `MessageKey` | Open label |
| `RevisionRasm` | `owner` | `string` | Owner |
| `RevisionRasm` | `pagerId` | `string` | Pager id |
| `RevisionRasm` | `restoreId` | `string` | Restore id |
| `RevisionRasm` | `retryKey` | `MessageKey` | Retry label |
| `RevisionRasm` | `rollbackKey` | `MessageKey` | Rollback label |
| `RevisionRasm` | `rollbackShown` | `boolean` | Offer rollback? |
| `RevisionRasm` | `rollingBackKey` | `MessageKey` | Rolling back title |
| `RevisionRasm` | `savedKey` | `MessageKey` | Saved label |
| `RevisionRasm` | `stateId` | `string` | State id |
| `RevisionRasm` | `summaryKey` | `MessageKey` | Summary label |
| `RevisionRasm` | `typeKey` | `MessageKey` | Type label |
| `RevisionRasm` | `versionKey` | `MessageKey` | Version label |

### `std-vote`

forum-style up/down vote tally with single-vote-per-user constraint, split into a model and two views. Owns a Vote entity, rebindable so a host orbital can target its own entity in place of Vote. VoteCastModel holds the mechanism: VOTE carries the targetId being voted on and persists it plus the new direction onto that row (toggling to none when re-clicking the active arrow), emitting VoteCasted -> external so sibling traits can react; SET_VOTE_TARGET rebinds the trait to a new targetId and refetches scoped to it, mirroring std-browse's REFETCH_FILTER. It announces every change as VOTE_SCENE { scene }. VoteCast draws the scene as the web vote stack and VoteCastRasm drives Rasm kit controls by id (an up and a down pressable and a state block); both hand a press back as VOTE_PRESSED.

```clojure
uses Vote from "std/behaviors/std-vote"
```

Entity: `Vote` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `VoteCastModel` | `VoteLoaded`, `VoteLoadFailed`, `VOTE`, `SET_VOTE_TARGET`, `VoteCasted`, `VoteCastFailed` | `VoteLoaded`, `VoteLoadFailed`, `VoteCasted`, `VoteCastFailed`, `VOTE_SCENE` |
| `VoteCast` | `VOTE_SCENE`, `VOTE_CLICK` | `VOTE_PRESSED` |
| `VoteCastRasm` | `VOTE_SCENE`, `UP_CLICK`, `DOWN_CLICK` | `RASM_VISIBLE`, `RASM_STATE_SET`, `RASM_PRESS_SET`, `VOTE_ASKED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `VoteCastModel` | `maxRows` | `number` | Vote rows read per load |
| `VoteCastRasm` | `downId` | `string` | Down button id |
| `VoteCastRasm` | `id` | `string` | Id |
| `VoteCastRasm` | `stateId` | `string` | State block id |
| `VoteCastRasm` | `upId` | `string` | Up button id |

### `std-voter-vote`

an up/down vote stack that stores one row per voter and target, split into a model and two views. VoterVoteModel holds the mechanism and announces every change as VOTE_SCENE { scene }; VoterVote draws the scene as the web vote stack and VoterVoteRasm paints it on the Rasm canvas as an up button, the label and a down button in its placed rect; both hand the press back as VOTE_PRESSED. The row id is the voter's id, a colon, then the target id, so a voter holds at most one vote per target. SET_VOTE_TARGET names the target and reads this voter's own row by id: a stored row shows its direction, and no row yet shows the neutral stack. VOTE toggles (clicking the active direction clears it to none) and writes with an update; when the update answers not-found the first vote creates the row, and any other failure shows the error and writes nothing. VoteCasted -> external fires after either write so sibling traits can react. Voters who are not signed in all share the id prefix `anonymous`, so they share one row per target; compose it behind sign-in when each visitor needs a vote of their own. For a vote kept on the voted item itself, use std-vote.

```clojure
uses VoterVote from "std/behaviors/std-voter-vote"
```

Entity: `VoterVoteRow` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `VoterVoteModel` | `SET_VOTE_TARGET`, `VoterVoteLoaded`, `VoterVoteLoadFailed`, `VOTE`, `VoteCasted`, `VoterVoteRowMissed`, `VoteCastFailed` | `VoterVoteLoaded`, `VoterVoteLoadFailed`, `VoteCasted`, `VoterVoteRowMissed`, `VoteCastFailed`, `VOTE_SCENE` |
| `VoterVote` | `VOTE_SCENE`, `VOTE` | `VOTE_PRESSED` |
| `VoterVoteRasm` | `VOTE_SCENE`, `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_FOCUS`, `RASM_POINTER`, `RASM_ACTIVATE`, `VOTE_RASM_PAINT` | `VOTE_RASM_PAINT`, `RASM_PAINT`, `VOTE_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `VoterVote` | `label` | `string` | Stack label |
| `VoterVoteRasm` | `buttonH` | `number` | Button height |
| `VoterVoteRasm` | `id` | `string` | Id |
| `VoterVoteRasm` | `label` | `string` | Stack label |
| `VoterVoteRasm` | `lookSet` | `string` | Look set |
| `VoterVoteRasm` | `order` | `number` | Focus order |
| `VoterVoteRasm` | `z` | `number` | Z |

### `std-wizard`

the one step-by-step machine of the standard library. The `steps` knob lists the steps in order, one per screen: each has an id, a title, a description, an icon and a kind: info (text and a continue button), choice (pick one of the options; the answer is its value), multi (pick several; the answer is the chosen values joined by a comma), text (free text), slot (the composer's trait, the slotContent knob, shows inside the step frame; the primary button emits WIZARD_SLOT_CONTINUE and the composer answers with WIZARD_SLOT_ANSWER, enabling the button with WIZARD_SLOT_READY) or form (the step's `fields` are edited with a form-section over the wizard's entity). A step may be optional and skipped. Back, Continue or Finish and Skip move between steps; a required step with no answer shows requiredText and stays. The frame draws the heading, the progress strip, the step card and the buttons; every word a person reads is a knob. Topology = loading / stepping / finished. The wizard owns its state in its own runtime entity and knows nothing about members, records or persistence: it emits what happened and takes inputs. WIZARD_STEP { stepId, answers } is emitted whenever a step is shown, WIZARD_ANSWERED { stepId, value, answers } when an answer is given, WIZARD_DONE { answers } when the last step is answered, WIZARD_SLOT_CONTINUE { stepId } for a slot step's primary button, WIZARD_BACK { stepId } when the person goes back, WIZARD_RESTARTED { stepId } after a restart, WIZARD_CANCELLED { reason } when cancelled and WIZARD_EMPTY when there is no step to show. WIZARD_COMMIT { stepId, answers, done, didAnswer, answeredStep, answeredValue } is emitted with every change of position or answers, after the wizard has already moved (the client does not wait for the server), so a composer can keep the position. Inputs: WIZARD_POSITION { stepId, answers, finished, problem } sets the position and the answers (a composer resumes the wizard with it; with awaitPosition on, the wizard shows loadingContent until the first one), WIZARD_REJECT { error } undoes the last change and shows the message, WIZARD_SLOT_ANSWER, WIZARD_SLOT_READY, WIZARD_OPTIONS { stepId, options } (replaces the options of a choice or multi step at run time) and WIZARD_RESTART (back to the first step, keeping the answers). Changed in 4.0.0: the old fetch of WizardView rows on mount and persist of them on finish are gone, replaced by WIZARD_DONE carrying the answers; steps use id and title instead of key and label; the Next and Submit knobs are continueLabel and finishLabel; completed and cancelled are one finished state. Distinct from std-step-flow (approval-decision): the wizard collects answers one step at a time. std-onboarding composes this trait for a per-member resumable first-run flow.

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

std-youtube-embed. YouTube iframe embed with ready and failed signals, split into a model and a web view. YoutubeEmbedModel holds the video (configure `videoId` / `autoplay` / `controls` / `start` on it; a host whose record carries the id sends VIDEO_SET { videoId }), follows the player's READY / FAILED and RETRY, emits YoutubeEmbedReady / YoutubeEmbedFailed and announces YOUTUBE_SCENE; YoutubeEmbedHost draws it. Bind via `uses Youtube from "std/behaviors/std-youtube-embed"`, compose both, and restate `<Model>.YOUTUBE_SCENE -> YOUTUBE_SCENE` on the view. SPECIAL: the default render IS the embed itself, so passing `uiTrait: "@trait.YourPlayerSkin"` OVERRIDES the embed (e.g., a custom player skin) rather than supplements it. Leave `uiTrait` unset to render the atom's default embed. A replacement skin keeps the READY / FAILED producers by embedding `<Youtube.traits.YoutubePlayer />` (the shared YoutubeEmbed frame supplies the video) or its own video-embed with readyEvent READY and errorEvent FAILED.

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
| `YoutubeEmbedModel` | `VIDEO_SET`, `READY`, `FAILED`, `YoutubeEmbedLoaded`, `YoutubeEmbedLoadFailed`, `YoutubeEmbedReady`, `YoutubeEmbedFailed`, `RETRY` | `YoutubeEmbedLoaded`, `YoutubeEmbedLoadFailed`, `YoutubeEmbedReady`, `YoutubeEmbedFailed`, `YOUTUBE_SCENE` |
| `YoutubeEmbedHost` | `YOUTUBE_SCENE` | none |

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
| `YoutubeEmbedModel` | `autoplay` | `boolean` | Autoplay |
| `YoutubeEmbedModel` | `controls` | `boolean` | Show controls |
| `YoutubeEmbedModel` | `start` | `number` | Start at seconds |
| `YoutubeEmbedModel` | `videoId` | `string` | YouTube video ID |
| `YoutubeEmbedHost` | `uiTrait` | `trait` | Player skin |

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
| `BootTheme` | `THEME_KEYS`, `THEME_RESOLVE`, `THEME_MERGE`, `THEME_CSS_VARS`, `THEME_CSS_TEXT`, `THEME_CSS_SHEET`, `THEME_FONT_REFS`, `THEME_CARRY` | `THEME_KEYS_RESULT`, `THEME_RESOLVED`, `THEME_MERGED`, `THEME_CSS_VARS_RESULT`, `THEME_CSS_TEXT_RESULT`, `THEME_CSS_SHEET_RESULT`, `THEME_FONT_REFS_RESULT`, `THEME_CARRIED` |
| `BootCanvas` | `CANVAS_THEME_PRESET`, `THEME_MERGED`, `CANVAS_THEME_RESOLVE` | `THEME_MERGE`, `CANVAS_THEME_RESOLVE`, `CANVAS_THEME_RESULT` |
| `BootMotion` | `PARSE_TRANSFORM`, `TF_STEP`, `TF_PARSED`, `TF_APPLY`, `TF_TRANSLATE`, `TF_Z`, `TF_SCALE`, `CSS_TIME_MS`, `RESOLVE_MOTION`, `RESOLVE_NEXT`, `TRANSFORM_RESULT` | `TRANSFORM_RESULT`, `CSS_TIME_RESULT`, `MOTION_RESOLVED`, `TF_STEP`, `TF_PARSED`, `TF_APPLY`, `TF_TRANSLATE`, `TF_Z`, `TF_SCALE`, `RESOLVE_NEXT` |
| `ThemeBoot` | `THEME_BOOT`, `THEME_TOGGLE`, `THEME_RESOLVED`, `THEME_MERGED`, `CANVAS_THEME_RESULT`, `MOTION_RESOLVED`, `THEME_SHEET_BOOT`, `SHEET_NEXT`, `THEME_CSS_VARS_RESULT`, `THEME_CSS_TEXT_RESULT`, `THEME_FONT_REFS_RESULT`, `THEME_CSS_SHEET_RESULT`, `THEME_PART` | `THEME_RESOLVE`, `CANVAS_THEME_PRESET`, `RESOLVE_MOTION`, `THEME_PART`, `SHEET_NEXT`, `THEME_CSS_VARS`, `THEME_CSS_TEXT`, `THEME_FONT_REFS`, `THEME_CSS_SHEET`, `THEME_SHEET`, `THEME_APPLIED` |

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
