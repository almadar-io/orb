<!-- Generated from the Orb site docs (/docs/reference/behaviors/connect) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Connectors

52 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-accounting-export`

std-accounting — shapes invoice and journal rows into import-ready CSV. No network: ACCOUNTING_EXPORT_INVOICES and ACCOUNTING_EXPORT_JOURNAL each answer with the CSV content (CRLF rows, header first, cells quoted when they hold a quote, comma or line break), a dated filename and the row count.

```clojure
uses AccountingExport from "std/behaviors/std-accounting-export"
```

Entity: `AccountingExport` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AccountingExporter` | `ACCOUNTING_EXPORT_INVOICES`, `ACCOUNTING_EXPORT_JOURNAL` | `ACCOUNTING_EXPORT_INVOICES_RESULT`, `ACCOUNTING_EXPORT_JOURNAL_RESULT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AccountingExporter` | `delimiter` | `string` | CSV delimiter |
| `AccountingExporter` | `invoiceColumns` | `[AccountingColumn]` | Invoice columns |
| `AccountingExporter` | `invoicesFilePrefix` | `string` | Invoice file name start |
| `AccountingExporter` | `sheetName` | `string` | Spreadsheet sheet name |

### `std-arxiv`

arXiv paper search through the keyless public Atom API (export.arxiv.org). ARXIV_SEARCH requests a relevance-ranked feed of papers that contain every word of the query (each word searched in all fields, joined with AND); a blank query or a non-2xx reply answers an empty result list. A 2xx feed is read with xml/parse into the paper list; a failed call or a 2xx body that is not well-formed XML answers ARXIV_SEARCH_ERROR { error, kind } (kind: timeout, failed, refused, unconfigured or malformed).

```clojure
uses Arxiv from "std/behaviors/std-arxiv"
```

Entity: `ArxivLookup` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ArxivFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `ArxivClient` | `ARXIV_SEARCH`, `ARXIV_SEARCH_REPLIED`, `ARXIV_SEARCH_FAILED` | `ARXIV_SEARCH_RESULT`, `ARXIV_SEARCH_ERROR`, `ARXIV_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ArxivFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `ArxivFetch` | `framingHeaders` | `[string]` | Framing headers |
| `ArxivFetch` | `maxBody` | `number` | Largest body |
| `ArxivFetch` | `origin` | `url` | Origin |
| `ArxivFetch` | `recvBytes` | `number` | Read size |
| `ArxivFetch` | `streams` | `[string]` | Streams |
| `ArxivFetch` | `targetPattern` | `string` | Target |
| `ArxivFetch` | `timeoutMs` | `number` | Timeout |
| `ArxivFetch` | `tokenPattern` | `string` | Token |
| `ArxivFetch` | `valuePattern` | `string` | Header value |

### `std-asm-inspect`

lists the machine code of one symbol in a compiled binary or object file by running the platform disassembler through std-cli (os/spawn, os/read, os/wait) and parsing its text into typed instruction records. ASM_INSPECT { path, symbol } runs objdump --disassemble-symbols=<symbol> --no-show-raw-insn <path> and answers ASM_LISTED { symbol, instructions, count, bytes }. ASM_COMPARE { path, a, b } lists both symbols one after the other and answers ASM_COMPARED { a, b, countA, countB, smaller }, so a program can choose between two strategies by their compiled size. The documented objdump line format is the whole contract: an instruction line is <hex address>: <tab> <mnemonic> <tab> <operands>; blank lines, the <file>: file format line, the Disassembly of section line and the <hex address> <symbol>: header are skipped; any other line fails the run with kind invalid naming that line. ASM_ERROR kinds: tool_failed (objdump exited non-zero; error carries its stderr), symbol_missing (the symbol produced no instructions), invalid, asm_busy, or the std-cli code of a run that could not be made (cli_spawn_failed when the tool is absent). The disassembler is the commands knob of the AsmCli trait; the header grant covers the default /usr/bin/objdump, a call site that moves it grants its own. Pass a single-architecture file: a universal binary prints one architecture banner per slice, which is not part of the documented format and fails as invalid. Throughput estimation through llvm-mca is not provided: its text output is not specified here.

```clojure
uses AsmInspect from "std/behaviors/std-asm-inspect"
```

Entity: `AsmInspection` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AsmCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `AsmInspector` | `ASM_INSPECT`, `ASM_COMPARE`, `ASM_RAN`, `ASM_RUN_FAILED`, `ASM_PARSE`, `ASM_ROUTE` | `ASM_LISTED`, `ASM_COMPARED`, `ASM_ERROR`, `ASM_RUN`, `ASM_PARSE`, `ASM_ROUTE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AsmCli` | `binaryOutput` | `boolean` | Binary output |
| `AsmCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `AsmCli` | `cwd` | `string` | Working directory |
| `AsmCli` | `env` | `Map<string,string>` | Environment |
| `AsmCli` | `lines` | `boolean` | Line events |
| `AsmCli` | `passEnv` | `[string]` | Host variables passed through |
| `AsmCli` | `priority` | `string` | Scheduling priority |
| `AsmCli` | `stdio` | `string` | Standard streams |
| `AsmCli` | `stepOwner` | `string` |  |

### `std-asset-pack`

AssetPackLoader — SOLE writer of the asset-pack fields on a board frame's entity. A board declares its pack (assetPack, packPath, transport); at INIT the atom reads <packPath> (an AssetPackManifest: pack, version, base, assets = a list of Asset rows keyed by their key field, group/name) over http (origin knob, must be in the app's egress) or os/read-file (assetsRoot anchor), resolves every entry url against base, and publishes assetByKey (flat) plus assetManifest (nested by the groups knob). Until the load answers, and after a failed load, every expectedKeys entry is a visible placeholder; every key the pack lacks is a placeholder and gets one ASSET_PACK_MISSING { pack, key }.

```clojure
uses AssetPack from "std/behaviors/std-asset-pack"
```

Entity: `StdAssetPack` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AssetPackFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `AssetPackLoader` | `PACK_HTTP_REPLIED`, `PACK_FILE_READ`, `PACK_LOAD_FAILED`, `PACK_TEXT`, `ASSET_PACK_PUBLISH`, `ASSET_PACK_REPORT_NEXT` | `ASSET_PACK_MISSING`, `ASSET_PACK_FAILED`, `ASSET_PACK_SETTLED`, `ASSET_PACK_REPORT_NEXT`, `ASSET_PACK_PUBLISH`, `PACK_TEXT`, `PACK_HTTP_SEND` |
| `AssetPackFileReader` | none | `PACK_FILE_READ`, `PACK_LOAD_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AssetPackFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `AssetPackFetch` | `framingHeaders` | `[string]` | Framing headers |
| `AssetPackFetch` | `maxBody` | `number` | Largest body |
| `AssetPackFetch` | `origin` | `url` | Origin |
| `AssetPackFetch` | `recvBytes` | `number` | Read size |
| `AssetPackFetch` | `streams` | `[string]` | Streams |
| `AssetPackFetch` | `targetPattern` | `string` | Target |
| `AssetPackFetch` | `timeoutMs` | `number` | Timeout |
| `AssetPackFetch` | `tokenPattern` | `string` | Token |
| `AssetPackFetch` | `valuePattern` | `string` | Header value |
| `AssetPackLoader` | `assetPack` | `string` | Asset Pack |
| `AssetPackLoader` | `assetsRoot` | `string` | Assets Root |
| `AssetPackLoader` | `expectedKeys` | `[string]` | Expected Keys |
| `AssetPackLoader` | `groups` | `[string]` | Groups |
| `AssetPackLoader` | `packPath` | `string` | Pack Path |
| `AssetPackLoader` | `placeholderUrl` | `asset` | Placeholder |
| `AssetPackLoader` | `transport` | `string` | Transport |
| `AssetPackFileReader` | `assetPack` | `string` | Asset Pack |
| `AssetPackFileReader` | `assetsRoot` | `string` | Assets Root |
| `AssetPackFileReader` | `packPath` | `string` | Pack Path |
| `AssetPackFileReader` | `transport` | `string` | Transport |

### `std-banking`

bank-account reads through GoCardless Bank Account Data (bankaccountdata.gocardless.com). BANKING_CREATE_REQUISITION starts the bank-connection consent flow and answers the requisition id and the link the user authorizes at, BANKING_LIST_ACCOUNTS lists the account ids linked under a completed requisition, BANKING_LIST_TRANSACTIONS lists the booked transactions of an account, optionally between two dates. The API logs in with a secret id and key exchanged for a short-lived access token that the host caches; every failure answers BANKING_FAILED. The access token is a json-token grant held by the host credential store, not a program value: a request carries the stored token, a not-held token is minted once and the call retried once, and every grant or transport failure answers BANKING_FAILED.

```clojure
uses Banking from "std/behaviors/std-banking"
```

Entity: `BankingRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BankingHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `BankingHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `BankingTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `BankingClient` | `BANKING_CREATE_REQUISITION`, `BANKING_LIST_ACCOUNTS`, `BANKING_LIST_TRANSACTIONS`, `BANKING_DISPATCH`, `BANKING_REQUISITION_REPLIED`, `BANKING_ACCOUNTS_REPLIED`, `BANKING_TRANSACTIONS_REPLIED`, `BANKING_HTTP_FAILED`, `BANKING_CONNECTED`, `BANKING_CONNECT_FAILED` | `BANKING_REQUISITION_RESULT`, `BANKING_ACCOUNTS_RESULT`, `BANKING_TRANSACTIONS_RESULT`, `BANKING_FAILED`, `BANKING_HTTP_SEND`, `BANKING_DISPATCH`, `BANKING_CONNECTED`, `BANKING_CONNECT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BankingHttp` | `alpn` | `[string]` | ALPN |
| `BankingHttp` | `bodyMethods` | `[string]` | Body methods |
| `BankingHttp` | `chunkSizePattern` | `string` | Chunk size |
| `BankingHttp` | `credential` | `secret` | Credential |
| `BankingHttp` | `credentialEncode` | `string` | Credential encode |
| `BankingHttp` | `credentialHeader` | `string` | Credential header |
| `BankingHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `BankingHttp` | `credentialIn` | `string` | Credential placement |
| `BankingHttp` | `credentialName` | `string` | Credential name |
| `BankingHttp` | `credentialOptional` | `boolean` | Credential optional |
| `BankingHttp` | `credentialPrefix` | `string` | Credential prefix |
| `BankingHttp` | `credentialScope` | `string` | Credential scope |
| `BankingHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `BankingHttp` | `framingHeaders` | `[string]` | Framing headers |
| `BankingHttp` | `hexDigits` | `string` | Hex digits |
| `BankingHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `BankingHttp` | `keepAlive` | `boolean` | Keep the connection |
| `BankingHttp` | `lengthPattern` | `string` | Content length |
| `BankingHttp` | `maxBody` | `number` | Largest body |
| `BankingHttp` | `maxHead` | `number` | Largest head |
| `BankingHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `BankingHttp` | `pool` | `string` | Connection pool |
| `BankingHttp` | `poolUses` | `number` | Calls per pooled socket |
| `BankingHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `BankingHttp` | `recvBytes` | `number` | Read size |
| `BankingHttp` | `serverName` | `string` | Server name |
| `BankingHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `BankingHttp` | `statusLinePattern` | `string` | Status line |
| `BankingHttp` | `stepOwner` | `string` |  |
| `BankingHttp` | `streams` | `[string]` | Streams |
| `BankingHttp` | `targetPattern` | `string` | Target |
| `BankingHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `BankingHttp` | `tokenPattern` | `string` | Token |
| `BankingHttp` | `valuePattern` | `string` | Header value |
| `BankingTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `BankingTimeout` | `stepOwner` | `string` |  |
| `BankingTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `BankingClient` | `accessCredential` | `secret` | Access token credential |
| `BankingClient` | `apiPath` | `string` | GoCardless API path prefix |
| `BankingClient` | `refreshUrl` | `url` | Token refresh URL |
| `BankingClient` | `secretIdCredential` | `secret` | Secret id credential |
| `BankingClient` | `secretKeyCredential` | `secret` | Secret key credential |
| `BankingClient` | `tokenUrl` | `url` | Login URL |

### `std-bearer-api`

a bearer-token HTTP API as one atom: BEARER_API_REQUEST carries a method (GET, POST, PUT, PATCH or DELETE), an endpoint path starting with / and an optional text body; the atom sends it to the origin knob authenticated with the bearer credential knob and answers BEARER_API_RESPONSE with the status, whether it was 2xx, and the reply body, whatever the status. POST, PUT and PATCH send the body as application/json text; GET and DELETE send none. A method outside the five or an endpoint without a leading / answers BEARER_API_FAILED with code VALIDATION_ERROR; an unreachable API answers BEARER_API_FAILED with the network error message and no code. Set the origin knob to the API and declare that origin in the app egress list.

```clojure
uses BearerApi from "std/behaviors/std-bearer-api"
```

Entity: `BearerApiCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BearerApiHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `BearerApiHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `BearerApiTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `BearerApiClient` | `BEARER_API_REQUEST`, `BEARER_API_REPLIED`, `BEARER_API_UNREACHABLE` | `BEARER_API_RESPONSE`, `BEARER_API_FAILED`, `BEARER_API_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BearerApiHttp` | `alpn` | `[string]` | ALPN |
| `BearerApiHttp` | `bodyMethods` | `[string]` | Body methods |
| `BearerApiHttp` | `chunkSizePattern` | `string` | Chunk size |
| `BearerApiHttp` | `credential` | `secret` | Credential |
| `BearerApiHttp` | `credentialEncode` | `string` | Credential encode |
| `BearerApiHttp` | `credentialHeader` | `string` | Credential header |
| `BearerApiHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `BearerApiHttp` | `credentialIn` | `string` | Credential placement |
| `BearerApiHttp` | `credentialName` | `string` | Credential name |
| `BearerApiHttp` | `credentialOptional` | `boolean` | Credential optional |
| `BearerApiHttp` | `credentialPrefix` | `string` | Credential prefix |
| `BearerApiHttp` | `credentialScope` | `string` | Credential scope |
| `BearerApiHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `BearerApiHttp` | `framingHeaders` | `[string]` | Framing headers |
| `BearerApiHttp` | `hexDigits` | `string` | Hex digits |
| `BearerApiHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `BearerApiHttp` | `keepAlive` | `boolean` | Keep the connection |
| `BearerApiHttp` | `lengthPattern` | `string` | Content length |
| `BearerApiHttp` | `maxBody` | `number` | Largest body |
| `BearerApiHttp` | `maxHead` | `number` | Largest head |
| `BearerApiHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `BearerApiHttp` | `pool` | `string` | Connection pool |
| `BearerApiHttp` | `poolUses` | `number` | Calls per pooled socket |
| `BearerApiHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `BearerApiHttp` | `recvBytes` | `number` | Read size |
| `BearerApiHttp` | `serverName` | `string` | Server name |
| `BearerApiHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `BearerApiHttp` | `statusLinePattern` | `string` | Status line |
| `BearerApiHttp` | `stepOwner` | `string` |  |
| `BearerApiHttp` | `streams` | `[string]` | Streams |
| `BearerApiHttp` | `targetPattern` | `string` | Target |
| `BearerApiHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `BearerApiHttp` | `tokenPattern` | `string` | Token |
| `BearerApiHttp` | `valuePattern` | `string` | Header value |
| `BearerApiTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `BearerApiTimeout` | `stepOwner` | `string` |  |
| `BearerApiTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `BearerApiClient` | `origin` | `url` | API origin |

### `std-calendar-sync`

two-way Google Calendar synchronization engine. PUSH: a 15-minute cron scan (and the user-addressable SYNC_NOW) walks `targetEntity` rows whose `externalEventId` marker is blank and creates a remote event per row through calendar.createEvent, reading the summary/start/end via the configured field mapping (`titleField`/`startField`/`endField`/`durationMinutes` fallback/`locationField`/`descriptionField`) — so ANY event-shaped host entity pushes, provided it declares the two marker columns `externalEventId : string` and `syncedAt : instant?` (the remindedAt precedent). PULL: `CAL_REMOTE_CHANGED` (emitted by the google-calendar inbound hook, /api/hooks/google-calendar, for a calendar.watch channel) or the same cycle after a clean push lists remote events (incremental via the in-memory sync token; a restart falls back to a full window list) and upserts each into the atom's own canonical `CalendarEvent` store, matched by `externalEventId` — pulls land in the canonical store, NOT the arbitrary target, because persist keys are static in the language; bind calendar UI to `CalendarEvent` to surface remote events. Conflict detection (local-newer-than-remote) needs a local-modified marker convention and is a recorded gap, not a decorative state. Composes with std-notify-on-event via CAL_SYNCED / CAL_SYNC_FAILED.

```clojure
uses CalendarSync from "std/behaviors/std-calendar-sync"
```

Entity: `CalendarSyncRun` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CalendarSyncApi` | `CALENDAR_LIST_EVENTS`, `CALENDAR_CREATE_EVENT`, `CALENDAR_UPDATE_EVENT`, `CALENDAR_DELETE_EVENT`, `CALENDAR_FREE_BUSY`, `CALENDAR_WATCH`, `CALENDAR_STOP_WATCH` | `CALENDAR_CREATE_EVENT_FAILED`, `CALENDAR_READY` |
| `CalendarSyncCall` | `CALL_READY`, `CALENDAR_ATTEMPT`, `CALENDAR_DISPATCH`, `CALENDAR_REPLIED`, `CALENDAR_REQUEST_FAILED`, `CALENDAR_CONNECTED`, `CALENDAR_CONNECT_FAILED`, `CALENDAR_GAVE_UP`, `CALENDAR_CLEAR` | `CALENDAR_EVENTS_LISTED`, `CALENDAR_EVENT_CREATED`, `CALENDAR_EVENT_UPDATED`, `CALENDAR_EVENT_DELETED`, `CALENDAR_FREE_BUSY_RESULT`, `CALENDAR_WATCHED`, `CALENDAR_WATCH_STOPPED`, `CALENDAR_LIST_EVENTS_FAILED`, `CALENDAR_CREATE_EVENT_FAILED`, `CALENDAR_UPDATE_EVENT_FAILED`, `CALENDAR_DELETE_EVENT_FAILED`, `CALENDAR_FREE_BUSY_FAILED`, `CALENDAR_WATCH_FAILED`, `CALENDAR_STOP_WATCH_FAILED`, `CALENDAR_HTTP_SEND`, `CALENDAR_RETRY_START`, `CALENDAR_RETRY_FAILED`, `CALENDAR_DISPATCH`, `CALENDAR_CONNECTED`, `CALENDAR_CONNECT_FAILED`, `CALENDAR_RETRY_CANCEL`, `CALENDAR_CLEAR` |
| `CalendarSyncKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `CalendarSyncHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CalendarSyncTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `CalendarSyncRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `CalendarSyncInbound` | `CALENDAR_PUSH_RECEIVED` | `CAL_REMOTE_CHANGED`, `CALENDAR_PUSH_ANSWERED` |
| `CalendarSync` | `SYNC_PAUSE`, `SYNC_NOW`, `CAL_REMOTE_CHANGED`, `PUSH_ROWS_LOADED`, `CAL_REMOTE_LISTED`, `CAL_SYNC_FAILED`, `CAL_CALENDAR_FAILED`, `CAL_EVENT_CREATED`, `PUSH_STEPPED`, `PULL_TARGET_LOADED`, `PULL_STEPPED`, `PULL_NEXT` | `CALENDAR_LIST_EVENTS`, `CALENDAR_CREATE_EVENT`, `CAL_SYNCED`, `CAL_SYNC_FAILED`, `PUSH_ROWS_LOADED`, `PUSH_STEPPED`, `PULL_TARGET_LOADED`, `PULL_STEPPED`, `PULL_NEXT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CalendarSyncApi` | `calendarId` | `string` | Default calendar id |
| `CalendarSyncCall` | `caller` | `string` | Whose Google credential |
| `CalendarSyncCall` | `scope` | `string` | OAuth scope |
| `CalendarSyncCall` | `serviceAccount` | `secret` | Service account credential |
| `CalendarSyncCall` | `subject` | `string` | Delegated user |
| `CalendarSyncCall` | `tokenCache` | `secret` | Access token credential |
| `CalendarSyncCall` | `tokenUrl` | `url` | Token endpoint |
| `CalendarSyncKeyed` | `stepOwner` | `string` |  |
| `CalendarSyncHttp` | `alpn` | `[string]` | ALPN |
| `CalendarSyncHttp` | `bodyMethods` | `[string]` | Body methods |
| `CalendarSyncHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CalendarSyncHttp` | `credential` | `secret` | Credential |
| `CalendarSyncHttp` | `credentialEncode` | `string` | Credential encode |
| `CalendarSyncHttp` | `credentialHeader` | `string` | Credential header |
| `CalendarSyncHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CalendarSyncHttp` | `credentialIn` | `string` | Credential placement |
| `CalendarSyncHttp` | `credentialName` | `string` | Credential name |
| `CalendarSyncHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CalendarSyncHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CalendarSyncHttp` | `credentialScope` | `string` | Credential scope |
| `CalendarSyncHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CalendarSyncHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CalendarSyncHttp` | `hexDigits` | `string` | Hex digits |
| `CalendarSyncHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CalendarSyncHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CalendarSyncHttp` | `lengthPattern` | `string` | Content length |
| `CalendarSyncHttp` | `maxBody` | `number` | Largest body |
| `CalendarSyncHttp` | `maxHead` | `number` | Largest head |
| `CalendarSyncHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CalendarSyncHttp` | `pool` | `string` | Connection pool |
| `CalendarSyncHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CalendarSyncHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CalendarSyncHttp` | `recvBytes` | `number` | Read size |
| `CalendarSyncHttp` | `serverName` | `string` | Server name |
| `CalendarSyncHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CalendarSyncHttp` | `statusLinePattern` | `string` | Status line |
| `CalendarSyncHttp` | `stepOwner` | `string` |  |
| `CalendarSyncHttp` | `streams` | `[string]` | Streams |
| `CalendarSyncHttp` | `targetPattern` | `string` | Target |
| `CalendarSyncHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CalendarSyncHttp` | `tokenPattern` | `string` | Token |
| `CalendarSyncHttp` | `valuePattern` | `string` | Header value |
| `CalendarSyncTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `CalendarSyncTimeout` | `stepOwner` | `string` |  |
| `CalendarSyncTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `CalendarSyncRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `CalendarSyncRetry` | `maxAttempts` | `number` | Maximum attempts |
| `CalendarSyncRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `CalendarSyncRetry` | `multiplier` | `number` | Backoff multiplier |
| `CalendarSyncRetry` | `stepOwner` | `string` |  |
| `CalendarSync` | `calendarId` | `string` | Calendar id |
| `CalendarSync` | `descriptionField` | `string` | Description field |
| `CalendarSync` | `durationField` | `string` | Duration field |
| `CalendarSync` | `durationMinutes` | `number` | Duration (minutes) |
| `CalendarSync` | `enabled` | `boolean` | Sync with Google Calendar |
| `CalendarSync` | `endField` | `string` | End field |
| `CalendarSync` | `locationField` | `string` | Location field |
| `CalendarSync` | `maxRows` | `number` | Rows matched per remote event |
| `CalendarSync` | `startField` | `string` | Start field |
| `CalendarSync` | `targetEntity` | `entity` | Entity to push |
| `CalendarSync` | `titleField` | `string` | Title field |

### `std-camera-capture`

take one photo through the device camera. CAPTURE_PHOTO { facing } asks the host (browser/camera-capture) for a photo from the front (user) or back (environment) camera; the answer arrives flat as PHOTO_CAPTURED { dataUrl, mime, width, height }, PHOTO_FAILED { error, kind: unavailable, denied or failed } or PHOTO_CANCELLED when the person closes the camera without a photo. Client work: the trait holds only its own busy flag.

```clojure
uses CameraCapture from "std/behaviors/std-camera-capture"
```

Entity: `CameraCaptureRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CameraCapture` | `CAPTURE_PHOTO`, `PHOTO_CAPTURED`, `PHOTO_FAILED`, `PHOTO_CANCELLED` | `PHOTO_CAPTURED`, `PHOTO_FAILED`, `PHOTO_CANCELLED` |

### `std-channel`

the generic data mechanism of a conversation container: ChannelPersistor writes a channel row (a channel a viewer creates, then the creator's own membership so the channel is visible to them) and the row of a direct message the opener asks for. The composing program declares the Channel entity with its read, create, update and delete policies and the ChannelMember entity the creator joins; std-conversation owns the messages and the memberships.

```clojure
uses Channel from "std/behaviors/std-channel"
```

Entity: `Channel` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ChannelPersistor` | `DO_CREATE`, `ChannelCreateFailed`, `CHANNEL_CREATED`, `CreatorMembershipCreateFailed`, `DM_CHANNEL_REQUESTED`, `DmChannelWriteFailed` | `DM_CHANNEL_READY`, `DM_CHANNEL_FAILED`, `CHANNEL_CREATED`, `CREATOR_MEMBERSHIP_ADDED`, `ChannelCreateFailed`, `CreatorMembershipCreateFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ChannelPersistor` | `readerRoles` | `[string]` | Which roles can see a new public channel without joining it? |
| `ChannelPersistor` | `workspaceId` | `string` | Which workspace should new channels belong to? |

### `std-chrome`

drives one headless Chrome tab through a composed std-daemon (launch) and std-cdp (transport). CHROME_START creates the profile and download directories (anchored knobs), launches Chrome detached with --headless=new, --remote-debugging-port, --user-data-dir and the extraArgs knob (no --no-sandbox by default: the container organism sets it), connects, creates a target (Target.createTarget about:blank), attaches it with a flat session (Target.attachToTarget), enables Page, Runtime and Accessibility on the session, sets Browser.setDownloadBehavior allow into the download directory with events, and answers CHROME_READY { browser, targetId } (the page target's id, so another CDP client such as std-cdp-profile can attach to the same tab on its own connection). Every page request carries a caller key, runs one at a time (a second one answers PAGE_FAILED busy) and answers on that key. The answers leave from ChromeCalls: one row per caller key opens when Chrome takes the request and sends its answer out, so the answer reaches the viewer whose request opened the row (EXEC-DIST-9); a composer listens for answers on ChromeCalls, never on Chrome. NAVIGATE: Page.navigate, then the session's Page.loadEventFired or the navigation timeout, then location and title; an errorText answers navigation-failed. With the waitFor knob networkIdle it first enables Page.setLifecycleEventsEnabled and answers only after the navigated frame's networkIdle lifecycle event (after load), the evaluation of document.fonts.ready and the settleMs wait, all inside the navigation timeout. ELEMENT_SHOT is DOM.getDocument, DOM.querySelector, DOM.scrollIntoViewIfNeeded, the elementSettleMs wait, DOM.getBoxModel, Page.getLayoutMetrics and a clipped Page.captureScreenshot (the margin knob elementMargin clamped inside the content), answering the image with its clip and the element box relative to the clip; no match answers element-missing, no box or size element-hidden. PRELOAD is Page.addScriptToEvaluateOnNewDocument, of a file under scriptDir or, with PRELOAD_SOURCE, of source text. TEXT, LINKS, FOCUSED and MEASURE are Runtime.evaluate of measuring-only expressions held in knobs; LINKS and CLICK share one element list. CLICK clicks and, after clickSettleMs, reports navigated (location changed or main-frame Page.frameNavigated). KEY sends Input.dispatchKeyEvent keyDown and keyUp from the keys table. TYPE inserts text into the focused element with Input.insertText (a caller clicks the field first, as a person does). CLEAR_STORAGE clears one origin's cookies and storage. VIEWPORT is Emulation.setDeviceMetricsOverride with page zoom for textZoom. SCREENSHOT is Page.captureScreenshot (base64 to bytes); AX_TREE is Accessibility.getFullAXTree. DOWNLOAD clicks as CLICK does and waits for Browser.downloadWillBegin and downloadProgress completed; the path is the filePath of the completed event. PRINT_PDF with html navigates about:blank, sets the document content from Page.getFrameTree and prints with Page.printToPDF; with an absolute path it navigates to file:// plus the path, waits for load and prints; exactly one of html and path. INJECT reads the script file (a path relative to the scriptDir knob; an absolute path or one that climbs out with .. answers PAGE_FAILED bad-script) and evaluates it. CHROME_STOP closes the target, disconnects and stops the browser it started (a browser that was already listening is left running, unless the closeReused knob is on: then Browser.close ends it, so a browser an earlier run of the program left on the port does not stay behind). With the startOnNavigate knob, a PAGE_NAVIGATE or PAGE_PRINT_PDF while stopped starts the browser and is held until it is ready, then runs (a start that fails answers it PAGE_FAILED start-failed); every other page request while stopped still answers not-started, since it reads a page a stopped browser no longer has. With the ChromeIdle idleStopMs knob above 0, the browser stops once it has answered nothing for that long while ready (the composed std-delay under the key idle, re-armed by every answer), and answers CHROME_STOPPED. The composer grants exec for the Chrome binary, net 127.0.0.1 on the port, fs create, read and write on the profile directory, fs create and read on the download directory and fs read on the scriptDir directory, and sets ChromeDaemon commands (default the ORB_CHROME environment variable), readyPort and the CdpHttp and CdpWs port when it changes port.

```clojure
uses Chrome from "std/behaviors/std-chrome"
```

Entity: `ChromeTab` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ChromeDaemon` | `DAEMON_STOP`, `DAEMON_START`, `DAEMON_PROBE`, `DAEMON_PORT_UP`, `DAEMON_PORT_DOWN`, `DAEMON_SPAWN_NEXT`, `DAEMON_SPAWNED`, `DAEMON_SPAWN_FAILED`, `DAEMON_POLL`, `DAEMON_HOST_FAILED`, `DAEMON_KILLED` | `DAEMON_READY`, `DAEMON_FAILED`, `DAEMON_STOPPED`, `DAEMON_PROBE`, `DAEMON_POLL`, `DAEMON_SPAWN_NEXT`, `DAEMON_PORT_UP`, `DAEMON_PORT_DOWN`, `DAEMON_SPAWNED`, `DAEMON_SPAWN_FAILED`, `DAEMON_KILLED`, `DAEMON_HOST_FAILED` |
| `Cdp` | `CDP_CONNECT`, `CDP_COMMAND`, `CDP_DISCONNECT`, `CDP_DRAIN`, `CDP_TIMEOUT`, `CDP_WS_OPENED`, `CDP_WS_MESSAGE`, `CDP_WS_CLOSED`, `CDP_WS_FAILED`, `CDP_VERSION`, `CDP_CONNECT_FAILED`, `CDP_PROBED` | `CDP_CONNECTED`, `CDP_REPLY`, `CDP_ERROR`, `CDP_EVENT`, `CDP_DISCONNECTED`, `CDP_FAILED`, `CDP_STRAY`, `CDP_HTTP_SEND`, `CDP_WS_OPEN`, `CDP_WS_SEND`, `CDP_WS_CLOSE`, `CDP_TIMER_ARM`, `CDP_TIMER_CANCEL`, `CDP_PROBED`, `CDP_CONNECT_FAILED`, `CDP_DRAIN` |
| `CdpHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CdpWs` | `WC_SOCK_CLOSED`, `WC_IO_FAILED`, `WC_SENT`, `WC_READ`, `WC_MASKED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WS_CLOSE`, `WS_SEND`, `WS_OPEN`, `WC_CONNECTED`, `WC_WANT`, `WC_ADVANCE`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` | `WS_OPENED`, `WS_MESSAGE`, `WS_CLOSED`, `WS_FAILED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WC_MASKED`, `WC_CONNECTED`, `WC_SENT`, `WC_READ`, `WC_IO_FAILED`, `WC_SOCK_CLOSED`, `WC_ADVANCE`, `WC_WANT`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` |
| `CdpDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ChromeDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ChromeIdle` | `CHROME_ANSWERED` | `CHROME_IDLE_ARM` |
| `Chrome` | `CHROME_START`, `CHROME_STOP`, `PAGE_NAVIGATE`, `PAGE_TEXT`, `PAGE_LINKS`, `PAGE_CLICK`, `PAGE_KEY`, `PAGE_PRELOAD_SOURCE`, `PAGE_TYPE`, `PAGE_CLEAR_STORAGE`, `PAGE_FOCUSED`, `PAGE_VIEWPORT`, `PAGE_SCREENSHOT`, `PAGE_AX_TREE`, `PAGE_DOWNLOAD`, `PAGE_PRINT_PDF`, `PAGE_INJECT`, `PAGE_MEASURE`, `PAGE_ELEMENT_SHOT`, `PAGE_PRELOAD`, `CHROME_DIR_MADE`, `CHROME_PATH_RESOLVED`, `CHROME_FILE_WROTE`, `CHROME_UNLOCKED`, `CHROME_DAEMON_READY`, `CHROME_CONNECTED`, `CHROME_REPLY`, `CHROME_ERROR`, `CHROME_START_FAILED`, `CHROME_DAEMON_FAILED`, `CHROME_CDP_FAILED`, `CHROME_HOST_FAILED`, `CHROME_TIMER_DUE`, `CHROME_DISCONNECTED`, `CHROME_FAIL`, `CHROME_EVENT`, `CHROME_DL_PROGRESS`, `CHROME_FILE_READ`, `CHROME_DAEMON_STOPPED` | `PAGE_CALL_OPENED`, `CHROME_READY`, `CHROME_FAILED`, `PAGE_LOADED`, `PAGE_TEXT_READ`, `PAGE_LINKS_READ`, `PAGE_CLICKED`, `PAGE_KEY_SENT`, `PAGE_TYPED`, `PAGE_STORAGE_CLEARED`, `PAGE_FOCUS_READ`, `PAGE_VIEWPORT_SET`, `PAGE_SCREENSHOT_TAKEN`, `PAGE_AX_TREE_READ`, `PAGE_DOWNLOADED`, `PAGE_PDF_PRINTED`, `PAGE_ELEMENT_SHOT_TAKEN`, `PAGE_PRELOADED`, `PAGE_INJECTED`, `PAGE_MEASURED`, `PAGE_FAILED`, `CHROME_STOPPED`, `CHROME_START`, `CHROME_STOP`, `PAGE_NAVIGATE`, `PAGE_PRINT_PDF`, `CHROME_START_FAILED`, `CHROME_FAIL`, `CHROME_DL_PROGRESS`, `CHROME_DIR_MADE`, `CHROME_PATH_RESOLVED`, `CHROME_FILE_WROTE`, `CHROME_UNLOCKED`, `CHROME_FILE_READ`, `CHROME_HOST_FAILED`, `CHROME_TIMER_ARM`, `CHROME_TIMER_CANCEL`, `DAEMON_START`, `DAEMON_STOP`, `CDP_CONNECT`, `CDP_DISCONNECT`, `CDP_COMMAND` |
| `ChromeCalls` | `CALL_OPENED`, `CALL_LOADED`, `CALL_TEXT_READ`, `CALL_LINKS_READ`, `CALL_CLICKED`, `CALL_KEY_SENT`, `CALL_TYPED`, `CALL_STORAGE_CLEARED`, `CALL_FOCUS_READ`, `CALL_VIEWPORT_SET`, `CALL_SCREENSHOT_TAKEN`, `CALL_AX_TREE_READ`, `CALL_DOWNLOADED`, `CALL_PDF_PRINTED`, `CALL_ELEMENT_SHOT_TAKEN`, `CALL_PRELOADED`, `CALL_INJECTED`, `CALL_MEASURED`, `CALL_FAILED` | `PAGE_LOADED`, `PAGE_TEXT_READ`, `PAGE_LINKS_READ`, `PAGE_CLICKED`, `PAGE_KEY_SENT`, `PAGE_TYPED`, `PAGE_STORAGE_CLEARED`, `PAGE_FOCUS_READ`, `PAGE_VIEWPORT_SET`, `PAGE_SCREENSHOT_TAKEN`, `PAGE_AX_TREE_READ`, `PAGE_DOWNLOADED`, `PAGE_PDF_PRINTED`, `PAGE_ELEMENT_SHOT_TAKEN`, `PAGE_PRELOADED`, `PAGE_INJECTED`, `PAGE_MEASURED`, `PAGE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ChromeDaemon` | `commands` | `[std-daemon::DaemonCommand]` | Commands |
| `ChromeDaemon` | `cwd` | `string` | Working directory |
| `ChromeDaemon` | `inheritEnv` | `[string]` | Host variables inherited |
| `ChromeDaemon` | `pollMs` | `number` | Poll interval |
| `ChromeDaemon` | `priority` | `string` | Scheduling priority |
| `ChromeDaemon` | `readyHost` | `string` | Ready host |
| `ChromeDaemon` | `readyPort` | `number` | Ready port |
| `ChromeDaemon` | `readyTimeoutMs` | `number` | Ready timeout |
| `Cdp` | `timeoutMs` | `number` | Command timeout (ms) |
| `CdpHttp` | `alpn` | `[string]` | ALPN |
| `CdpHttp` | `bodyMethods` | `[string]` | Body methods |
| `CdpHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CdpHttp` | `credential` | `secret` | Credential |
| `CdpHttp` | `credentialEncode` | `string` | Credential encode |
| `CdpHttp` | `credentialHeader` | `string` | Credential header |
| `CdpHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CdpHttp` | `credentialIn` | `string` | Credential placement |
| `CdpHttp` | `credentialName` | `string` | Credential name |
| `CdpHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CdpHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CdpHttp` | `credentialScope` | `string` | Credential scope |
| `CdpHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CdpHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CdpHttp` | `hexDigits` | `string` | Hex digits |
| `CdpHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CdpHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CdpHttp` | `lengthPattern` | `string` | Content length |
| `CdpHttp` | `maxBody` | `number` | Largest body |
| `CdpHttp` | `maxHead` | `number` | Largest head |
| `CdpHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CdpHttp` | `pool` | `string` | Connection pool |
| `CdpHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CdpHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CdpHttp` | `recvBytes` | `number` | Read size |
| `CdpHttp` | `serverName` | `string` | Server name |
| `CdpHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CdpHttp` | `statusLinePattern` | `string` | Status line |
| `CdpHttp` | `stepOwner` | `string` |  |
| `CdpHttp` | `streams` | `[string]` | Streams |
| `CdpHttp` | `targetPattern` | `string` | Target |
| `CdpHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CdpHttp` | `tokenPattern` | `string` | Token |
| `CdpHttp` | `valuePattern` | `string` | Header value |
| `CdpWs` | `acceptGuid` | `string` | Accept GUID |
| `CdpWs` | `alpn` | `[string]` | ALPN |
| `CdpWs` | `dynamicHost` | `boolean` | Dynamic host |
| `CdpWs` | `host` | `string` | Host |
| `CdpWs` | `hostPattern` | `string` | Host |
| `CdpWs` | `maxHead` | `number` | Largest head |
| `CdpWs` | `maxMessage` | `number` | Largest message |
| `CdpWs` | `pathPattern` | `string` | Path |
| `CdpWs` | `port` | `number` | Port |
| `CdpWs` | `recvBytes` | `number` | Read size |
| `CdpWs` | `reservedHeaders` | `[string]` | Reserved headers |
| `CdpWs` | `serverName` | `string` | Server name |
| `CdpWs` | `statusLinePattern` | `string` | Status line |
| `CdpWs` | `tls` | `boolean` | TLS |
| `CdpWs` | `tokenPattern` | `string` | Token |
| `CdpWs` | `valuePattern` | `string` | Header value |
| `CdpDelay` | `delayMs` | `number` | Delay (ms) |
| `ChromeDelay` | `delayMs` | `number` | Delay (ms) |
| `ChromeIdle` | `idleStopMs` | `number` | Idle stop (ms) |
| `Chrome` | `clickScript` | `string` | Click function |
| `Chrome` | `clickSettleMs` | `number` | Click settle (ms) |
| `Chrome` | `closeReused` | `boolean` | Close a browser left on the port |
| `Chrome` | `downloadDir` | `ChromePath` | Download directory |
| `Chrome` | `downloadExtensions` | `[string]` | Download extensions |
| `Chrome` | `downloadTimeoutMs` | `number` | Download timeout (ms) |
| `Chrome` | `elementMargin` | `number` | Element margin |
| `Chrome` | `elementSelector` | `string` | Clickable elements |
| `Chrome` | `elementSettleMs` | `number` | Element settle (ms) |
| `Chrome` | `extraArgs` | `[string]` | Extra Chrome arguments |
| `Chrome` | `focusScript` | `string` | Focus function |
| `Chrome` | `fontsScript` | `string` | Fonts-ready expression |
| `Chrome` | `gpu` | `boolean` | Leave the GPU on |
| `Chrome` | `implicitRoles` | `Map<string,string>` | Implicit roles |
| `Chrome` | `infoScript` | `string` | Location expression |
| `Chrome` | `keyNavigationWaitMs` | `number` | Key navigation wait (ms) |
| `Chrome` | `keys` | `Map<string,ChromeKey>` | Key table |
| `Chrome` | `linksScript` | `string` | Links function |
| `Chrome` | `navigationTimeoutMs` | `number` | Navigation timeout (ms) |
| `Chrome` | `port` | `number` | Debugging port |
| `Chrome` | `preferences` | `string` | Chrome preferences |
| `Chrome` | `preferencesDir` | `ChromePath` | Preferences directory |
| `Chrome` | `preferencesFile` | `ChromePath` | Preferences file |
| `Chrome` | `pressScript` | `string` | Press function |
| `Chrome` | `profileDir` | `ChromePath` | Profile directory |
| `Chrome` | `profileLockFile` | `ChromePath` | Profile lock file |
| `Chrome` | `scriptDir` | `string` | Script directory |
| `Chrome` | `settleMs` | `number` | Settle wait (ms) |
| `Chrome` | `startOnNavigate` | `boolean` | Start on navigate |
| `Chrome` | `textScript` | `string` | Text expression |
| `Chrome` | `transparentBackground` | `boolean` | Transparent background |
| `Chrome` | `waitFor` | `string` | Navigation settle mode |
| `Chrome` | `windowHeight` | `number` | Window height |
| `Chrome` | `windowWidth` | `number` | Window width |

### `std-code-scan`

read one QR code or barcode through the device camera. SCAN_CODE { facing, formats } asks the host (browser/scan-code) to scan with the front (user) or back (environment) camera for the listed formats; the answer arrives flat as CODE_SCANNED { text, format }, SCAN_FAILED { error, kind: unavailable, denied or failed } or SCAN_CANCELLED when the person closes the camera without a code. A host with no detector answers SCAN_FAILED unavailable. Client work: the trait holds only its own busy flag.

```clojure
uses CodeScan from "std/behaviors/std-code-scan"
```

Entity: `CodeScanRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CodeScan` | `SCAN_CODE`, `CODE_SCANNED`, `SCAN_FAILED`, `SCAN_CANCELLED` | `CODE_SCANNED`, `SCAN_FAILED`, `SCAN_CANCELLED` |

### `std-conversation`

the generic data mechanism of a chat conversation: the persisted message row and the coordinator that writes it. MessagePersistor owns every write to a conversation's messages: DO_CREATE persists a signed-in viewer's message stamped with their id and name and announces MESSAGE_SAVED, then MEMBERS_MENTIONED when the message mentions people, and answers a signed-out viewer's send with MESSAGE_SAVE_FAILED (code denied) without writing; DO_DELETE removes a message (MESSAGE_DELETED); DO_PIN persists the pinned flag (MESSAGE_PINNED); DO_REACT persists the reaction set and its display roll-up and announces MESSAGE_REACTED with the reactor's emoji. Each persist failure surfaces as an error notification and its own failure event. The atom renders nothing and never reads: a consumer rebinds MessagePersistor onto its own message entity (the field names here are the contract) and listens its composer, viewer and reactor events into the DO_* inputs. With `stampTime` on, a created message also carries the dispatch's time in `timestamp`, so a conversation can be ordered and timed by it. ReadMarker owns the read state: MARK_READ { channel, channelName?, isDirect? } upserts the signed-in viewer's own ConversationMember row (id `<channel>:<viewer>`) with `lastReadAt` now and `unreadCount` 0 (and, when given, the conversation's name and kind, so a first read creates a complete membership) and announces READ_MARKED, which reaches every open window as a persist; a message is unread for a member when it is newer than their `lastReadAt` and someone else sent it, and read by everyone once every other member's `lastReadAt` has passed it, so unread counts and read receipts are derived from one fact and no write fans out per message. An anonymous viewer marks nothing. DirectMessageOpener: OPEN_DM { id, name } opens the direct message with a person, a conversation whose id is derived from its two people (dm-<lower id>-<higher id>, the same from either side), by upserting both memberships (each named for the other person, isDirect) and announcing DM_OPENED { channel, name, peer } once both are written. MemberAdder: ADD_MEMBER { channel, channelName, id, name } upserts that person's membership (MEMBER_ADDED); with isDirect true it writes nothing and announces DIRECT_MEMBER_ADD_REQUESTED { channel, channelName, id, name, isPrivate } for the conversation's owner to create the group of the participants instead. MemberRemover: REMOVE_MEMBER { id, channel, member } deletes that membership row (MEMBER_REMOVED), for removing a person or leaving. TokenMessagePersistor posts for a person with no account who holds a token: POST_BY_TOKEN { token, content, channel, threadRootId, once } asks the composed std-opaque-token resolver for the token's holder (TOKEN_POST_RESOLVE out, TOKEN_POST_HOLDER or TOKEN_POST_NO_HOLDER back), and writes the message with that holder's id and name as its sender and announces TOKEN_POST_SAVED, so a caller can never name the sender; with once the row's id is the thread and the holder, so a holder posts at most one message under a thread (a vote), and a second is refused as repeat (TOKEN_POST_REFUSED). ReactionToggle: REACT { id, emoji, reactions } toggles the viewer's emoji in the message's current "emoji:userId" entries (taking it back when already there) and emits REACT_REQUESTED { id, emoji, reactions, reactionSummary } for DO_REACT, the summary rolling each emoji up with its count. ThreadRollup: REPLY_SAVED { threadRootId } (wire MESSAGE_SAVED) recounts the thread's replies and writes replyCount and repliers (each name once) on its first message (THREAD_UPDATED); a channel message recounts nothing.

```clojure
uses Conversation from "std/behaviors/std-conversation"
```

Entity: `ConversationMessage` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MessagePersistor` | `DO_CREATE`, `DO_DELETE`, `DO_PIN`, `DO_REACT`, `ChatMessageReacted`, `MESSAGE_SAVED`, `ChatMessageSaveFailed`, `ChatMessageDeleteFailed`, `ChatMessagePinFailed`, `ChatMessageReactFailed` | `MESSAGE_SAVE_FAILED`, `MESSAGE_SAVED`, `MEMBERS_MENTIONED`, `MESSAGE_DELETED`, `MESSAGE_PINNED`, `MESSAGE_REACTED`, `ChatMessageReacted`, `ChatMessageReactFailed`, `ChatMessageSaveFailed`, `ChatMessageDeleteFailed`, `ChatMessagePinFailed` |
| `MessageOutbox` | `OUTBOX_SEND`, `OUTBOX_STAGE`, `OUTBOX_STAGE_ALL`, `OUTBOX_UPLOAD_FAILED`, `OUTBOX_UPLOAD_NEXT`, `OUTBOX_NEXT`, `MESSAGE_SAVED`, `MESSAGE_SAVE_FAILED`, `OUTBOX_RETRY`, `OUTBOX_SETTLE` | `OUTBOX_WRITE`, `OUTBOX_CHANGED`, `OUTBOX_UPLOAD`, `OUTBOX_UPLOAD_NEXT`, `OUTBOX_NEXT` |
| `ReadMarker` | `MARK_READ`, `READ_MARK_MISSED`, `READ_MEMBER_FOUND`, `READ_MARK_FAILED` | `READ_MARKED`, `READ_MARK_FAILED`, `READ_MARK_MISSED`, `READ_MEMBER_FOUND` |
| `DirectMessageOpener` | `OPEN_DM`, `DM_CHANNEL_READY`, `DM_CHANNEL_FAILED`, `DM_SELF_JOINED`, `DM_PEER_JOINED`, `DM_OPEN_FAILED` | `DM_OPENED`, `DM_SELF_JOINED`, `DM_PEER_JOINED`, `DM_OPEN_FAILED`, `DM_CHANNEL_REQUESTED` |
| `MemberAdder` | `ADD_MEMBER`, `MEMBER_ADDED`, `MEMBER_ADD_FAILED` | `MEMBER_ADDED`, `DIRECT_MEMBER_ADD_REQUESTED`, `MEMBER_ADD_FAILED` |
| `MemberRemover` | `REMOVE_MEMBER`, `MEMBER_REMOVE_FAILED` | `MEMBER_REMOVED`, `MEMBER_REMOVE_FAILED` |
| `ThreadRollup` | `REPLY_SAVED`, `ThreadRepliesLoaded`, `THREAD_ROLLUP_FAILED` | `THREAD_UPDATED`, `ThreadRepliesLoaded`, `THREAD_ROLLUP_ERROR`, `THREAD_ROLLUP_FAILED` |
| `ReactionToggle` | `REACT` | `REACT_REQUESTED` |
| `TokenMessagePersistor` | `POST_BY_TOKEN`, `TOKEN_POST_SAVED`, `TOKEN_POST_NOT_SAVED`, `TOKEN_POST_HOLDER`, `TOKEN_POST_NO_HOLDER` | `TOKEN_POST_SAVED`, `TOKEN_POST_REFUSED`, `TOKEN_POST_RESOLVE`, `TOKEN_POST_NOT_SAVED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MessagePersistor` | `announceFailure` | `boolean` | Announce a failed send |
| `MessagePersistor` | `stampTime` | `boolean` | Stamp each new message with the time |
| `MessageOutbox` | `sendTimeoutMs` | `number` | Send timeout |
| `MessageOutbox` | `uploadTimeoutMs` | `number` | Upload timeout |
| `DirectMessageOpener` | `channelFirst` | `boolean` | Write the conversation row first |
| `ThreadRollup` | `maxReplies` | `number` | Most replies a thread counts |
| `TokenMessagePersistor` | `holderEntity` | `entity` | Token holder rows |
| `TokenMessagePersistor` | `holderNameField` | `string` | Holder name field |
| `TokenMessagePersistor` | `messageEntity` | `entity` | Message rows |
| `TokenMessagePersistor` | `stampTime` | `boolean` | Stamp each post with the time |

### `std-email`

transactional email through SendGrid or Resend over the composed std-http-client. EMAIL_SEND sends one message through the vendor the `vendor` knob names and answers EMAIL_SENT { key?, id?, status } or EMAIL_SEND_FAILED { key?, code?, message }; an optional key on EMAIL_SEND is echoed on its answer so a caller with several sends can tell them apart (it rides the vendor request's wire key as <vendor>:<key>; absent, the answers carry no key). Optional attachments (filename, contentType, bytes content) ride the vendor request as base64. Credentials are the SENDGRID_API_KEY / RESEND_API_KEY names, resolved by the host.

```clojure
uses Email from "std/behaviors/std-email"
```

Entity: `EmailDelivery` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `EmailSender` | `EMAIL_SEND`, `EMAIL_SENDGRID_REPLIED`, `EMAIL_SENDGRID_FAILED`, `EMAIL_RESEND_REPLIED`, `EMAIL_RESEND_FAILED` | `EMAIL_SENT`, `EMAIL_SEND_FAILED`, `EMAIL_SENDGRID_HTTP_SEND`, `EMAIL_RESEND_HTTP_SEND` |
| `EmailSendgridHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `EmailSendgridHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `EmailResendHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `EmailResendHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `EmailTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `EmailSender` | `fromEmail` | `string` | Default sender |
| `EmailSender` | `statusText` | `Map<string,string>` | Status reasons |
| `EmailSender` | `vendor` | `string` | Email vendor |
| `EmailSendgridHttp` | `alpn` | `[string]` | ALPN |
| `EmailSendgridHttp` | `bodyMethods` | `[string]` | Body methods |
| `EmailSendgridHttp` | `chunkSizePattern` | `string` | Chunk size |
| `EmailSendgridHttp` | `credential` | `secret` | Credential |
| `EmailSendgridHttp` | `credentialEncode` | `string` | Credential encode |
| `EmailSendgridHttp` | `credentialHeader` | `string` | Credential header |
| `EmailSendgridHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `EmailSendgridHttp` | `credentialIn` | `string` | Credential placement |
| `EmailSendgridHttp` | `credentialName` | `string` | Credential name |
| `EmailSendgridHttp` | `credentialOptional` | `boolean` | Credential optional |
| `EmailSendgridHttp` | `credentialPrefix` | `string` | Credential prefix |
| `EmailSendgridHttp` | `credentialScope` | `string` | Credential scope |
| `EmailSendgridHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `EmailSendgridHttp` | `framingHeaders` | `[string]` | Framing headers |
| `EmailSendgridHttp` | `hexDigits` | `string` | Hex digits |
| `EmailSendgridHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `EmailSendgridHttp` | `keepAlive` | `boolean` | Keep the connection |
| `EmailSendgridHttp` | `lengthPattern` | `string` | Content length |
| `EmailSendgridHttp` | `maxBody` | `number` | Largest body |
| `EmailSendgridHttp` | `maxHead` | `number` | Largest head |
| `EmailSendgridHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `EmailSendgridHttp` | `pool` | `string` | Connection pool |
| `EmailSendgridHttp` | `poolUses` | `number` | Calls per pooled socket |
| `EmailSendgridHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `EmailSendgridHttp` | `recvBytes` | `number` | Read size |
| `EmailSendgridHttp` | `serverName` | `string` | Server name |
| `EmailSendgridHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `EmailSendgridHttp` | `statusLinePattern` | `string` | Status line |
| `EmailSendgridHttp` | `stepOwner` | `string` |  |
| `EmailSendgridHttp` | `streams` | `[string]` | Streams |
| `EmailSendgridHttp` | `targetPattern` | `string` | Target |
| `EmailSendgridHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `EmailSendgridHttp` | `tokenPattern` | `string` | Token |
| `EmailSendgridHttp` | `valuePattern` | `string` | Header value |
| `EmailResendHttp` | `alpn` | `[string]` | ALPN |
| `EmailResendHttp` | `bodyMethods` | `[string]` | Body methods |
| `EmailResendHttp` | `chunkSizePattern` | `string` | Chunk size |
| `EmailResendHttp` | `credential` | `secret` | Credential |
| `EmailResendHttp` | `credentialEncode` | `string` | Credential encode |
| `EmailResendHttp` | `credentialHeader` | `string` | Credential header |
| `EmailResendHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `EmailResendHttp` | `credentialIn` | `string` | Credential placement |
| `EmailResendHttp` | `credentialName` | `string` | Credential name |
| `EmailResendHttp` | `credentialOptional` | `boolean` | Credential optional |
| `EmailResendHttp` | `credentialPrefix` | `string` | Credential prefix |
| `EmailResendHttp` | `credentialScope` | `string` | Credential scope |
| `EmailResendHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `EmailResendHttp` | `framingHeaders` | `[string]` | Framing headers |
| `EmailResendHttp` | `hexDigits` | `string` | Hex digits |
| `EmailResendHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `EmailResendHttp` | `keepAlive` | `boolean` | Keep the connection |
| `EmailResendHttp` | `lengthPattern` | `string` | Content length |
| `EmailResendHttp` | `maxBody` | `number` | Largest body |
| `EmailResendHttp` | `maxHead` | `number` | Largest head |
| `EmailResendHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `EmailResendHttp` | `pool` | `string` | Connection pool |
| `EmailResendHttp` | `poolUses` | `number` | Calls per pooled socket |
| `EmailResendHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `EmailResendHttp` | `recvBytes` | `number` | Read size |
| `EmailResendHttp` | `serverName` | `string` | Server name |
| `EmailResendHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `EmailResendHttp` | `statusLinePattern` | `string` | Status line |
| `EmailResendHttp` | `stepOwner` | `string` |  |
| `EmailResendHttp` | `streams` | `[string]` | Streams |
| `EmailResendHttp` | `targetPattern` | `string` | Target |
| `EmailResendHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `EmailResendHttp` | `tokenPattern` | `string` | Token |
| `EmailResendHttp` | `valuePattern` | `string` | Header value |
| `EmailTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `EmailTimeout` | `stepOwner` | `string` |  |
| `EmailTimeout` | `timeoutMs` | `number` | Deadline (ms) |

### `std-esign`

e-signature through the DocuSign eSignature REST API. ESIGN_SEND_ENVELOPE sends a document to one signer, ESIGN_GET_ENVELOPE_STATUS polls an envelope, ESIGN_DOWNLOAD_DOCUMENT fetches the combined signed PDF as base64. Each action answers with its result event, or its failure event ({code, message}) when DocuSign refuses (non-2xx), is unavailable (5xx) or cannot be reached.

```clojure
uses Esign from "std/behaviors/std-esign"
```

Entity: `EsignEnvelope` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `EsignHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `EsignHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `EsignTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `EsignClient` | `ESIGN_SEND_ENVELOPE`, `ESIGN_SEND_ENVELOPE_REPLIED`, `ESIGN_SEND_ENVELOPE_UNREACHED`, `ESIGN_GET_ENVELOPE_STATUS`, `ESIGN_GET_ENVELOPE_STATUS_REPLIED`, `ESIGN_GET_ENVELOPE_STATUS_UNREACHED`, `ESIGN_DOWNLOAD_DOCUMENT`, `ESIGN_DOWNLOAD_DOCUMENT_REPLIED`, `ESIGN_DOWNLOAD_DOCUMENT_UNREACHED` | `ESIGN_HTTP_SEND`, `ESIGN_ENVELOPE_SENT`, `ESIGN_ENVELOPE_STATUS`, `ESIGN_DOCUMENT_DOWNLOADED`, `ESIGN_SEND_ENVELOPE_FAILED`, `ESIGN_GET_ENVELOPE_STATUS_FAILED`, `ESIGN_DOWNLOAD_DOCUMENT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `EsignHttp` | `alpn` | `[string]` | ALPN |
| `EsignHttp` | `bodyMethods` | `[string]` | Body methods |
| `EsignHttp` | `chunkSizePattern` | `string` | Chunk size |
| `EsignHttp` | `credential` | `secret` | Credential |
| `EsignHttp` | `credentialEncode` | `string` | Credential encode |
| `EsignHttp` | `credentialHeader` | `string` | Credential header |
| `EsignHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `EsignHttp` | `credentialIn` | `string` | Credential placement |
| `EsignHttp` | `credentialName` | `string` | Credential name |
| `EsignHttp` | `credentialOptional` | `boolean` | Credential optional |
| `EsignHttp` | `credentialPrefix` | `string` | Credential prefix |
| `EsignHttp` | `credentialScope` | `string` | Credential scope |
| `EsignHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `EsignHttp` | `framingHeaders` | `[string]` | Framing headers |
| `EsignHttp` | `hexDigits` | `string` | Hex digits |
| `EsignHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `EsignHttp` | `keepAlive` | `boolean` | Keep the connection |
| `EsignHttp` | `lengthPattern` | `string` | Content length |
| `EsignHttp` | `maxBody` | `number` | Largest body |
| `EsignHttp` | `maxHead` | `number` | Largest head |
| `EsignHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `EsignHttp` | `pool` | `string` | Connection pool |
| `EsignHttp` | `poolUses` | `number` | Calls per pooled socket |
| `EsignHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `EsignHttp` | `recvBytes` | `number` | Read size |
| `EsignHttp` | `serverName` | `string` | Server name |
| `EsignHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `EsignHttp` | `statusLinePattern` | `string` | Status line |
| `EsignHttp` | `stepOwner` | `string` |  |
| `EsignHttp` | `streams` | `[string]` | Streams |
| `EsignHttp` | `targetPattern` | `string` | Target |
| `EsignHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `EsignHttp` | `tokenPattern` | `string` | Token |
| `EsignHttp` | `valuePattern` | `string` | Header value |
| `EsignTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `EsignTimeout` | `stepOwner` | `string` |  |
| `EsignTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `EsignClient` | `basePath` | `string` | Account path |
| `EsignClient` | `origin` | `url` | DocuSign API origin |

### `std-github`

the GitHub REST API (api.github.com) as one atom: open a pull request, list a pull request's review comments, list and read issues, open an issue, read a file at a ref, list commits, list a repository's workflow runs and a run's jobs, read an organization's or user's monthly billing usage, and run a GraphQL query (answered as the reply text; its failure carries the HTTP status, 0 when unreachable). Requests are authenticated with the GitHub token knob and carry the 2022-11-28 API version. A non-2xx reply answers the action's failure event with GitHub's code (RATE_LIMIT_ERROR for 429, AUTH_ERROR for 401/403, SERVICE_ERROR otherwise) and message; an unreachable API answers NETWORK_ERROR. The git CLI actions (clone, branch, commit, push) are local processes, not HTTP, and are not part of this atom.

```clojure
uses Github from "std/behaviors/std-github"
```

Entity: `GithubCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GithubHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `GithubHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `GithubTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `GithubClient` | `GITHUB_CREATE_PR`, `GITHUB_CREATE_PR_REPLIED`, `GITHUB_CREATE_PR_UNREACHABLE`, `GITHUB_GET_PR_COMMENTS`, `GITHUB_GET_PR_COMMENTS_REPLIED`, `GITHUB_GET_PR_COMMENTS_UNREACHABLE`, `GITHUB_LIST_ISSUES`, `GITHUB_LIST_ISSUES_REPLIED`, `GITHUB_LIST_ISSUES_UNREACHABLE`, `GITHUB_GET_ISSUE`, `GITHUB_GET_ISSUE_REPLIED`, `GITHUB_GET_ISSUE_UNREACHABLE`, `GITHUB_GET_ISSUE_COMMENTS_REPLIED`, `GITHUB_GET_ISSUE_COMMENTS_UNREACHABLE`, `GITHUB_GET_FILE`, `GITHUB_GET_FILE_REPLIED`, `GITHUB_GET_FILE_UNREACHABLE`, `GITHUB_LIST_COMMITS`, `GITHUB_LIST_COMMITS_REPLIED`, `GITHUB_LIST_COMMITS_UNREACHABLE`, `GITHUB_CREATE_ISSUE`, `GITHUB_CREATE_ISSUE_REPLIED`, `GITHUB_CREATE_ISSUE_UNREACHABLE`, `GITHUB_GRAPHQL`, `GITHUB_GRAPHQL_REPLIED`, `GITHUB_GRAPHQL_UNREACHABLE`, `GITHUB_LIST_RUNNERS`, `GITHUB_LIST_RUNNERS_REPLIED`, `GITHUB_LIST_RUNNERS_UNREACHABLE`, `GITHUB_LIST_RUNS`, `GITHUB_LIST_RUNS_REPLIED`, `GITHUB_LIST_RUNS_UNREACHABLE`, `GITHUB_LIST_RUN_JOBS`, `GITHUB_LIST_RUN_JOBS_REPLIED`, `GITHUB_LIST_RUN_JOBS_UNREACHABLE`, `GITHUB_BILLING_USAGE`, `GITHUB_BILLING_USAGE_REPLIED`, `GITHUB_BILLING_USAGE_UNREACHABLE` | `GITHUB_HTTP_SEND`, `GITHUB_BILLING_USAGE_ANSWERED`, `GITHUB_BILLING_USAGE_FAILED`, `GITHUB_GRAPHQL_ANSWERED`, `GITHUB_GRAPHQL_FAILED`, `GITHUB_RUNNERS`, `GITHUB_LIST_RUNNERS_FAILED`, `GITHUB_RUNS`, `GITHUB_LIST_RUNS_FAILED`, `GITHUB_RUN_JOBS`, `GITHUB_LIST_RUN_JOBS_FAILED`, `GITHUB_PR_CREATED`, `GITHUB_CREATE_PR_FAILED`, `GITHUB_PR_COMMENTS`, `GITHUB_GET_PR_COMMENTS_FAILED`, `GITHUB_ISSUES`, `GITHUB_LIST_ISSUES_FAILED`, `GITHUB_ISSUE`, `GITHUB_GET_ISSUE_FAILED`, `GITHUB_FILE`, `GITHUB_GET_FILE_FAILED`, `GITHUB_COMMITS`, `GITHUB_LIST_COMMITS_FAILED`, `GITHUB_ISSUE_CREATED`, `GITHUB_CREATE_ISSUE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GithubHttp` | `alpn` | `[string]` | ALPN |
| `GithubHttp` | `bodyMethods` | `[string]` | Body methods |
| `GithubHttp` | `chunkSizePattern` | `string` | Chunk size |
| `GithubHttp` | `credential` | `secret` | Credential |
| `GithubHttp` | `credentialEncode` | `string` | Credential encode |
| `GithubHttp` | `credentialHeader` | `string` | Credential header |
| `GithubHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `GithubHttp` | `credentialIn` | `string` | Credential placement |
| `GithubHttp` | `credentialName` | `string` | Credential name |
| `GithubHttp` | `credentialOptional` | `boolean` | Credential optional |
| `GithubHttp` | `credentialPrefix` | `string` | Credential prefix |
| `GithubHttp` | `credentialScope` | `string` | Credential scope |
| `GithubHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `GithubHttp` | `framingHeaders` | `[string]` | Framing headers |
| `GithubHttp` | `hexDigits` | `string` | Hex digits |
| `GithubHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `GithubHttp` | `keepAlive` | `boolean` | Keep the connection |
| `GithubHttp` | `lengthPattern` | `string` | Content length |
| `GithubHttp` | `maxBody` | `number` | Largest body |
| `GithubHttp` | `maxHead` | `number` | Largest head |
| `GithubHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `GithubHttp` | `pool` | `string` | Connection pool |
| `GithubHttp` | `poolUses` | `number` | Calls per pooled socket |
| `GithubHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `GithubHttp` | `recvBytes` | `number` | Read size |
| `GithubHttp` | `serverName` | `string` | Server name |
| `GithubHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `GithubHttp` | `statusLinePattern` | `string` | Status line |
| `GithubHttp` | `stepOwner` | `string` |  |
| `GithubHttp` | `streams` | `[string]` | Streams |
| `GithubHttp` | `targetPattern` | `string` | Target |
| `GithubHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `GithubHttp` | `tokenPattern` | `string` | Token |
| `GithubHttp` | `valuePattern` | `string` | Header value |
| `GithubTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `GithubTimeout` | `stepOwner` | `string` |  |
| `GithubTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `GithubClient` | `apiVersion` | `string` | API version |
| `GithubClient` | `owner` | `string` | Default repository owner |
| `GithubClient` | `repo` | `string` | Default repository name |
| `GithubClient` | `statusText` | `Map<string,string>` | Status texts |

### `std-github-billing`

this month's GitHub enhanced billing usage for the organizations and users the accounts knob lists, read one after another through std-github (GITHUB_TOKEN; the token needs the user scope for a user and admin:org for an organization). Per account it sums every usage item's gross, net and discount amounts (rounded to cents), and groups them per product (net to 4 places, quantity whole), per SKU (with the SKU's first product and unit, quantity to one place) and per repository, each list sorted by gross, highest first, ties in the order GitHub listed them; netByCategory sums net per cost category, which the unitCategories knob reads from GitHub's declared unit (Minutes compute, GigabyteHours storage, Gigabytes transfer, any other unit other). A missing product, SKU or unit counts as other, (unknown) and empty. An account whose usage cannot be read is available false with GitHub's message as its error. BILLING_LOAD answers BILLING from the cache within cacheTtlMs; BILLING_REFRESH reads afresh; a load asked for during a read is answered by that read. BILLING carries the accounts, the period (YYYY-MM, UTC), the totals and fetchedAt (when the read began).

```clojure
uses GithubBilling from "std/behaviors/std-github-billing"
```

Entity: `GithubBillingBoard` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BillingGithub` | `GITHUB_CREATE_PR`, `GITHUB_CREATE_PR_REPLIED`, `GITHUB_CREATE_PR_UNREACHABLE`, `GITHUB_GET_PR_COMMENTS`, `GITHUB_GET_PR_COMMENTS_REPLIED`, `GITHUB_GET_PR_COMMENTS_UNREACHABLE`, `GITHUB_LIST_ISSUES`, `GITHUB_LIST_ISSUES_REPLIED`, `GITHUB_LIST_ISSUES_UNREACHABLE`, `GITHUB_GET_ISSUE`, `GITHUB_GET_ISSUE_REPLIED`, `GITHUB_GET_ISSUE_UNREACHABLE`, `GITHUB_GET_ISSUE_COMMENTS_REPLIED`, `GITHUB_GET_ISSUE_COMMENTS_UNREACHABLE`, `GITHUB_GET_FILE`, `GITHUB_GET_FILE_REPLIED`, `GITHUB_GET_FILE_UNREACHABLE`, `GITHUB_LIST_COMMITS`, `GITHUB_LIST_COMMITS_REPLIED`, `GITHUB_LIST_COMMITS_UNREACHABLE`, `GITHUB_CREATE_ISSUE`, `GITHUB_CREATE_ISSUE_REPLIED`, `GITHUB_CREATE_ISSUE_UNREACHABLE`, `GITHUB_GRAPHQL`, `GITHUB_GRAPHQL_REPLIED`, `GITHUB_GRAPHQL_UNREACHABLE`, `GITHUB_LIST_RUNNERS`, `GITHUB_LIST_RUNNERS_REPLIED`, `GITHUB_LIST_RUNNERS_UNREACHABLE`, `GITHUB_LIST_RUNS`, `GITHUB_LIST_RUNS_REPLIED`, `GITHUB_LIST_RUNS_UNREACHABLE`, `GITHUB_LIST_RUN_JOBS`, `GITHUB_LIST_RUN_JOBS_REPLIED`, `GITHUB_LIST_RUN_JOBS_UNREACHABLE`, `GITHUB_BILLING_USAGE`, `GITHUB_BILLING_USAGE_REPLIED`, `GITHUB_BILLING_USAGE_UNREACHABLE` | `GITHUB_HTTP_SEND`, `GITHUB_BILLING_USAGE_ANSWERED`, `GITHUB_BILLING_USAGE_FAILED`, `GITHUB_GRAPHQL_ANSWERED`, `GITHUB_GRAPHQL_FAILED`, `GITHUB_RUNNERS`, `GITHUB_LIST_RUNNERS_FAILED`, `GITHUB_RUNS`, `GITHUB_LIST_RUNS_FAILED`, `GITHUB_RUN_JOBS`, `GITHUB_LIST_RUN_JOBS_FAILED`, `GITHUB_PR_CREATED`, `GITHUB_CREATE_PR_FAILED`, `GITHUB_PR_COMMENTS`, `GITHUB_GET_PR_COMMENTS_FAILED`, `GITHUB_ISSUES`, `GITHUB_LIST_ISSUES_FAILED`, `GITHUB_ISSUE`, `GITHUB_GET_ISSUE_FAILED`, `GITHUB_FILE`, `GITHUB_GET_FILE_FAILED`, `GITHUB_COMMITS`, `GITHUB_LIST_COMMITS_FAILED`, `GITHUB_ISSUE_CREATED`, `GITHUB_CREATE_ISSUE_FAILED` |
| `BillingHttp` | `HC_CLOSED`, `BILLING_GH_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `BILLING_GH_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `BILLING_GH_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `BillingTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `GithubBilling` | `BILLING_LOAD`, `BILLING_REFRESH`, `BILLING_NEXT`, `BILLING_USAGE_READ`, `BILLING_MONTH_FAILED`, `BILLING_USAGE_FAILED` | `BILLING`, `BILLING_LOAD`, `BILLING_USAGE`, `BILLING_MONTH_FAILED`, `BILLING_NEXT`, `GITHUB_BILLING_ACCOUNT_OPENED`, `GITHUB_BILLING_SKU_OPENED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BillingGithub` | `apiVersion` | `string` | API version |
| `BillingGithub` | `owner` | `string` | Default repository owner |
| `BillingGithub` | `repo` | `string` | Default repository name |
| `BillingGithub` | `statusText` | `Map<string,string>` | Status texts |
| `BillingHttp` | `alpn` | `[string]` | ALPN |
| `BillingHttp` | `bodyMethods` | `[string]` | Body methods |
| `BillingHttp` | `chunkSizePattern` | `string` | Chunk size |
| `BillingHttp` | `credential` | `secret` | Credential |
| `BillingHttp` | `credentialEncode` | `string` | Credential encode |
| `BillingHttp` | `credentialHeader` | `string` | Credential header |
| `BillingHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `BillingHttp` | `credentialIn` | `string` | Credential placement |
| `BillingHttp` | `credentialName` | `string` | Credential name |
| `BillingHttp` | `credentialOptional` | `boolean` | Credential optional |
| `BillingHttp` | `credentialPrefix` | `string` | Credential prefix |
| `BillingHttp` | `credentialScope` | `string` | Credential scope |
| `BillingHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `BillingHttp` | `framingHeaders` | `[string]` | Framing headers |
| `BillingHttp` | `hexDigits` | `string` | Hex digits |
| `BillingHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `BillingHttp` | `keepAlive` | `boolean` | Keep the connection |
| `BillingHttp` | `lengthPattern` | `string` | Content length |
| `BillingHttp` | `maxBody` | `number` | Largest body |
| `BillingHttp` | `maxHead` | `number` | Largest head |
| `BillingHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `BillingHttp` | `pool` | `string` | Connection pool |
| `BillingHttp` | `poolUses` | `number` | Calls per pooled socket |
| `BillingHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `BillingHttp` | `recvBytes` | `number` | Read size |
| `BillingHttp` | `serverName` | `string` | Server name |
| `BillingHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `BillingHttp` | `statusLinePattern` | `string` | Status line |
| `BillingHttp` | `stepOwner` | `string` |  |
| `BillingHttp` | `streams` | `[string]` | Streams |
| `BillingHttp` | `targetPattern` | `string` | Target |
| `BillingHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `BillingHttp` | `tokenPattern` | `string` | Token |
| `BillingHttp` | `valuePattern` | `string` | Header value |
| `BillingTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `BillingTimeout` | `stepOwner` | `string` |  |
| `BillingTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `GithubBilling` | `accountOpenEvent` | `event` | On account click |
| `GithubBilling` | `accounts` | `[GhBillingAccountRef]` | Accounts |
| `GithubBilling` | `cacheTtlMs` | `number` | Cache window |
| `GithubBilling` | `loadOnInit` | `boolean` | Load when opened |
| `GithubBilling` | `skuOpenEvent` | `event` | On SKU click |
| `GithubBilling` | `statusSlot` | `slot` | Status slot |
| `GithubBilling` | `title` | `string` | Title |
| `GithubBilling` | `unitCategories` | `Map<string,string>` | Cost category per unit |

### `std-gmail`

the morning inbox connector over the Gmail REST API (gmail.googleapis.com/gmail/v1): read recent inbox messages and create reply drafts, never send. The access token is minted by the host credential store (a refresh_token grant for the user, scopes gmail.readonly and gmail.compose granted with the refresh token) and carried by one keyed HTTP client, never by an event. Every call runs on its own row under its own key, so concurrent calls never share state; an inbox listing reads its messages one at a time. A request may carry a tag, the caller's own mark, which every answer to it carries back (empty when the caller gave none), so a caller tells its answers from another's. A failure answers GMAIL_FAILED with the provider's message.

```clojure
uses Gmail from "std/behaviors/std-gmail"
```

Entity: `GmailRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GmailKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `GmailHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `GmailRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `GmailClient` | `LIST_INBOX`, `CREATE_DRAFT` | `GMAIL_FAILED`, `GMAIL_READY` |
| `GmailCall` | `CALL_READY`, `GMAIL_ATTEMPT`, `GMAIL_DISPATCH`, `GMAIL_REPLIED`, `GMAIL_RETRY_DONE`, `GMAIL_MESSAGE_READ`, `GMAIL_REPLY_ERROR`, `GMAIL_GAVE_UP`, `GMAIL_REQUEST_FAILED`, `GMAIL_CONNECTED`, `GMAIL_CONNECT_FAILED`, `GMAIL_UNCONFIGURED`, `GMAIL_REFRESH_PROBED`, `GMAIL_PROBE_FAILED`, `GMAIL_NOT_CONFIGURED`, `GMAIL_FAIL`, `GMAIL_CLEAR` | `INBOX_LISTED`, `DRAFT_CREATED`, `GMAIL_FAILED`, `GMAIL_HTTP_SEND`, `GMAIL_RETRY_START`, `GMAIL_RETRY_FAILED`, `GMAIL_RETRY_CANCEL`, `GMAIL_DISPATCH`, `GMAIL_MESSAGE_READ`, `GMAIL_REPLY_ERROR`, `GMAIL_UNCONFIGURED`, `GMAIL_NOT_CONFIGURED`, `GMAIL_FAIL`, `GMAIL_CONNECTED`, `GMAIL_CONNECT_FAILED`, `GMAIL_REFRESH_PROBED`, `GMAIL_PROBE_FAILED`, `GMAIL_CLEAR` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GmailKeyed` | `stepOwner` | `string` |  |
| `GmailHttp` | `alpn` | `[string]` | ALPN |
| `GmailHttp` | `bodyMethods` | `[string]` | Body methods |
| `GmailHttp` | `chunkSizePattern` | `string` | Chunk size |
| `GmailHttp` | `credential` | `secret` | Credential |
| `GmailHttp` | `credentialEncode` | `string` | Credential encode |
| `GmailHttp` | `credentialHeader` | `string` | Credential header |
| `GmailHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `GmailHttp` | `credentialIn` | `string` | Credential placement |
| `GmailHttp` | `credentialName` | `string` | Credential name |
| `GmailHttp` | `credentialOptional` | `boolean` | Credential optional |
| `GmailHttp` | `credentialPrefix` | `string` | Credential prefix |
| `GmailHttp` | `credentialScope` | `string` | Credential scope |
| `GmailHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `GmailHttp` | `framingHeaders` | `[string]` | Framing headers |
| `GmailHttp` | `hexDigits` | `string` | Hex digits |
| `GmailHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `GmailHttp` | `keepAlive` | `boolean` | Keep the connection |
| `GmailHttp` | `lengthPattern` | `string` | Content length |
| `GmailHttp` | `maxBody` | `number` | Largest body |
| `GmailHttp` | `maxHead` | `number` | Largest head |
| `GmailHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `GmailHttp` | `pool` | `string` | Connection pool |
| `GmailHttp` | `poolUses` | `number` | Calls per pooled socket |
| `GmailHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `GmailHttp` | `recvBytes` | `number` | Read size |
| `GmailHttp` | `serverName` | `string` | Server name |
| `GmailHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `GmailHttp` | `statusLinePattern` | `string` | Status line |
| `GmailHttp` | `stepOwner` | `string` |  |
| `GmailHttp` | `streams` | `[string]` | Streams |
| `GmailHttp` | `targetPattern` | `string` | Target |
| `GmailHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `GmailHttp` | `tokenPattern` | `string` | Token |
| `GmailHttp` | `valuePattern` | `string` | Header value |
| `GmailRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `GmailRetry` | `maxAttempts` | `number` | Maximum attempts |
| `GmailRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `GmailRetry` | `multiplier` | `number` | Backoff multiplier |
| `GmailRetry` | `stepOwner` | `string` |  |
| `GmailCall` | `clientId` | `secret` | OAuth client id credential |
| `GmailCall` | `clientSecret` | `secret` | OAuth client secret credential |
| `GmailCall` | `refreshToken` | `secret` | User refresh-token credential |
| `GmailCall` | `scope` | `string` | OAuth scopes |
| `GmailCall` | `userToken` | `secret` | User token credential |
| `GmailCall` | `userTokenUrl` | `url` | User token endpoint |

### `std-google-calendar`

Google Calendar through the REST API (www.googleapis.com/calendar/v3): list, create, update and delete events, free-busy queries and push-channel watch. Each action is one input event with a typed payload and one result event carrying the provider's result record; an API or transport failure answers on that action's failure event with the error message; an unconfigured service account answers code NOT_CONFIGURED; a call made as the signed-in viewer with no held Google connection answers code NOT_CONNECTED; a 2xx reply whose JSON body cannot be read answers code MALFORMED_REPLY. The callerScope knob chooses whose Google credential every call rides: the app service account (app, the default) or the signed-in viewer's connected Google account held by the host credential store under the std-oauth connection credential (user); a free-busy query may name several calendars. Push notifications arrive at the inbound hook google-calendar: the CalendarPushInbound trait checks the watch-channel token, acknowledges the sync handshake and emits CAL_REMOTE_CHANGED.

```clojure
uses GoogleCalendar from "std/behaviors/std-google-calendar"
```

Entity: `CalendarRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CalendarKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `CalendarHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CalendarTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `CalendarRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `CalendarClient` | `CALENDAR_LIST_EVENTS`, `CALENDAR_CREATE_EVENT`, `CALENDAR_UPDATE_EVENT`, `CALENDAR_DELETE_EVENT`, `CALENDAR_FREE_BUSY`, `CALENDAR_WATCH`, `CALENDAR_STOP_WATCH` | `CALENDAR_CREATE_EVENT_FAILED`, `CALENDAR_READY` |
| `CalendarCall` | `CALL_READY`, `CALENDAR_ATTEMPT`, `CALENDAR_DISPATCH`, `CALENDAR_REPLIED`, `CALENDAR_REQUEST_FAILED`, `CALENDAR_CONNECTED`, `CALENDAR_CONNECT_FAILED`, `CALENDAR_GAVE_UP`, `CALENDAR_CLEAR` | `CALENDAR_EVENTS_LISTED`, `CALENDAR_EVENT_CREATED`, `CALENDAR_EVENT_UPDATED`, `CALENDAR_EVENT_DELETED`, `CALENDAR_FREE_BUSY_RESULT`, `CALENDAR_WATCHED`, `CALENDAR_WATCH_STOPPED`, `CALENDAR_LIST_EVENTS_FAILED`, `CALENDAR_CREATE_EVENT_FAILED`, `CALENDAR_UPDATE_EVENT_FAILED`, `CALENDAR_DELETE_EVENT_FAILED`, `CALENDAR_FREE_BUSY_FAILED`, `CALENDAR_WATCH_FAILED`, `CALENDAR_STOP_WATCH_FAILED`, `CALENDAR_HTTP_SEND`, `CALENDAR_RETRY_START`, `CALENDAR_RETRY_FAILED`, `CALENDAR_DISPATCH`, `CALENDAR_CONNECTED`, `CALENDAR_CONNECT_FAILED`, `CALENDAR_RETRY_CANCEL`, `CALENDAR_CLEAR` |
| `CalendarPushInbound` | `CALENDAR_PUSH_RECEIVED` | `CAL_REMOTE_CHANGED`, `CALENDAR_PUSH_ANSWERED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CalendarKeyed` | `stepOwner` | `string` |  |
| `CalendarHttp` | `alpn` | `[string]` | ALPN |
| `CalendarHttp` | `bodyMethods` | `[string]` | Body methods |
| `CalendarHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CalendarHttp` | `credential` | `secret` | Credential |
| `CalendarHttp` | `credentialEncode` | `string` | Credential encode |
| `CalendarHttp` | `credentialHeader` | `string` | Credential header |
| `CalendarHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CalendarHttp` | `credentialIn` | `string` | Credential placement |
| `CalendarHttp` | `credentialName` | `string` | Credential name |
| `CalendarHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CalendarHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CalendarHttp` | `credentialScope` | `string` | Credential scope |
| `CalendarHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CalendarHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CalendarHttp` | `hexDigits` | `string` | Hex digits |
| `CalendarHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CalendarHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CalendarHttp` | `lengthPattern` | `string` | Content length |
| `CalendarHttp` | `maxBody` | `number` | Largest body |
| `CalendarHttp` | `maxHead` | `number` | Largest head |
| `CalendarHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CalendarHttp` | `pool` | `string` | Connection pool |
| `CalendarHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CalendarHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CalendarHttp` | `recvBytes` | `number` | Read size |
| `CalendarHttp` | `serverName` | `string` | Server name |
| `CalendarHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CalendarHttp` | `statusLinePattern` | `string` | Status line |
| `CalendarHttp` | `stepOwner` | `string` |  |
| `CalendarHttp` | `streams` | `[string]` | Streams |
| `CalendarHttp` | `targetPattern` | `string` | Target |
| `CalendarHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CalendarHttp` | `tokenPattern` | `string` | Token |
| `CalendarHttp` | `valuePattern` | `string` | Header value |
| `CalendarTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `CalendarTimeout` | `stepOwner` | `string` |  |
| `CalendarTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `CalendarRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `CalendarRetry` | `maxAttempts` | `number` | Maximum attempts |
| `CalendarRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `CalendarRetry` | `multiplier` | `number` | Backoff multiplier |
| `CalendarRetry` | `stepOwner` | `string` |  |
| `CalendarClient` | `calendarId` | `string` | Default calendar id |
| `CalendarCall` | `caller` | `string` | Whose Google credential |
| `CalendarCall` | `scope` | `string` | OAuth scope |
| `CalendarCall` | `serviceAccount` | `secret` | Service account credential |
| `CalendarCall` | `subject` | `string` | Delegated user |
| `CalendarCall` | `tokenCache` | `secret` | Access token credential |
| `CalendarCall` | `tokenUrl` | `url` | Token endpoint |

### `std-google-meet`

Google Meet transcripts through the Meet REST API v2 (meet.googleapis.com). LIST_CONFERENCES answers the conference records that started at or after a time, following nextPageToken; MEET_FETCH_TRANSCRIPT takes the first generated transcript of a conference, reads its entries page by page until nextPageToken runs out, resolves each distinct participant's display name once, and answers Name: text lines in startTime order with the first entry's language code. Transcript text passes through byte for byte: no translation, no truncation. The access token is minted by the host credential store (a refresh_token grant for the user) and carried by a keyed HTTP client, never by an event; every call runs on its own row under its own key, and each step retries under std-retry. A failure answers MEET_FAILED with the provider's message, NO_TRANSCRIPT when the conference has none, NOT_CONFIGURED when no credential is set.

```clojure
uses GoogleMeet from "std/behaviors/std-google-meet"
```

Entity: `MeetRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MeetKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `MeetHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `MeetRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `MeetClient` | `LIST_CONFERENCES`, `MEET_FETCH_TRANSCRIPT` | `MEET_READY`, `MEET_FAILED` |
| `MeetCall` | `CALL_READY`, `MEET_ATTEMPT`, `MEET_DISPATCH`, `MEET_REPLIED`, `MEET_REPLY_ERROR`, `MEET_GAVE_UP`, `MEET_REQUEST_FAILED`, `MEET_CONNECTED`, `MEET_CONNECT_FAILED`, `MEET_NOT_CONFIGURED`, `MEET_FAIL`, `MEET_RETRY_DONE`, `MEET_FINISH`, `MEET_CLEAR` | `CONFERENCES_LISTED`, `MEET_TRANSCRIPT_FETCHED`, `MEET_FAILED`, `MEET_HTTP_SEND`, `MEET_RETRY_START`, `MEET_RETRY_FAILED`, `MEET_RETRY_CANCEL`, `MEET_DISPATCH`, `MEET_REPLY_ERROR`, `MEET_NOT_CONFIGURED`, `MEET_FAIL`, `MEET_CONNECTED`, `MEET_CONNECT_FAILED`, `MEET_FINISH`, `MEET_CLEAR` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MeetKeyed` | `stepOwner` | `string` |  |
| `MeetHttp` | `alpn` | `[string]` | ALPN |
| `MeetHttp` | `bodyMethods` | `[string]` | Body methods |
| `MeetHttp` | `chunkSizePattern` | `string` | Chunk size |
| `MeetHttp` | `credential` | `secret` | Credential |
| `MeetHttp` | `credentialEncode` | `string` | Credential encode |
| `MeetHttp` | `credentialHeader` | `string` | Credential header |
| `MeetHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `MeetHttp` | `credentialIn` | `string` | Credential placement |
| `MeetHttp` | `credentialName` | `string` | Credential name |
| `MeetHttp` | `credentialOptional` | `boolean` | Credential optional |
| `MeetHttp` | `credentialPrefix` | `string` | Credential prefix |
| `MeetHttp` | `credentialScope` | `string` | Credential scope |
| `MeetHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `MeetHttp` | `framingHeaders` | `[string]` | Framing headers |
| `MeetHttp` | `hexDigits` | `string` | Hex digits |
| `MeetHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `MeetHttp` | `keepAlive` | `boolean` | Keep the connection |
| `MeetHttp` | `lengthPattern` | `string` | Content length |
| `MeetHttp` | `maxBody` | `number` | Largest body |
| `MeetHttp` | `maxHead` | `number` | Largest head |
| `MeetHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `MeetHttp` | `pool` | `string` | Connection pool |
| `MeetHttp` | `poolUses` | `number` | Calls per pooled socket |
| `MeetHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `MeetHttp` | `recvBytes` | `number` | Read size |
| `MeetHttp` | `serverName` | `string` | Server name |
| `MeetHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `MeetHttp` | `statusLinePattern` | `string` | Status line |
| `MeetHttp` | `stepOwner` | `string` |  |
| `MeetHttp` | `streams` | `[string]` | Streams |
| `MeetHttp` | `targetPattern` | `string` | Target |
| `MeetHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `MeetHttp` | `tokenPattern` | `string` | Token |
| `MeetHttp` | `valuePattern` | `string` | Header value |
| `MeetRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `MeetRetry` | `maxAttempts` | `number` | Maximum attempts |
| `MeetRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `MeetRetry` | `multiplier` | `number` | Backoff multiplier |
| `MeetRetry` | `stepOwner` | `string` |  |
| `MeetCall` | `clientId` | `secret` | OAuth client id credential |
| `MeetCall` | `clientSecret` | `secret` | OAuth client secret credential |
| `MeetCall` | `refreshToken` | `secret` | User refresh-token credential |
| `MeetCall` | `userToken` | `secret` | User token credential |
| `MeetCall` | `userTokenUrl` | `url` | User token endpoint |

### `std-iconify`

brand-logo and icon resolution through the keyless Iconify API (api.iconify.design). ICONIFY_SVG_EXISTS probes a logo path, ICONIFY_SEARCH lists matching icon ids, ICONIFY_GET_ICON_BODY resolves an icon id to its SVG body (through an alias when the set defines one). Every transport failure, non-2xx reply or unreadable body answers as not found (false / [] / null), never as an error.

```clojure
uses Iconify from "std/behaviors/std-iconify"
```

Entity: `IconifyLookup` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `IconifyFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `IconifyClient` | `ICONIFY_SVG_EXISTS`, `ICONIFY_REPLIED`, `ICONIFY_FAILED`, `ICONIFY_SEARCH`, `ICONIFY_GET_ICON_BODY` | `ICONIFY_SVG_EXISTS_RESULT`, `ICONIFY_SEARCH_RESULT`, `ICONIFY_ICON_BODY_RESULT`, `ICONIFY_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `IconifyFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `IconifyFetch` | `framingHeaders` | `[string]` | Framing headers |
| `IconifyFetch` | `maxBody` | `number` | Largest body |
| `IconifyFetch` | `origin` | `url` | Origin |
| `IconifyFetch` | `recvBytes` | `number` | Read size |
| `IconifyFetch` | `streams` | `[string]` | Streams |
| `IconifyFetch` | `targetPattern` | `string` | Target |
| `IconifyFetch` | `timeoutMs` | `number` | Timeout |
| `IconifyFetch` | `tokenPattern` | `string` | Token |
| `IconifyFetch` | `valuePattern` | `string` | Header value |
| `IconifyClient` | `userAgent` | `string` | User-Agent |

### `std-image`

image generation over the OpenAI-compatible /images API, OpenRouter's /images and the local flux server: text-to-image and image-to-image with reference images, seed, steps, size and a transparent background. The provider, its origin, base path and default model are config knobs, never inferred; the credential is a secret knob naming the host env var (the local server has none). A request that cannot be answered, or a reply image with neither base64 data nor a url, ends in IMAGE_FAILED. A request marked `checked` on OpenRouter first reads the model's supported parameters and strips the ones it lacks (background, seed, steps, strength, references), naming them in `dropped`; on the local server the checked set is fixed. A fetch failure or a 5xx is retried twice on every provider but the local one.

```clojure
uses Image from "std/behaviors/std-image"
```

Entity: `ImageCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ImageOrHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ImageOrHttp` | `HC_CLOSED`, `IMG_OR_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `IMG_OR_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `IMG_OR_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ImageOaHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ImageOaHttp` | `HC_CLOSED`, `IMG_OA_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `IMG_OA_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `IMG_OA_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ImageLocalHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ImageLocalHttp` | `HC_CLOSED`, `IMG_LOCAL_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `IMG_LOCAL_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `IMG_LOCAL_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ImageTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `ImageDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ImageClient` | `IMAGE_GENERATE`, `IMAGE_PREPARE`, `IMAGE_CAPS_HTTP_FAILED`, `IMAGE_CAPS_HTTP_OK`, `IMAGE_SEND`, `IMAGE_STRIPPED`, `IMAGE_DISPATCH`, `IMAGE_DELAY_ELAPSED`, `IMAGE_HTTP_FAILED`, `IMAGE_HTTP_OK` | `IMAGE_GENERATED`, `IMAGE_FAILED`, `IMAGE_OR_SEND`, `IMAGE_OA_SEND`, `IMAGE_LOCAL_SEND`, `IMAGE_DELAY_START`, `IMAGE_PREPARE`, `IMAGE_SEND`, `IMAGE_STRIPPED`, `IMAGE_DISPATCH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ImageOrHttp` | `alpn` | `[string]` | ALPN |
| `ImageOrHttp` | `bodyMethods` | `[string]` | Body methods |
| `ImageOrHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ImageOrHttp` | `credential` | `secret` | Credential |
| `ImageOrHttp` | `credentialEncode` | `string` | Credential encode |
| `ImageOrHttp` | `credentialHeader` | `string` | Credential header |
| `ImageOrHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ImageOrHttp` | `credentialIn` | `string` | Credential placement |
| `ImageOrHttp` | `credentialName` | `string` | Credential name |
| `ImageOrHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ImageOrHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ImageOrHttp` | `credentialScope` | `string` | Credential scope |
| `ImageOrHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ImageOrHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ImageOrHttp` | `hexDigits` | `string` | Hex digits |
| `ImageOrHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ImageOrHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ImageOrHttp` | `lengthPattern` | `string` | Content length |
| `ImageOrHttp` | `maxBody` | `number` | Largest body |
| `ImageOrHttp` | `maxHead` | `number` | Largest head |
| `ImageOrHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ImageOrHttp` | `pool` | `string` | Connection pool |
| `ImageOrHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ImageOrHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `ImageOrHttp` | `recvBytes` | `number` | Read size |
| `ImageOrHttp` | `serverName` | `string` | Server name |
| `ImageOrHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ImageOrHttp` | `statusLinePattern` | `string` | Status line |
| `ImageOrHttp` | `stepOwner` | `string` |  |
| `ImageOrHttp` | `streams` | `[string]` | Streams |
| `ImageOrHttp` | `targetPattern` | `string` | Target |
| `ImageOrHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `ImageOrHttp` | `tokenPattern` | `string` | Token |
| `ImageOrHttp` | `valuePattern` | `string` | Header value |
| `ImageOaHttp` | `alpn` | `[string]` | ALPN |
| `ImageOaHttp` | `bodyMethods` | `[string]` | Body methods |
| `ImageOaHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ImageOaHttp` | `credential` | `secret` | Credential |
| `ImageOaHttp` | `credentialEncode` | `string` | Credential encode |
| `ImageOaHttp` | `credentialHeader` | `string` | Credential header |
| `ImageOaHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ImageOaHttp` | `credentialIn` | `string` | Credential placement |
| `ImageOaHttp` | `credentialName` | `string` | Credential name |
| `ImageOaHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ImageOaHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ImageOaHttp` | `credentialScope` | `string` | Credential scope |
| `ImageOaHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ImageOaHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ImageOaHttp` | `hexDigits` | `string` | Hex digits |
| `ImageOaHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ImageOaHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ImageOaHttp` | `lengthPattern` | `string` | Content length |
| `ImageOaHttp` | `maxBody` | `number` | Largest body |
| `ImageOaHttp` | `maxHead` | `number` | Largest head |
| `ImageOaHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ImageOaHttp` | `pool` | `string` | Connection pool |
| `ImageOaHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ImageOaHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `ImageOaHttp` | `recvBytes` | `number` | Read size |
| `ImageOaHttp` | `serverName` | `string` | Server name |
| `ImageOaHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ImageOaHttp` | `statusLinePattern` | `string` | Status line |
| `ImageOaHttp` | `stepOwner` | `string` |  |
| `ImageOaHttp` | `streams` | `[string]` | Streams |
| `ImageOaHttp` | `targetPattern` | `string` | Target |
| `ImageOaHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `ImageOaHttp` | `tokenPattern` | `string` | Token |
| `ImageOaHttp` | `valuePattern` | `string` | Header value |
| `ImageLocalHttp` | `alpn` | `[string]` | ALPN |
| `ImageLocalHttp` | `bodyMethods` | `[string]` | Body methods |
| `ImageLocalHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ImageLocalHttp` | `credential` | `secret` | Credential |
| `ImageLocalHttp` | `credentialEncode` | `string` | Credential encode |
| `ImageLocalHttp` | `credentialHeader` | `string` | Credential header |
| `ImageLocalHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ImageLocalHttp` | `credentialIn` | `string` | Credential placement |
| `ImageLocalHttp` | `credentialName` | `string` | Credential name |
| `ImageLocalHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ImageLocalHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ImageLocalHttp` | `credentialScope` | `string` | Credential scope |
| `ImageLocalHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ImageLocalHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ImageLocalHttp` | `hexDigits` | `string` | Hex digits |
| `ImageLocalHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ImageLocalHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ImageLocalHttp` | `lengthPattern` | `string` | Content length |
| `ImageLocalHttp` | `maxBody` | `number` | Largest body |
| `ImageLocalHttp` | `maxHead` | `number` | Largest head |
| `ImageLocalHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ImageLocalHttp` | `pool` | `string` | Connection pool |
| `ImageLocalHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ImageLocalHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `ImageLocalHttp` | `recvBytes` | `number` | Read size |
| `ImageLocalHttp` | `serverName` | `string` | Server name |
| `ImageLocalHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ImageLocalHttp` | `statusLinePattern` | `string` | Status line |
| `ImageLocalHttp` | `stepOwner` | `string` |  |
| `ImageLocalHttp` | `streams` | `[string]` | Streams |
| `ImageLocalHttp` | `targetPattern` | `string` | Target |
| `ImageLocalHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `ImageLocalHttp` | `tokenPattern` | `string` | Token |
| `ImageLocalHttp` | `valuePattern` | `string` | Header value |
| `ImageTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `ImageTimeout` | `stepOwner` | `string` |  |
| `ImageTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `ImageDelay` | `delayMs` | `number` | Delay (ms) |
| `ImageClient` | `basePath` | `string` | Image base path |
| `ImageClient` | `model` | `string` | Default image model |
| `ImageClient` | `provider` | `string` | Image provider |

### `std-linkedin`

publish a post as an organization page or a member through the LinkedIn Posts API (POST https://api.linkedin.com/rest/posts). PUBLISH_POST { key?, author, text, linkUrl?, linkTitle? } answers POST_PUBLISHED { key?, postUrn } (the URN is the x-restli-id header of the 201 reply) or POST_FAILED { key?, code?, message }; an optional key is echoed on its answer. The text is escaped for LinkedIn's little-text format (| { } @ [ ] ( ) < > # \ * _ ~ are backslash-escaped) so the post is neither rejected nor mangled. The member or organization OAuth access token is minted and renewed by the host credential store (a refresh_token grant at www.linkedin.com/oauth/v2/accessToken over credential-connect) and carried by the keyed HTTP client, never by an event. LinkedIn has no scheduling API: a caller schedules by sending PUBLISH_POST at the right time. Every call runs on its own row under its own key, so concurrent posts never share state.

```clojure
uses Linkedin from "std/behaviors/std-linkedin"
```

Entity: `LinkedinRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LinkedinKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `LinkedinHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LinkedinPublisher` | `PUBLISH_POST` | `POST_PUBLISHED`, `POST_FAILED`, `LINKEDIN_READY` |
| `LinkedinCall` | `CALL_READY`, `LINKEDIN_DISPATCH`, `LINKEDIN_REPLIED`, `LINKEDIN_REQUEST_FAILED`, `LINKEDIN_CONNECTED`, `LINKEDIN_CONNECT_FAILED`, `LINKEDIN_NOT_CONFIGURED`, `LINKEDIN_CLEAR` | `POST_PUBLISHED`, `POST_FAILED`, `LINKEDIN_HTTP_SEND`, `LINKEDIN_DISPATCH`, `LINKEDIN_NOT_CONFIGURED`, `LINKEDIN_CONNECTED`, `LINKEDIN_CONNECT_FAILED`, `LINKEDIN_CLEAR` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LinkedinKeyed` | `stepOwner` | `string` |  |
| `LinkedinHttp` | `alpn` | `[string]` | ALPN |
| `LinkedinHttp` | `bodyMethods` | `[string]` | Body methods |
| `LinkedinHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LinkedinHttp` | `credential` | `secret` | Credential |
| `LinkedinHttp` | `credentialEncode` | `string` | Credential encode |
| `LinkedinHttp` | `credentialHeader` | `string` | Credential header |
| `LinkedinHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LinkedinHttp` | `credentialIn` | `string` | Credential placement |
| `LinkedinHttp` | `credentialName` | `string` | Credential name |
| `LinkedinHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LinkedinHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LinkedinHttp` | `credentialScope` | `string` | Credential scope |
| `LinkedinHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LinkedinHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LinkedinHttp` | `hexDigits` | `string` | Hex digits |
| `LinkedinHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LinkedinHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LinkedinHttp` | `lengthPattern` | `string` | Content length |
| `LinkedinHttp` | `maxBody` | `number` | Largest body |
| `LinkedinHttp` | `maxHead` | `number` | Largest head |
| `LinkedinHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LinkedinHttp` | `pool` | `string` | Connection pool |
| `LinkedinHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LinkedinHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LinkedinHttp` | `recvBytes` | `number` | Read size |
| `LinkedinHttp` | `serverName` | `string` | Server name |
| `LinkedinHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LinkedinHttp` | `statusLinePattern` | `string` | Status line |
| `LinkedinHttp` | `stepOwner` | `string` |  |
| `LinkedinHttp` | `streams` | `[string]` | Streams |
| `LinkedinHttp` | `targetPattern` | `string` | Target |
| `LinkedinHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LinkedinHttp` | `tokenPattern` | `string` | Token |
| `LinkedinHttp` | `valuePattern` | `string` | Header value |
| `LinkedinPublisher` | `version` | `string` | LinkedIn API version |
| `LinkedinCall` | `accessToken` | `secret` | Access token credential |
| `LinkedinCall` | `clientId` | `secret` | OAuth client id credential |
| `LinkedinCall` | `clientSecret` | `secret` | OAuth client secret credential |
| `LinkedinCall` | `refreshToken` | `secret` | Refresh-token credential |
| `LinkedinCall` | `tokenUrl` | `url` | Token endpoint |

### `std-llm`

text generation, classification, summarization, embeddings and Jev decisions over OpenAI-compatible and Anthropic chat endpoints. The provider, its origin, base path and default model are config knobs, never inferred; credentials are secret knobs naming the host env var. A request that cannot be answered ends in LLM_FAILED; a call-tools reply cut off at the output cap ends in LLM_FAILED with code output-cut, and a call-tools request that timed out with code timeout. extract returns the reply's JSON text for the caller to read under its own shape; point asks a pointing model (vision_config point) and answers its marked points as labelled 0-1000 coordinates; call-tools runs the model's tool loop and hands each batch of tool calls to the caller, which runs them and answers. A call that carries a key can be cancelled by LLM_CANCEL while it waits for its provider: its request is aborted on the wire (LLM_CHAT_WIRE_CANCEL, LLM_EMBED_WIRE_CANCEL), it ends in LLM_CANCELLED, and the aborted request answers nothing (std-http-request and std-http-client drop a late reply). Each request carries the wire's deadline (the composed std-http-request timeoutMs). With firstByteTimeoutMs above 0 a request that has shown no first byte in that time is aborted on the wire and sent once more (LLM_FIRST_BYTE_START, LLM_FIRST_BYTE_ELAPSED and LLM_FIRST_BYTE_STOP answer to a keyed std-delay), and a second miss ends in LLM_FAILED with code first-byte-timeout. On the openrouter provider the provider routing (providerSort, providerOrder, providerQuantizations), reasoning, toolTemperature, parallelToolCalls and cacheControl knobs shape the request body; every default keeps the body as it was. With cache on, an extract, classify, classify-many or generate request at temperature 0, and every embed request, is answered from the LlmCacheRow store when it holds a reply younger than cacheTtlMs, and a fresh reply is written to it. With fromEnv the provider, base paths and models are read from LLM_PROVIDER, LLM_BASE_PATH, LLM_MODEL, EMBED_PROVIDER, EMBED_BASE_PATH and EMBED_MODEL once at INIT.

```clojure
uses Llm from "std/behaviors/std-llm"
```

Entity: `LlmCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LlmClient` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LlmClient` | `basePath` | `string` | Chat base path |
| `LlmClient` | `cache` | `boolean` | Response cache |
| `LlmClient` | `cacheControl` | `boolean` | Prompt cache control |
| `LlmClient` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `LlmClient` | `contextReserve` | `number` | Room for the next call |
| `LlmClient` | `contextTokens` | `number` | Context size |
| `LlmClient` | `embedBasePath` | `string` | Embeddings base path |
| `LlmClient` | `embedBatchMax` | `number` | Texts per embedding request |
| `LlmClient` | `embedModel` | `string` | Embedding model |
| `LlmClient` | `embedProvider` | `LlmEmbedProvider` | Embedding provider |
| `LlmClient` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `LlmClient` | `firstToolChoice` | `string` | First tool call |
| `LlmClient` | `fromEnv` | `boolean` | Settings from the environment |
| `LlmClient` | `model` | `string` | Default chat model |
| `LlmClient` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `LlmClient` | `provider` | `LlmProvider` | Chat provider |
| `LlmClient` | `providerOrder` | `[string]` | Provider order |
| `LlmClient` | `providerQuantizations` | `[string]` | Provider quantizations |
| `LlmClient` | `providerSort` | `string` | Provider sort |
| `LlmClient` | `reasoning` | `string` | Reasoning switch |
| `LlmClient` | `reasoningEffort` | `string` | Reasoning effort |
| `LlmClient` | `replayReasoning` | `boolean` | Send reasoning back |
| `LlmClient` | `toolMaxTokens` | `number` | Tool call output limit |
| `LlmClient` | `toolTemperature` | `number` | Tool-call temperature |

### `std-llm-local`

structured prompts, classification and embeddings on the device's own model and embedder (browser/prompt, browser/embed), with std-llm's request, result and failure events for classify, classifyMany and embed. The host plugs its model in; a host with none ends a request in LLM_FAILED with code NOT_CONFIGURED, one whose model cannot answer now with MODEL_UNAVAILABLE. A request that carries a key can be cancelled by LLM_CANCEL or by (cancel-call key) and ends in LLM_CANCELLED; a reply that arrives after the cancel is dropped.

```clojure
uses LlmLocal from "std/behaviors/std-llm-local"
```

Entity: `LlmLocalCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LlmLocalClient` | `LLM_PROMPT`, `LLM_CLASSIFY`, `LLM_CLASSIFY_MANY`, `LLM_EMBED`, `LLM_CANCEL`, `LLM_LOCAL_ASK`, `LLM_LOCAL_EMBED_ASK`, `LLM_LOCAL_FAILED`, `LLM_LOCAL_CANCELLED`, `LLM_LOCAL_PROMPTED`, `LLM_LOCAL_REPLIED`, `LLM_LOCAL_CHECKED`, `LLM_LOCAL_EMBEDDED` | `LLM_PROMPT_RESULT`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_EMBED_RESULT`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_LOCAL_ASK`, `LLM_LOCAL_EMBED_ASK`, `LLM_LOCAL_PROMPTED`, `LLM_LOCAL_EMBEDDED`, `LLM_LOCAL_FAILED`, `LLM_LOCAL_CANCELLED`, `LLM_LOCAL_REPLIED`, `LLM_LOCAL_CHECKED` |

### `std-maps`

geocoding, reverse geocoding and great-circle distance through the keyless OpenStreetMap Nominatim API (nominatim.openstreetmap.org). GEOCODE answers GEOCODED with lat, lng and formattedAddress; REVERSE_GEOCODE answers REVERSE_GEOCODED with address and formattedAddress; DISTANCE answers DISTANCE_COMPUTED with the haversine distanceKm and makes no network call. A blank query, an empty result, a non-2xx reply or a transport failure answers MAPS_FAILURE with error and code. Nominatim's usage policy allows one request per second and requires an identifying User-Agent.

```clojure
uses Maps from "std/behaviors/std-maps"
```

Entity: `MapsLookup` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MapsFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `MapsClient` | `GEOCODE`, `MAPS_REPLIED`, `REVERSE_GEOCODE`, `DISTANCE`, `MAPS_REQUEST_FAILED` | `GEOCODED`, `REVERSE_GEOCODED`, `DISTANCE_COMPUTED`, `MAPS_FAILURE`, `MAPS_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MapsFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `MapsFetch` | `framingHeaders` | `[string]` | Framing headers |
| `MapsFetch` | `maxBody` | `number` | Largest body |
| `MapsFetch` | `origin` | `url` | Origin |
| `MapsFetch` | `recvBytes` | `number` | Read size |
| `MapsFetch` | `streams` | `[string]` | Streams |
| `MapsFetch` | `targetPattern` | `string` | Target |
| `MapsFetch` | `timeoutMs` | `number` | Timeout |
| `MapsFetch` | `tokenPattern` | `string` | Token |
| `MapsFetch` | `valuePattern` | `string` | Header value |
| `MapsClient` | `userAgent` | `string` | User-Agent |

### `std-mcp-http`

an MCP server over streamable HTTP: the inbound hook mcp (/api/hooks/mcp) takes one JSON-RPC message per POST and answers it with application/json, or 202 with no body for a notification. The server's name, version, instructions, tools and prompts are config; std-mcp-rpc does the protocol. The program that composes it answers each MCP_TOOL_CALL with MCP_TOOL_RESULT or MCP_TOOL_ERROR.

```clojure
uses McpHttp from "std/behaviors/std-mcp-http"
```

Entity: `McpHttpSession` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `McpProtocol` | `MCP_SERVE`, `MCP_MESSAGE`, `MCP_ROUTE`, `MCP_TOOL_RESULT`, `MCP_TOOL_ERROR`, `CALL_WAITED` | `MCP_REPLY`, `MCP_TOOL_CALL`, `MCP_ROUTE`, `CALL_WAITED` |
| `McpHttp` | `MCP_POSTED`, `MCP_REPLIED` | `MCP_ANSWERED`, `MCP_SERVE`, `MCP_MESSAGE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `McpProtocol` | `toolTimeoutMs` | `number` | Tool call time limit |
| `McpHttp` | `instructions` | `string` |  |
| `McpHttp` | `name` | `string` |  |
| `McpHttp` | `prompts` | `[McpPrompt]` |  |
| `McpHttp` | `resourceMetadata` | `string` |  |
| `McpHttp` | `tools` | `[McpTool]` |  |
| `McpHttp` | `version` | `string` |  |

### `std-mcp-rpc`

the Model Context Protocol's JSON-RPC 2.0 message handling, independent of transport. MCP_SERVE sets the server's name, version, instructions, tools and prompts. Each MCP_MESSAGE is one request or notification as text; the atom answers initialize, ping, tools/list, prompts/list, prompts/get, unknown methods, parse errors and invalid requests itself, and hands each tools/call to its owner as MCP_TOOL_CALL. MCP_TOOL_RESULT or MCP_TOOL_ERROR completes the call. Every message ends in exactly one MCP_REPLY: the reply text, or empty text with notification true for a notification. Compose it with a line transport (std-stdio-lines) or an HTTP hook (std-mcp-http).

```clojure
uses McpRpc from "std/behaviors/std-mcp-rpc"
```

Entity: `McpRpcSession` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `McpRpc` | `MCP_SERVE`, `MCP_MESSAGE`, `MCP_ROUTE`, `MCP_TOOL_RESULT`, `MCP_TOOL_ERROR`, `CALL_WAITED` | `MCP_REPLY`, `MCP_TOOL_CALL`, `MCP_ROUTE`, `CALL_WAITED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `McpRpc` | `toolTimeoutMs` | `number` | Tool call time limit |

### `std-meta-ads`

read-only Meta Graph API Marketing Insights. META_ADS_GET_SPEND answers total spend, impressions and clicks of an ad account over a date range; META_ADS_LIST_CAMPAIGNS lists the account's campaigns with dailyBudget converted from Meta's minor units. The access token is the credential of the composed std-http-client trait MetaAdsHttp, written by the host as the access_token query parameter; a failed call answers META_ADS_FAILED.

```clojure
uses MetaAds from "std/behaviors/std-meta-ads"
```

Entity: `MetaAdsLookup` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MetaAdsHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `MetaAdsHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `MetaAdsTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `MetaAdsClient` | `META_ADS_GET_SPEND`, `META_ADS_SPEND_REPLIED`, `META_ADS_SPEND_FAILED`, `META_ADS_LIST_CAMPAIGNS`, `META_ADS_CAMPAIGNS_REPLIED`, `META_ADS_CAMPAIGNS_FAILED` | `META_ADS_SPEND_RESULT`, `META_ADS_CAMPAIGNS_RESULT`, `META_ADS_FAILED`, `META_ADS_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MetaAdsHttp` | `alpn` | `[string]` | ALPN |
| `MetaAdsHttp` | `bodyMethods` | `[string]` | Body methods |
| `MetaAdsHttp` | `chunkSizePattern` | `string` | Chunk size |
| `MetaAdsHttp` | `credential` | `secret` | Credential |
| `MetaAdsHttp` | `credentialEncode` | `string` | Credential encode |
| `MetaAdsHttp` | `credentialHeader` | `string` | Credential header |
| `MetaAdsHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `MetaAdsHttp` | `credentialIn` | `string` | Credential placement |
| `MetaAdsHttp` | `credentialName` | `string` | Credential name |
| `MetaAdsHttp` | `credentialOptional` | `boolean` | Credential optional |
| `MetaAdsHttp` | `credentialPrefix` | `string` | Credential prefix |
| `MetaAdsHttp` | `credentialScope` | `string` | Credential scope |
| `MetaAdsHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `MetaAdsHttp` | `framingHeaders` | `[string]` | Framing headers |
| `MetaAdsHttp` | `hexDigits` | `string` | Hex digits |
| `MetaAdsHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `MetaAdsHttp` | `keepAlive` | `boolean` | Keep the connection |
| `MetaAdsHttp` | `lengthPattern` | `string` | Content length |
| `MetaAdsHttp` | `maxBody` | `number` | Largest body |
| `MetaAdsHttp` | `maxHead` | `number` | Largest head |
| `MetaAdsHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `MetaAdsHttp` | `pool` | `string` | Connection pool |
| `MetaAdsHttp` | `poolUses` | `number` | Calls per pooled socket |
| `MetaAdsHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `MetaAdsHttp` | `recvBytes` | `number` | Read size |
| `MetaAdsHttp` | `serverName` | `string` | Server name |
| `MetaAdsHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `MetaAdsHttp` | `statusLinePattern` | `string` | Status line |
| `MetaAdsHttp` | `stepOwner` | `string` |  |
| `MetaAdsHttp` | `streams` | `[string]` | Streams |
| `MetaAdsHttp` | `targetPattern` | `string` | Target |
| `MetaAdsHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `MetaAdsHttp` | `tokenPattern` | `string` | Token |
| `MetaAdsHttp` | `valuePattern` | `string` | Header value |
| `MetaAdsTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `MetaAdsTimeout` | `stepOwner` | `string` |  |
| `MetaAdsTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `MetaAdsClient` | `apiVersion` | `string` | Graph API version |
| `MetaAdsClient` | `defaultAccountId` | `string` | Default ad account id |

### `std-microsoft-graph`

the Microsoft 365 connector over the Graph REST API (graph.microsoft.com/v1.0): read and search mail, create a draft or a reply draft, send a draft, read and create calendar events, and list or search OneDrive and SharePoint files of the signed-in user. The access token is minted by the host credential store (a refresh_token grant for the user) and carried by one keyed HTTP client, never by an event. Every call runs on its own row under its own key, so concurrent calls never share state. Reads are retried; a write is sent once. A failure answers GRAPH_FAILED with the provider's message.

```clojure
uses MicrosoftGraph from "std/behaviors/std-microsoft-graph"
```

Entity: `GraphRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GraphKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `GraphHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `GraphRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `GraphClient` | `LIST_MAIL`, `CREATE_DRAFT`, `SEND_DRAFT`, `LIST_EVENTS`, `CREATE_EVENT`, `LIST_FILES` | `GRAPH_FAILED`, `GRAPH_READY` |
| `GraphCall` | `CALL_READY`, `GRAPH_ATTEMPT`, `GRAPH_DISPATCH`, `GRAPH_REPLIED`, `GRAPH_REPLY_ERROR`, `GRAPH_GAVE_UP`, `GRAPH_REQUEST_FAILED`, `GRAPH_CONNECTED`, `GRAPH_CONNECT_FAILED`, `GRAPH_UNCONFIGURED`, `GRAPH_REFRESH_PROBED`, `GRAPH_PROBE_FAILED`, `GRAPH_NOT_CONFIGURED`, `GRAPH_FAIL`, `GRAPH_CLEAR` | `MAIL_LISTED`, `DRAFT_CREATED`, `MAIL_SENT`, `EVENTS_LISTED`, `EVENT_CREATED`, `FILES_LISTED`, `GRAPH_FAILED`, `GRAPH_HTTP_SEND`, `GRAPH_RETRY_START`, `GRAPH_RETRY_FAILED`, `GRAPH_RETRY_CANCEL`, `GRAPH_DISPATCH`, `GRAPH_REPLY_ERROR`, `GRAPH_UNCONFIGURED`, `GRAPH_NOT_CONFIGURED`, `GRAPH_FAIL`, `GRAPH_CONNECTED`, `GRAPH_CONNECT_FAILED`, `GRAPH_REFRESH_PROBED`, `GRAPH_PROBE_FAILED`, `GRAPH_CLEAR` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GraphKeyed` | `stepOwner` | `string` |  |
| `GraphHttp` | `alpn` | `[string]` | ALPN |
| `GraphHttp` | `bodyMethods` | `[string]` | Body methods |
| `GraphHttp` | `chunkSizePattern` | `string` | Chunk size |
| `GraphHttp` | `credential` | `secret` | Credential |
| `GraphHttp` | `credentialEncode` | `string` | Credential encode |
| `GraphHttp` | `credentialHeader` | `string` | Credential header |
| `GraphHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `GraphHttp` | `credentialIn` | `string` | Credential placement |
| `GraphHttp` | `credentialName` | `string` | Credential name |
| `GraphHttp` | `credentialOptional` | `boolean` | Credential optional |
| `GraphHttp` | `credentialPrefix` | `string` | Credential prefix |
| `GraphHttp` | `credentialScope` | `string` | Credential scope |
| `GraphHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `GraphHttp` | `framingHeaders` | `[string]` | Framing headers |
| `GraphHttp` | `hexDigits` | `string` | Hex digits |
| `GraphHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `GraphHttp` | `keepAlive` | `boolean` | Keep the connection |
| `GraphHttp` | `lengthPattern` | `string` | Content length |
| `GraphHttp` | `maxBody` | `number` | Largest body |
| `GraphHttp` | `maxHead` | `number` | Largest head |
| `GraphHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `GraphHttp` | `pool` | `string` | Connection pool |
| `GraphHttp` | `poolUses` | `number` | Calls per pooled socket |
| `GraphHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `GraphHttp` | `recvBytes` | `number` | Read size |
| `GraphHttp` | `serverName` | `string` | Server name |
| `GraphHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `GraphHttp` | `statusLinePattern` | `string` | Status line |
| `GraphHttp` | `stepOwner` | `string` |  |
| `GraphHttp` | `streams` | `[string]` | Streams |
| `GraphHttp` | `targetPattern` | `string` | Target |
| `GraphHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `GraphHttp` | `tokenPattern` | `string` | Token |
| `GraphHttp` | `valuePattern` | `string` | Header value |
| `GraphRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `GraphRetry` | `maxAttempts` | `number` | Maximum attempts |
| `GraphRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `GraphRetry` | `multiplier` | `number` | Backoff multiplier |
| `GraphRetry` | `stepOwner` | `string` |  |
| `GraphCall` | `clientId` | `secret` | App registration client id credential |
| `GraphCall` | `clientSecret` | `secret` | App registration client secret credential |
| `GraphCall` | `refreshToken` | `secret` | User refresh-token credential |
| `GraphCall` | `scope` | `string` | OAuth scopes |
| `GraphCall` | `userToken` | `secret` | User token credential |
| `GraphCall` | `userTokenUrl` | `url` | User token endpoint |

### `std-ml`

model inference through a deployed serving orbital. ML_INFER posts the INFER event to the serving orbital's per-trait /events route and answers ML_INFERRED with the model output, confidence and contract violations, or ML_INFER_FAILED with a code and message when the host is unconfigured, unreachable, answers non-2xx, reports a failure or returns no valid inference result.

```clojure
uses Ml from "std/behaviors/std-ml"
```

Entity: `MlInference` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MlFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `MlClient` | `ML_INFER`, `ML_REPLIED`, `ML_CALL_FAILED` | `ML_INFERRED`, `ML_INFER_FAILED`, `ML_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MlFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `MlFetch` | `framingHeaders` | `[string]` | Framing headers |
| `MlFetch` | `maxBody` | `number` | Largest body |
| `MlFetch` | `origin` | `url` | Origin |
| `MlFetch` | `recvBytes` | `number` | Read size |
| `MlFetch` | `streams` | `[string]` | Streams |
| `MlFetch` | `targetPattern` | `string` | Target |
| `MlFetch` | `timeoutMs` | `number` | Timeout |
| `MlFetch` | `tokenPattern` | `string` | Token |
| `MlFetch` | `valuePattern` | `string` | Header value |
| `MlClient` | `traitName` | `string` | Serving trait |

### `std-notification-center`

per-user notification preferences, web-push subscriptions, and the digest drain for suppressed notifications. Owns the two owner-scoped stores std-notify-on-event consults at dispatch time: NotificationPreference rows (per event key: mode instant/digest/off, channel override, per-user quiet hours) and PushSubscription rows (captured via the browser/push-subscribe flow — the shared service worker + PushManager subscription, persisted as flat endpoint/p256dh/auth credentials). The DigestDrain trait is the delivery half of every suppression std-notify-on-event records: an hourly cron tick scans NotificationRecord audit rows left undispatched for digest/quiet-hours reasons and at least `minAgeHours` old, delivers each by email (the digest channel), and marks it dispatched — the reminder-scheduler self-driving scan loop verbatim. Compose alongside std-notify-on-event: the listener suppresses and records, this atom captures subscriptions, edits preferences, and drains.

```clojure
uses NotificationCenter from "std/behaviors/std-notification-center"
```

Entity: `NotificationPreference` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PushSubscribeAsk` | `SUBSCRIBE_PUSH` | `PUSH_SUBSCRIBED`, `PUSH_SUBSCRIBE_FAILED` |
| `PushSubscriber` | `PUSH_SUBSCRIBED`, `PUSH_SAVED`, `PUSH_SUBSCRIBE_FAILED`, `PUSH_SAVE_FAILED` | `PUSH_SAVED`, `PUSH_SAVE_FAILED` |
| `PreferenceEditorButtonSubscribe` | none | `OPEN_SUBSCRIBE` |
| `PreferenceEditorButtonDigest` | none | `OPEN_DIGEST` |
| `PreferenceEditor` | `OPEN_SUBSCRIBE`, `OPEN_DIGEST`, `SAVE_PREFERENCE`, `UPDATE_PREFERENCE`, `DELETE_PREFERENCE`, `PREFERENCE_SAVED`, `PREFERENCE_DELETED`, `PREFERENCE_SAVE_FAILED` | `PREFERENCE_SAVED`, `PREFERENCE_DELETED`, `PREFERENCE_SAVE_FAILED` |
| `DigestMailer` | `EMAIL_SEND`, `EMAIL_SENDGRID_REPLIED`, `EMAIL_SENDGRID_FAILED`, `EMAIL_RESEND_REPLIED`, `EMAIL_RESEND_FAILED` | `EMAIL_SENT`, `EMAIL_SEND_FAILED`, `EMAIL_SENDGRID_HTTP_SEND`, `EMAIL_RESEND_HTTP_SEND` |
| `DigestMailerSendgridHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `DigestMailerResendHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `DigestMailerTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `DigestDrain` | `DIGEST_ROWS_LOADED`, `DIGEST_FAILED`, `DIGEST_ITEM_SENT`, `DIGEST_STEPPED`, `DIGEST_MAIL_FAILED` | `DIGEST_ROWS_LOADED`, `EMAIL_SEND`, `DIGEST_STEPPED`, `DIGEST_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PreferenceEditorButtonSubscribe` | `action` | `event` | Action |
| `PreferenceEditorButtonSubscribe` | `actionPayload` | `OpenSubscribePayload` | Action Payload |
| `PreferenceEditorButtonSubscribe` | `ariaBusy` | `boolean` | Aria-busy |
| `PreferenceEditorButtonSubscribe` | `ariaCurrent` | `string` | Aria-current |
| `PreferenceEditorButtonSubscribe` | `ariaDescribedby` | `string` | Aria-describedby |
| `PreferenceEditorButtonSubscribe` | `ariaExpanded` | `boolean` | Aria-expanded |
| `PreferenceEditorButtonSubscribe` | `ariaHidden` | `boolean` | Aria-hidden |
| `PreferenceEditorButtonSubscribe` | `ariaLabel` | `string` | Aria-label |
| `PreferenceEditorButtonSubscribe` | `ariaLabelledby` | `string` | Aria-labelledby |
| `PreferenceEditorButtonSubscribe` | `ariaLive` | `string` | Aria-live |
| `PreferenceEditorButtonSubscribe` | `ariaPressed` | `string` | Aria-pressed |
| `PreferenceEditorButtonSubscribe` | `ariaSelected` | `boolean` | Aria-selected |
| `PreferenceEditorButtonSubscribe` | `className` | `string` | Class Name |
| `PreferenceEditorButtonSubscribe` | `dir` | `string` | Dir |
| `PreferenceEditorButtonSubscribe` | `disabled` | `boolean` | Disabled |
| `PreferenceEditorButtonSubscribe` | `enter` | `string` | Enter |
| `PreferenceEditorButtonSubscribe` | `enterDelay` | `number` | Enter Delay |
| `PreferenceEditorButtonSubscribe` | `href` | `string` | Href |
| `PreferenceEditorButtonSubscribe` | `htmlType` | `string` | HTML Type |
| `PreferenceEditorButtonSubscribe` | `icon` | `icon` | Icon |
| `PreferenceEditorButtonSubscribe` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `PreferenceEditorButtonSubscribe` | `iconRight` | `icon` | Icon Right |
| `PreferenceEditorButtonSubscribe` | `isLoading` | `boolean` | Is Loading |
| `PreferenceEditorButtonSubscribe` | `label` | `string` | Label |
| `PreferenceEditorButtonSubscribe` | `lang` | `string` | Lang |
| `PreferenceEditorButtonSubscribe` | `role` | `string` | Role |
| `PreferenceEditorButtonSubscribe` | `size` | `string` | Size |
| `PreferenceEditorButtonSubscribe` | `skeleton` | `string` | Skeleton |
| `PreferenceEditorButtonSubscribe` | `tabIndex` | `number` | Tab Index |
| `PreferenceEditorButtonSubscribe` | `variant` | `string` | Variant |
| `PreferenceEditorButtonDigest` | `action` | `event` | Action |
| `PreferenceEditorButtonDigest` | `actionPayload` | `OpenDigestPayload` | Action Payload |
| `PreferenceEditorButtonDigest` | `ariaBusy` | `boolean` | Aria-busy |
| `PreferenceEditorButtonDigest` | `ariaCurrent` | `string` | Aria-current |
| `PreferenceEditorButtonDigest` | `ariaDescribedby` | `string` | Aria-describedby |
| `PreferenceEditorButtonDigest` | `ariaExpanded` | `boolean` | Aria-expanded |
| `PreferenceEditorButtonDigest` | `ariaHidden` | `boolean` | Aria-hidden |
| `PreferenceEditorButtonDigest` | `ariaLabel` | `string` | Aria-label |
| `PreferenceEditorButtonDigest` | `ariaLabelledby` | `string` | Aria-labelledby |
| `PreferenceEditorButtonDigest` | `ariaLive` | `string` | Aria-live |
| `PreferenceEditorButtonDigest` | `ariaPressed` | `string` | Aria-pressed |
| `PreferenceEditorButtonDigest` | `ariaSelected` | `boolean` | Aria-selected |
| `PreferenceEditorButtonDigest` | `className` | `string` | Class Name |
| `PreferenceEditorButtonDigest` | `dir` | `string` | Dir |
| `PreferenceEditorButtonDigest` | `disabled` | `boolean` | Disabled |
| `PreferenceEditorButtonDigest` | `enter` | `string` | Enter |
| `PreferenceEditorButtonDigest` | `enterDelay` | `number` | Enter Delay |
| `PreferenceEditorButtonDigest` | `href` | `string` | Href |
| `PreferenceEditorButtonDigest` | `htmlType` | `string` | HTML Type |
| `PreferenceEditorButtonDigest` | `icon` | `icon` | Icon |
| `PreferenceEditorButtonDigest` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `PreferenceEditorButtonDigest` | `iconRight` | `icon` | Icon Right |
| `PreferenceEditorButtonDigest` | `isLoading` | `boolean` | Is Loading |
| `PreferenceEditorButtonDigest` | `label` | `string` | Label |
| `PreferenceEditorButtonDigest` | `lang` | `string` | Lang |
| `PreferenceEditorButtonDigest` | `role` | `string` | Role |
| `PreferenceEditorButtonDigest` | `size` | `string` | Size |
| `PreferenceEditorButtonDigest` | `skeleton` | `string` | Skeleton |
| `PreferenceEditorButtonDigest` | `tabIndex` | `number` | Tab Index |
| `PreferenceEditorButtonDigest` | `variant` | `string` | Variant |
| `DigestMailer` | `fromEmail` | `string` | Default sender |
| `DigestMailer` | `statusText` | `Map<string,string>` | Status reasons |
| `DigestMailer` | `vendor` | `string` | Email vendor |
| `DigestMailerSendgridHttp` | `alpn` | `[string]` | ALPN |
| `DigestMailerSendgridHttp` | `bodyMethods` | `[string]` | Body methods |
| `DigestMailerSendgridHttp` | `chunkSizePattern` | `string` | Chunk size |
| `DigestMailerSendgridHttp` | `credential` | `secret` | Credential |
| `DigestMailerSendgridHttp` | `credentialEncode` | `string` | Credential encode |
| `DigestMailerSendgridHttp` | `credentialHeader` | `string` | Credential header |
| `DigestMailerSendgridHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `DigestMailerSendgridHttp` | `credentialIn` | `string` | Credential placement |
| `DigestMailerSendgridHttp` | `credentialName` | `string` | Credential name |
| `DigestMailerSendgridHttp` | `credentialOptional` | `boolean` | Credential optional |
| `DigestMailerSendgridHttp` | `credentialPrefix` | `string` | Credential prefix |
| `DigestMailerSendgridHttp` | `credentialScope` | `string` | Credential scope |
| `DigestMailerSendgridHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `DigestMailerSendgridHttp` | `framingHeaders` | `[string]` | Framing headers |
| `DigestMailerSendgridHttp` | `hexDigits` | `string` | Hex digits |
| `DigestMailerSendgridHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `DigestMailerSendgridHttp` | `keepAlive` | `boolean` | Keep the connection |
| `DigestMailerSendgridHttp` | `lengthPattern` | `string` | Content length |
| `DigestMailerSendgridHttp` | `maxBody` | `number` | Largest body |
| `DigestMailerSendgridHttp` | `maxHead` | `number` | Largest head |
| `DigestMailerSendgridHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `DigestMailerSendgridHttp` | `pool` | `string` | Connection pool |
| `DigestMailerSendgridHttp` | `poolUses` | `number` | Calls per pooled socket |
| `DigestMailerSendgridHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `DigestMailerSendgridHttp` | `recvBytes` | `number` | Read size |
| `DigestMailerSendgridHttp` | `serverName` | `string` | Server name |
| `DigestMailerSendgridHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `DigestMailerSendgridHttp` | `statusLinePattern` | `string` | Status line |
| `DigestMailerSendgridHttp` | `stepOwner` | `string` |  |
| `DigestMailerSendgridHttp` | `streams` | `[string]` | Streams |
| `DigestMailerSendgridHttp` | `targetPattern` | `string` | Target |
| `DigestMailerSendgridHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `DigestMailerSendgridHttp` | `tokenPattern` | `string` | Token |
| `DigestMailerSendgridHttp` | `valuePattern` | `string` | Header value |
| `DigestMailerResendHttp` | `alpn` | `[string]` | ALPN |
| `DigestMailerResendHttp` | `bodyMethods` | `[string]` | Body methods |
| `DigestMailerResendHttp` | `chunkSizePattern` | `string` | Chunk size |
| `DigestMailerResendHttp` | `credential` | `secret` | Credential |
| `DigestMailerResendHttp` | `credentialEncode` | `string` | Credential encode |
| `DigestMailerResendHttp` | `credentialHeader` | `string` | Credential header |
| `DigestMailerResendHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `DigestMailerResendHttp` | `credentialIn` | `string` | Credential placement |
| `DigestMailerResendHttp` | `credentialName` | `string` | Credential name |
| `DigestMailerResendHttp` | `credentialOptional` | `boolean` | Credential optional |
| `DigestMailerResendHttp` | `credentialPrefix` | `string` | Credential prefix |
| `DigestMailerResendHttp` | `credentialScope` | `string` | Credential scope |
| `DigestMailerResendHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `DigestMailerResendHttp` | `framingHeaders` | `[string]` | Framing headers |
| `DigestMailerResendHttp` | `hexDigits` | `string` | Hex digits |
| `DigestMailerResendHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `DigestMailerResendHttp` | `keepAlive` | `boolean` | Keep the connection |
| `DigestMailerResendHttp` | `lengthPattern` | `string` | Content length |
| `DigestMailerResendHttp` | `maxBody` | `number` | Largest body |
| `DigestMailerResendHttp` | `maxHead` | `number` | Largest head |
| `DigestMailerResendHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `DigestMailerResendHttp` | `pool` | `string` | Connection pool |
| `DigestMailerResendHttp` | `poolUses` | `number` | Calls per pooled socket |
| `DigestMailerResendHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `DigestMailerResendHttp` | `recvBytes` | `number` | Read size |
| `DigestMailerResendHttp` | `serverName` | `string` | Server name |
| `DigestMailerResendHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `DigestMailerResendHttp` | `statusLinePattern` | `string` | Status line |
| `DigestMailerResendHttp` | `stepOwner` | `string` |  |
| `DigestMailerResendHttp` | `streams` | `[string]` | Streams |
| `DigestMailerResendHttp` | `targetPattern` | `string` | Target |
| `DigestMailerResendHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `DigestMailerResendHttp` | `tokenPattern` | `string` | Token |
| `DigestMailerResendHttp` | `valuePattern` | `string` | Header value |
| `DigestMailerTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `DigestMailerTimeout` | `stepOwner` | `string` |  |
| `DigestMailerTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `DigestDrain` | `batchSize` | `number` | Rows read per drain pass |
| `DigestDrain` | `digestEnabled` | `boolean` | Deliver digests |
| `DigestDrain` | `digestSubject` | `string` | Digest email subject |
| `DigestDrain` | `minAgeHours` | `number` | Minimum age (hours) |

### `std-notification-preferences`

per-person notification preference store plus a consultable gate. Owns NotificationPreference rows (one per person + event key: channel override in_app/email/push/slack/sms/webhook, mode instant/digest/off, quiet-hours window 'HH:MM-HH:MM' such as 22:00-07:00). The PreferencesManage trait is standard CRUD over the store (list / create / update / delete, persisted, success/failure cascade arms): a data-grid browse plus ModalRecordModal create/edit forms whose SAVE carries the full row payload (std-list daisy-chain idiom). The PreferenceGate trait is the consult half other notify traits call: emit CHECK_PREFERENCE { personId, eventKey } and the gate fetches the matching row (a row whose eventKey is blank applies to every event) and answers PREFERENCE_RESOLVED { personId, eventKey, channel, mode, suppressed } — suppressed is true only when the row's quietHours window covers the current hour; mode 'digest' rides on the verdict for the caller to defer. Default policy: no matching row — or a failed lookup — resolves fail-open to { channel: in_app, mode: instant, suppressed: false }; the absence of a preference never silences a notification.

```clojure
uses NotificationPreferences from "std/behaviors/std-notification-preferences"
```

Entity: `NotificationPreference` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PreferencesManage` | `PreferencesLoaded`, `PreferencesLoadFailed`, `DELETE`, `DO_CREATE`, `DO_UPDATE`, `PreferenceSaved`, `PreferenceDeleted`, `PreferenceSaveFailed`, `REFETCH_PAGE`, `RETRY` | `CREATE`, `EDIT`, `DELETE`, `PreferencesLoaded`, `PreferencesLoadFailed`, `PreferenceSaved`, `PreferenceSaveFailed`, `PreferenceDeleted` |
| `PreferenceCreateModel` | `ModalOptionsLoaded`, `ModalOptionsFailed`, `ModalAskNext`, `PREFERENCE_CREATED`, `ModalRecordLoadFailed`, `SEED`, `CREATE`, `ModalRecordLoaded`, `CLOSE`, `SUBMIT`, `SAVED`, `SAVE_REJECTED` | `PREFERENCE_CREATED`, `MODAL_SCENE`, `ModalRecordLoadFailed`, `ModalRecordLoaded`, `ModalOptionsLoaded`, `ModalOptionsFailed`, `ModalAskNext` |
| `PreferenceCreate` | `MODAL_SCENE`, `FORM_SUBMIT`, `CLOSE` | `SAVE_PRESSED`, `CLOSE_PRESSED` |
| `PreferenceEditModel` | `ModalOptionsLoaded`, `ModalOptionsFailed`, `ModalAskNext`, `PREFERENCE_UPDATED`, `ModalRecordLoadFailed`, `SEED`, `EDIT`, `ModalRecordLoaded`, `CLOSE`, `SUBMIT`, `SAVED`, `SAVE_REJECTED` | `PREFERENCE_UPDATED`, `MODAL_SCENE`, `ModalRecordLoadFailed`, `ModalRecordLoaded`, `ModalOptionsLoaded`, `ModalOptionsFailed`, `ModalAskNext` |
| `PreferenceEdit` | `MODAL_SCENE`, `FORM_SUBMIT`, `CLOSE` | `SAVE_PRESSED`, `CLOSE_PRESSED` |
| `PreferenceGate` | `CHECK_PREFERENCE`, `PREFERENCE_ROWS_LOADED`, `PREFERENCE_CHECK_FAILED` | `PREFERENCE_RESOLVED`, `PREFERENCE_ROWS_LOADED`, `PREFERENCE_CHECK_FAILED` |
| `NotificationSettings` | `SettingsRowsLoaded`, `LEVEL_CHOSEN`, `PAUSE`, `QUIET_START_CHOSEN`, `QUIET_END_CHOSEN`, `QUIET_OFF`, `CHANNEL_CHOSEN`, `MODULE_LEVEL_CHOSEN`, `ENABLE_PUSH`, `SETTINGS_SAVED`, `SETTINGS_SAVE_FAILED`, `SettingsLoadFailed` | `PUSH_ENABLE_REQUESTED`, `SETTINGS_SAVED`, `SETTINGS_SAVE_FAILED`, `SettingsRowsLoaded`, `SettingsLoadFailed` |
| `DeliveryGate` | `DELIVER_REQUESTED`, `GateRowsLoaded`, `GateLoadFailed` | `DELIVER_ALLOWED`, `DELIVER_EXTERNAL`, `GateRowsLoaded`, `GateLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PreferencesManage` | `channelLabels` | `Map<string,string>` | Channel labels |
| `PreferencesManage` | `channels` | `[string]` | Allowed delivery channels |
| `PreferencesManage` | `emptyDescription` | `string` | Empty list description |
| `PreferencesManage` | `emptyTitle` | `string` | Empty list title |
| `PreferencesManage` | `eventLabels` | `Map<string,string>` | Event labels |
| `PreferencesManage` | `itemActions` | `[ItemAction]` | Row actions |
| `PreferencesManage` | `itemClickEvent` | `event` | Row click |
| `PreferencesManage` | `modeLabels` | `Map<string,string>` | Mode labels |
| `PreferencesManage` | `ownOnly` | `boolean` | Only the viewer's own preferences |
| `PreferencesManage` | `pageSize` | `number` | How many preferences to fetch per page? |
| `PreferencesManage` | `tableLook` | `string` | Table look |
| `PreferencesManage` | `title` | `string` | Section title |
| `PreferencesManage` | `viewerRole` | `string` | Viewer's role |
| `PreferenceCreateModel` | `awaitSave` | `boolean` | Keep the form open until the save is confirmed? |
| `PreferenceCreateModel` | `fields` | `[field]` | Which fields does the form show? |
| `PreferenceCreateModel` | `maxRows` | `number` | Most rows per load |
| `PreferenceCreateModel` | `mode` | `string` | Is this for creating or editing? |
| `PreferenceCreateModel` | `relationFields` | `[std-modal::ModalRelationField]` | Which relation fields does the form pick from? |
| `PreferenceCreateModel` | `relationScopes` | `Map<string,string>` | Which field of a related row does each relation option carry? |
| `PreferenceCreateModel` | `relationsData` | `Map<string,[std-modal::ModalRelationOption]>` | Which options are authored for a relation field? |
| `PreferenceCreateModel` | `reopenOnOpen` | `boolean` | Does a second Open repaint the open form? |
| `PreferenceCreateModel` | `savedMessage` | `string` | What should the confirmation say? |
| `PreferenceCreate` | `conditionalFields` | `Map<string,SExpr>` | Which fields show only under a condition? |
| `PreferenceCreate` | `descriptionHints` | `boolean` | Should each field show its schema description as help text? |
| `PreferenceCreate` | `detailPattern` | `pattern` | Layout pattern |
| `PreferenceCreate` | `detailSlot` | `slot` | Render slot |
| `PreferenceCreate` | `fieldOverrides` | `[std-modal::ModalFieldOverride]` | Any per-field display copy overrides? |
| `PreferenceCreate` | `fields` | `[field]` | Which fields appear in the form? |
| `PreferenceCreate` | `icon` | `string` | Which icon appears in the modal header? |
| `PreferenceCreate` | `relationOptions` | `Map<string,SExpr>` | Which options does a relation field offer? |
| `PreferenceCreate` | `relationScopes` | `Map<string,string>` | Which field of a related row does each relation option carry? |
| `PreferenceCreate` | `sections` | `[std-modal::ModalSection]` | Which fieldsets group the fields? |
| `PreferenceCreate` | `submitLabel` | `string` | What should the submit button say? |
| `PreferenceCreate` | `title` | `string` | What should the modal heading say? |
| `PreferenceEditModel` | `awaitSave` | `boolean` | Keep the form open until the save is confirmed? |
| `PreferenceEditModel` | `fields` | `[field]` | Which fields does the form show? |
| `PreferenceEditModel` | `maxRows` | `number` | Most rows per load |
| `PreferenceEditModel` | `mode` | `string` | Is this for creating or editing? |
| `PreferenceEditModel` | `relationFields` | `[std-modal::ModalRelationField]` | Which relation fields does the form pick from? |
| `PreferenceEditModel` | `relationScopes` | `Map<string,string>` | Which field of a related row does each relation option carry? |
| `PreferenceEditModel` | `relationsData` | `Map<string,[std-modal::ModalRelationOption]>` | Which options are authored for a relation field? |
| `PreferenceEditModel` | `reopenOnOpen` | `boolean` | Does a second Open repaint the open form? |
| `PreferenceEditModel` | `savedMessage` | `string` | What should the confirmation say? |
| `PreferenceEdit` | `conditionalFields` | `Map<string,SExpr>` | Which fields show only under a condition? |
| `PreferenceEdit` | `descriptionHints` | `boolean` | Should each field show its schema description as help text? |
| `PreferenceEdit` | `detailPattern` | `pattern` | Layout pattern |
| `PreferenceEdit` | `detailSlot` | `slot` | Render slot |
| `PreferenceEdit` | `fieldOverrides` | `[std-modal::ModalFieldOverride]` | Any per-field display copy overrides? |
| `PreferenceEdit` | `fields` | `[field]` | Which fields appear in the form? |
| `PreferenceEdit` | `icon` | `string` | Which icon appears in the modal header? |
| `PreferenceEdit` | `relationOptions` | `Map<string,SExpr>` | Which options does a relation field offer? |
| `PreferenceEdit` | `relationScopes` | `Map<string,string>` | Which field of a related row does each relation option carry? |
| `PreferenceEdit` | `sections` | `[std-modal::ModalSection]` | Which fieldsets group the fields? |
| `PreferenceEdit` | `submitLabel` | `string` | What should the submit button say? |
| `PreferenceEdit` | `title` | `string` | What should the modal heading say? |
| `PreferenceGate` | `eventKey` | `string` | Event key |
| `PreferenceGate` | `maxRows` | `number` | Preference rows per lookup |
| `NotificationSettings` | `channelHelp` | `string` |  |
| `NotificationSettings` | `channelLabels` | `Map<string,string>` | Channel labels |
| `NotificationSettings` | `channelTitle` | `string` |  |
| `NotificationSettings` | `channels` | `[string]` | Delivery channels offered |
| `NotificationSettings` | `levelAllLabel` | `string` |  |
| `NotificationSettings` | `levelDirectLabel` | `string` |  |
| `NotificationSettings` | `levelHelp` | `string` |  |
| `NotificationSettings` | `levelNothingLabel` | `string` |  |
| `NotificationSettings` | `levelTitle` | `string` |  |
| `NotificationSettings` | `moduleDefaultLabel` | `string` |  |
| `NotificationSettings` | `moduleOffLabel` | `string` |  |
| `NotificationSettings` | `modules` | `[NotifyModule]` | Modules with their own level |
| `NotificationSettings` | `modulesHelp` | `string` |  |
| `NotificationSettings` | `modulesTitle` | `string` |  |
| `NotificationSettings` | `pauseHelp` | `string` |  |
| `NotificationSettings` | `pauseOptions` | `[PauseOption]` |  |
| `NotificationSettings` | `pauseTitle` | `string` |  |
| `NotificationSettings` | `pausedUntilLabel` | `string` |  |
| `NotificationSettings` | `pushEnableLabel` | `string` |  |
| `NotificationSettings` | `quietFromLabel` | `string` |  |
| `NotificationSettings` | `quietHelp` | `string` |  |
| `NotificationSettings` | `quietOffLabel` | `string` |  |
| `NotificationSettings` | `quietTitle` | `string` |  |
| `NotificationSettings` | `quietUntilLabel` | `string` |  |
| `NotificationSettings` | `resumeLabel` | `string` |  |
| `NotificationSettings` | `rulesLink` | `RulesLink` | Link to the per-event delivery rules |
| `NotificationSettings` | `savedMessage` | `string` |  |
| `NotificationSettings` | `settingsTitle` | `string` |  |
| `NotificationSettings` | `showRules` | `boolean` | Link to the per-event delivery rules? |
| `DeliveryGate` | `directEventKeys` | `[string]` | Event keys addressed to the person |
| `DeliveryGate` | `maxRows` | `number` |  |
| `DeliveryGate` | `modules` | `[NotifyModule]` | Modules with their own level |

### `std-notify-on-event`

cross-orbital wiring atom. Subscribes to events from another orbital (e.g. CheckoutOrbital emits OrderPlaced, OrderRecordOrbital reacts via this atom) and dispatches a notification. Use when one orbital needs to react to or be notified about events that happen in another orbital — the wiring goes through this atom's `EventOccurred` listener which the molecule renames via traitOverrides.events to the upstream event name. Dispatch gates on `guardOp`: `eq` (default) does string-equality on `triggerStatus` against the upstream event's `status` field; `gt`/`lt`/`gte`/`lte` instead numerically compare `guardField` (read from the event's `data` payload) against `guardValue`, for threshold-crossing asks such as low-stock alerts. Resolves recipients from `recipients` (every entry, notified one after another through the per-recipient checks; `audience: subscribers` instead notifies every user holding a PushSubscription row, and `excludeActor` leaves out the acting user), falling back to `fallbackRecipient` when set, or `@user.id` otherwise. Skips dispatch when the recipient is in `suppressionList`. Delivery consults std-notification-center data before dispatching: per-person NotificationPreference rows (matched on `personId` = recipient and `eventKey` = this listener's `eventKey`, blank = all) can mute (`mode: off`), defer to the digest drain (`mode: digest`), override the channel, or impose per-user quiet hours (a 'HH:MM-HH:MM' window, blank = none); the atom-level `quietStartHour`/`quietEndHour` window and the `frequencyCapPerWeek` rolling cap (counted against dispatched NotificationRecord audit rows for the same recipient + channel) suppress likewise. Every suppression persists an honest audit row (`dispatched: false` with the reason in `error`: quiet-hours / digest-deferred / muted-by-preference / frequency-cap / no-push-subscription) which std-notification-center's digest cycle drains later. Channels: `in-app` emits the `notify` toast; `email` and `sms` dispatch through std-email (EMAIL_SEND) and std-twilio (TWILIO_SEND_SMS), `webhook` through call-service (webhook.send); `push` looks up the recipient's PushSubscription row (owned by std-notification-center) and dispatches web-push through std-push (PUSH_SEND) (`pushTitle` falls back to `template`; `pushDeepLink`/`pushIcon` optional). The audit row's `dispatched` flag is honest — true only once the service call succeeds.

```clojure
uses NotifyOnEvent from "std/behaviors/std-notify-on-event"
```

Entity: `NotificationRecord` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `NotifyEmailApi` | `EMAIL_SEND`, `EMAIL_SENDGRID_REPLIED`, `EMAIL_SENDGRID_FAILED`, `EMAIL_RESEND_REPLIED`, `EMAIL_RESEND_FAILED` | `EMAIL_SENT`, `EMAIL_SEND_FAILED`, `EMAIL_SENDGRID_HTTP_SEND`, `EMAIL_RESEND_HTTP_SEND` |
| `NotifyEmailApiSendgridHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifyEmailApiResendHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifyEmailApiTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `NotifySmsApi` | `TWILIO_SEND_SMS`, `TWILIO_SMS_REPLIED`, `TWILIO_SMS_HTTP_FAILED`, `TWILIO_SEND_WHATSAPP`, `TWILIO_WHATSAPP_REPLIED`, `TWILIO_WHATSAPP_HTTP_FAILED` | `TWILIO_HTTP_SEND`, `TWILIO_SMS_RESULT`, `TWILIO_SMS_FAILED`, `TWILIO_WHATSAPP_RESULT`, `TWILIO_WHATSAPP_FAILED` |
| `NotifySmsApiHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifySmsApiTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `NotifyPushApi` | `PUSH_SEND`, `VAPID_READ`, `VAPID_UNREAD`, `PUSH_SEND_READY`, `PUSH_CHECKED`, `PUSH_SALT_FAILED`, `PUSH_SALT_DRAWN`, `PUSH_ENCRYPT`, `PUSH_SIGN`, `PUSH_SEND_REPLIED`, `PUSH_SEND_HTTP_FAILED` | `PUSH_SEND_RESULT`, `PUSH_SEND_FAILED`, `PUSH_CHECKED`, `PUSH_ENCRYPT`, `PUSH_SIGN`, `PUSH_HTTP_SEND`, `PUSH_SALT_DRAWN`, `PUSH_SALT_FAILED`, `PUSH_SEND_READY`, `VAPID_READ`, `VAPID_UNREAD` |
| `NotifyPushFcmHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifyPushAndroidHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifyPushMozillaHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifyPushAppleHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifyPushWnsHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifyFcmApi` | `FCM_SEND`, `FCM_DISPATCH`, `FCM_REPLIED`, `FCM_HTTP_FAILED`, `FCM_CONNECTED`, `FCM_CONNECT_FAILED` | `FCM_SEND_RESULT`, `FCM_SEND_FAILED`, `FCM_HTTP_SEND`, `FCM_DISPATCH`, `FCM_CONNECTED`, `FCM_CONNECT_FAILED` |
| `NotifyFcmHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifyFcmHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `NotifyWebhookApi` | `WEBHOOK_SEND`, `WEBHOOK_ATTEMPT`, `WEBHOOK_REPLIED`, `WEBHOOK_UNREACHABLE`, `WEBHOOK_SECRET_MISSING`, `WEBHOOK_GAVE_UP` | `WEBHOOK_SECRET_MISSING`, `WEBHOOK_RESULT`, `WEBHOOK_FAILED`, `WEBHOOK_HTTP_SEND`, `WEBHOOK_RETRY_START`, `WEBHOOK_RETRY_SUCCEEDED`, `WEBHOOK_RETRY_FAILED` |
| `NotifyWebhookApiHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `NotifyWebhookApiTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `NotifyWebhookRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `NotifyOnEventListener` | `EventOccurred`, `NOTIFY_AUDIENCE_LOADED`, `NOTIFY_NEXT`, `NOTIFY_RECORDED`, `NOTIFY_SKIPPED`, `NOTIFY_HANDED_OFF`, `NOTIFY_SEND_FAILED`, `NOTIFY_PREFS_LOADED`, `NOTIFY_CAP_LOADED`, `NOTIFY_SMS_SENT`, `NOTIFY_SMS_FAILED`, `NOTIFY_WEBHOOK_SENT`, `NOTIFY_WEBHOOK_FAILED`, `NOTIFY_LOOKUP_FAILED`, `NOTIFY_WRITE_FAILED` | `NOTIFY_TOAST`, `NotificationDispatched`, `NOTIFY_PREFS_LOADED`, `NOTIFY_CAP_LOADED`, `NOTIFY_AUDIENCE_LOADED`, `NOTIFY_NEXT`, `NOTIFY_RECORDED`, `NOTIFY_SKIPPED`, `CHANNEL_DELIVER`, `TWILIO_SEND_SMS`, `WEBHOOK_SEND`, `NOTIFY_LOOKUP_FAILED`, `NOTIFY_WRITE_FAILED` |
| `ChannelSender` | `CHANNEL_DELIVER`, `SEND_NEXT`, `SEND_PERSON_LOADED`, `SEND_ADDRESS_READY`, `SEND_PUSH_SUBS`, `SEND_PUSH_NEXT`, `SEND_EMAIL_SENT`, `SEND_PUSH_SENT`, `SEND_EMAIL_FAILED`, `SEND_PUSH_FAILED`, `SEND_LOOKUP_FAILED`, `SEND_RECORDED`, `SEND_WRITE_FAILED` | `CHANNEL_SETTLED`, `CHANNEL_SEND_FAILED`, `EMAIL_SEND`, `PUSH_SEND`, `FCM_SEND`, `SEND_NEXT`, `SEND_ADDRESS_READY`, `SEND_PUSH_NEXT`, `SEND_PERSON_LOADED`, `SEND_PUSH_SUBS`, `SEND_RECORDED`, `SEND_LOOKUP_FAILED`, `SEND_WRITE_FAILED` |
| `InboxDelivery` | `INBOX_DELIVER`, `INBOX_DELIVER_MANY` | `INBOX_DELIVERED`, `INBOX_BATCH_DELIVERED`, `INBOX_DELIVERY_FAILED` |
| `InboxListModel` | `BrowseItemLoadedFetched`, `RowsIncluded`, `SET_SCOPE`, `BrowseItemLoaded`, `BrowseItemLoadFailed`, `REFETCH_QUERY`, `BrowseItemRelatedLoaded`, `REFETCH_FILTER`, `APPLY_FILTERS`, `REFETCH_PAGE`, `BrowseFiltersReapplied`, `BROWSE_RESHOW` | `BrowseFiltersReapplied`, `IncludeRows`, `BrowseItemLoadedFetched`, `BROWSE_ASK`, `BROWSE_ROWS`, `BrowseItemRelatedLoaded`, `BrowseItemLoaded`, `BrowseItemLoadFailed`, `BROWSE_SCENE` |
| `InboxList` | `BROWSE_SCENE`, `VIEW`, `CLOSE`, `REFETCH_QUERY`, `REFETCH_FILTER`, `REFETCH_PAGE` | `BrowseMasterRows`, `VIEW`, `EDIT`, `TOGGLE`, `DELETE`, `REFETCH_QUERY_PRESSED`, `REFETCH_FILTER_PRESSED`, `REFETCH_PAGE_PRESSED`, `BROWSE_RESHOW_PRESSED` |
| `InboxActions` | `MARK_READ`, `OPEN_NOTIFICATION`, `OPEN_SUBJECT`, `MARK_ALL_READ`, `InboxUnreadForMarkAll`, `INBOX_ALL_MARKED_READ`, `INBOX_WRITE_FAILED` | `InboxUnreadForMarkAll`, `INBOX_ALL_MARKED_READ`, `SUBJECT_OPENED`, `NOTIFICATION_READ`, `INBOX_WRITE_FAILED` |
| `NotifyToaster` | `SHOW_TOAST` | none |
| `MasterListView` | `DataListLoadFailed`, `DataListLoaded` | `VIEW` |
| `BrowseItemBrowseInlineBrowseKeptView2` | `BROWSE_KEPT`, `BROWSE_LIVE` | `BROWSE_ASK`, `VIEW` |
| `BrowseItemBrowseInlineBrowseKeptView1` | `BROWSE_KEPT`, `BROWSE_LIVE` | `BROWSE_ASK`, `VIEW` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `NotifyEmailApi` | `fromEmail` | `string` | Default sender |
| `NotifyEmailApi` | `statusText` | `Map<string,string>` | Status reasons |
| `NotifyEmailApi` | `vendor` | `string` | Email vendor |
| `NotifyEmailApiSendgridHttp` | `alpn` | `[string]` | ALPN |
| `NotifyEmailApiSendgridHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifyEmailApiSendgridHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifyEmailApiSendgridHttp` | `credential` | `secret` | Credential |
| `NotifyEmailApiSendgridHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifyEmailApiSendgridHttp` | `credentialHeader` | `string` | Credential header |
| `NotifyEmailApiSendgridHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifyEmailApiSendgridHttp` | `credentialIn` | `string` | Credential placement |
| `NotifyEmailApiSendgridHttp` | `credentialName` | `string` | Credential name |
| `NotifyEmailApiSendgridHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifyEmailApiSendgridHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifyEmailApiSendgridHttp` | `credentialScope` | `string` | Credential scope |
| `NotifyEmailApiSendgridHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifyEmailApiSendgridHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifyEmailApiSendgridHttp` | `hexDigits` | `string` | Hex digits |
| `NotifyEmailApiSendgridHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifyEmailApiSendgridHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifyEmailApiSendgridHttp` | `lengthPattern` | `string` | Content length |
| `NotifyEmailApiSendgridHttp` | `maxBody` | `number` | Largest body |
| `NotifyEmailApiSendgridHttp` | `maxHead` | `number` | Largest head |
| `NotifyEmailApiSendgridHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifyEmailApiSendgridHttp` | `pool` | `string` | Connection pool |
| `NotifyEmailApiSendgridHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifyEmailApiSendgridHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifyEmailApiSendgridHttp` | `recvBytes` | `number` | Read size |
| `NotifyEmailApiSendgridHttp` | `serverName` | `string` | Server name |
| `NotifyEmailApiSendgridHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifyEmailApiSendgridHttp` | `statusLinePattern` | `string` | Status line |
| `NotifyEmailApiSendgridHttp` | `stepOwner` | `string` |  |
| `NotifyEmailApiSendgridHttp` | `streams` | `[string]` | Streams |
| `NotifyEmailApiSendgridHttp` | `targetPattern` | `string` | Target |
| `NotifyEmailApiSendgridHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifyEmailApiSendgridHttp` | `tokenPattern` | `string` | Token |
| `NotifyEmailApiSendgridHttp` | `valuePattern` | `string` | Header value |
| `NotifyEmailApiResendHttp` | `alpn` | `[string]` | ALPN |
| `NotifyEmailApiResendHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifyEmailApiResendHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifyEmailApiResendHttp` | `credential` | `secret` | Credential |
| `NotifyEmailApiResendHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifyEmailApiResendHttp` | `credentialHeader` | `string` | Credential header |
| `NotifyEmailApiResendHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifyEmailApiResendHttp` | `credentialIn` | `string` | Credential placement |
| `NotifyEmailApiResendHttp` | `credentialName` | `string` | Credential name |
| `NotifyEmailApiResendHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifyEmailApiResendHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifyEmailApiResendHttp` | `credentialScope` | `string` | Credential scope |
| `NotifyEmailApiResendHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifyEmailApiResendHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifyEmailApiResendHttp` | `hexDigits` | `string` | Hex digits |
| `NotifyEmailApiResendHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifyEmailApiResendHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifyEmailApiResendHttp` | `lengthPattern` | `string` | Content length |
| `NotifyEmailApiResendHttp` | `maxBody` | `number` | Largest body |
| `NotifyEmailApiResendHttp` | `maxHead` | `number` | Largest head |
| `NotifyEmailApiResendHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifyEmailApiResendHttp` | `pool` | `string` | Connection pool |
| `NotifyEmailApiResendHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifyEmailApiResendHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifyEmailApiResendHttp` | `recvBytes` | `number` | Read size |
| `NotifyEmailApiResendHttp` | `serverName` | `string` | Server name |
| `NotifyEmailApiResendHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifyEmailApiResendHttp` | `statusLinePattern` | `string` | Status line |
| `NotifyEmailApiResendHttp` | `stepOwner` | `string` |  |
| `NotifyEmailApiResendHttp` | `streams` | `[string]` | Streams |
| `NotifyEmailApiResendHttp` | `targetPattern` | `string` | Target |
| `NotifyEmailApiResendHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifyEmailApiResendHttp` | `tokenPattern` | `string` | Token |
| `NotifyEmailApiResendHttp` | `valuePattern` | `string` | Header value |
| `NotifyEmailApiTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `NotifyEmailApiTimeout` | `stepOwner` | `string` |  |
| `NotifyEmailApiTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `NotifySmsApi` | `accountSid` | `string` | Account SID |
| `NotifySmsApi` | `phoneNumber` | `string` | Sender phone number |
| `NotifySmsApiHttp` | `alpn` | `[string]` | ALPN |
| `NotifySmsApiHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifySmsApiHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifySmsApiHttp` | `credential` | `secret` | Credential |
| `NotifySmsApiHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifySmsApiHttp` | `credentialHeader` | `string` | Credential header |
| `NotifySmsApiHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifySmsApiHttp` | `credentialIn` | `string` | Credential placement |
| `NotifySmsApiHttp` | `credentialName` | `string` | Credential name |
| `NotifySmsApiHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifySmsApiHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifySmsApiHttp` | `credentialScope` | `string` | Credential scope |
| `NotifySmsApiHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifySmsApiHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifySmsApiHttp` | `hexDigits` | `string` | Hex digits |
| `NotifySmsApiHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifySmsApiHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifySmsApiHttp` | `lengthPattern` | `string` | Content length |
| `NotifySmsApiHttp` | `maxBody` | `number` | Largest body |
| `NotifySmsApiHttp` | `maxHead` | `number` | Largest head |
| `NotifySmsApiHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifySmsApiHttp` | `pool` | `string` | Connection pool |
| `NotifySmsApiHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifySmsApiHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifySmsApiHttp` | `recvBytes` | `number` | Read size |
| `NotifySmsApiHttp` | `serverName` | `string` | Server name |
| `NotifySmsApiHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifySmsApiHttp` | `statusLinePattern` | `string` | Status line |
| `NotifySmsApiHttp` | `stepOwner` | `string` |  |
| `NotifySmsApiHttp` | `streams` | `[string]` | Streams |
| `NotifySmsApiHttp` | `targetPattern` | `string` | Target |
| `NotifySmsApiHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifySmsApiHttp` | `tokenPattern` | `string` | Token |
| `NotifySmsApiHttp` | `valuePattern` | `string` | Header value |
| `NotifySmsApiTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `NotifySmsApiTimeout` | `stepOwner` | `string` |  |
| `NotifySmsApiTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `NotifyPushApi` | `epoch` | `instant` | Epoch |
| `NotifyPushApi` | `privateKeyCredential` | `secret` | VAPID private key credential |
| `NotifyPushApi` | `pushHosts` | `[string]` | Push service hosts |
| `NotifyPushApi` | `tokenLifetimeSeconds` | `number` | VAPID token lifetime |
| `NotifyPushApi` | `ttlSeconds` | `number` | Time to live |
| `NotifyPushApi` | `urgency` | `string` | Urgency |
| `NotifyPushApi` | `vapidSubject` | `string` | VAPID subject |
| `NotifyPushFcmHttp` | `alpn` | `[string]` | ALPN |
| `NotifyPushFcmHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifyPushFcmHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifyPushFcmHttp` | `credential` | `secret` | Credential |
| `NotifyPushFcmHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifyPushFcmHttp` | `credentialHeader` | `string` | Credential header |
| `NotifyPushFcmHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifyPushFcmHttp` | `credentialIn` | `string` | Credential placement |
| `NotifyPushFcmHttp` | `credentialName` | `string` | Credential name |
| `NotifyPushFcmHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifyPushFcmHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifyPushFcmHttp` | `credentialScope` | `string` | Credential scope |
| `NotifyPushFcmHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifyPushFcmHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifyPushFcmHttp` | `hexDigits` | `string` | Hex digits |
| `NotifyPushFcmHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifyPushFcmHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifyPushFcmHttp` | `lengthPattern` | `string` | Content length |
| `NotifyPushFcmHttp` | `maxBody` | `number` | Largest body |
| `NotifyPushFcmHttp` | `maxHead` | `number` | Largest head |
| `NotifyPushFcmHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifyPushFcmHttp` | `pool` | `string` | Connection pool |
| `NotifyPushFcmHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifyPushFcmHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifyPushFcmHttp` | `recvBytes` | `number` | Read size |
| `NotifyPushFcmHttp` | `serverName` | `string` | Server name |
| `NotifyPushFcmHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifyPushFcmHttp` | `statusLinePattern` | `string` | Status line |
| `NotifyPushFcmHttp` | `stepOwner` | `string` |  |
| `NotifyPushFcmHttp` | `streams` | `[string]` | Streams |
| `NotifyPushFcmHttp` | `targetPattern` | `string` | Target |
| `NotifyPushFcmHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifyPushFcmHttp` | `tokenPattern` | `string` | Token |
| `NotifyPushFcmHttp` | `valuePattern` | `string` | Header value |
| `NotifyPushAndroidHttp` | `alpn` | `[string]` | ALPN |
| `NotifyPushAndroidHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifyPushAndroidHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifyPushAndroidHttp` | `credential` | `secret` | Credential |
| `NotifyPushAndroidHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifyPushAndroidHttp` | `credentialHeader` | `string` | Credential header |
| `NotifyPushAndroidHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifyPushAndroidHttp` | `credentialIn` | `string` | Credential placement |
| `NotifyPushAndroidHttp` | `credentialName` | `string` | Credential name |
| `NotifyPushAndroidHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifyPushAndroidHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifyPushAndroidHttp` | `credentialScope` | `string` | Credential scope |
| `NotifyPushAndroidHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifyPushAndroidHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifyPushAndroidHttp` | `hexDigits` | `string` | Hex digits |
| `NotifyPushAndroidHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifyPushAndroidHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifyPushAndroidHttp` | `lengthPattern` | `string` | Content length |
| `NotifyPushAndroidHttp` | `maxBody` | `number` | Largest body |
| `NotifyPushAndroidHttp` | `maxHead` | `number` | Largest head |
| `NotifyPushAndroidHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifyPushAndroidHttp` | `pool` | `string` | Connection pool |
| `NotifyPushAndroidHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifyPushAndroidHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifyPushAndroidHttp` | `recvBytes` | `number` | Read size |
| `NotifyPushAndroidHttp` | `serverName` | `string` | Server name |
| `NotifyPushAndroidHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifyPushAndroidHttp` | `statusLinePattern` | `string` | Status line |
| `NotifyPushAndroidHttp` | `stepOwner` | `string` |  |
| `NotifyPushAndroidHttp` | `streams` | `[string]` | Streams |
| `NotifyPushAndroidHttp` | `targetPattern` | `string` | Target |
| `NotifyPushAndroidHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifyPushAndroidHttp` | `tokenPattern` | `string` | Token |
| `NotifyPushAndroidHttp` | `valuePattern` | `string` | Header value |
| `NotifyPushMozillaHttp` | `alpn` | `[string]` | ALPN |
| `NotifyPushMozillaHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifyPushMozillaHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifyPushMozillaHttp` | `credential` | `secret` | Credential |
| `NotifyPushMozillaHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifyPushMozillaHttp` | `credentialHeader` | `string` | Credential header |
| `NotifyPushMozillaHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifyPushMozillaHttp` | `credentialIn` | `string` | Credential placement |
| `NotifyPushMozillaHttp` | `credentialName` | `string` | Credential name |
| `NotifyPushMozillaHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifyPushMozillaHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifyPushMozillaHttp` | `credentialScope` | `string` | Credential scope |
| `NotifyPushMozillaHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifyPushMozillaHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifyPushMozillaHttp` | `hexDigits` | `string` | Hex digits |
| `NotifyPushMozillaHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifyPushMozillaHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifyPushMozillaHttp` | `lengthPattern` | `string` | Content length |
| `NotifyPushMozillaHttp` | `maxBody` | `number` | Largest body |
| `NotifyPushMozillaHttp` | `maxHead` | `number` | Largest head |
| `NotifyPushMozillaHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifyPushMozillaHttp` | `pool` | `string` | Connection pool |
| `NotifyPushMozillaHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifyPushMozillaHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifyPushMozillaHttp` | `recvBytes` | `number` | Read size |
| `NotifyPushMozillaHttp` | `serverName` | `string` | Server name |
| `NotifyPushMozillaHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifyPushMozillaHttp` | `statusLinePattern` | `string` | Status line |
| `NotifyPushMozillaHttp` | `stepOwner` | `string` |  |
| `NotifyPushMozillaHttp` | `streams` | `[string]` | Streams |
| `NotifyPushMozillaHttp` | `targetPattern` | `string` | Target |
| `NotifyPushMozillaHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifyPushMozillaHttp` | `tokenPattern` | `string` | Token |
| `NotifyPushMozillaHttp` | `valuePattern` | `string` | Header value |
| `NotifyPushAppleHttp` | `alpn` | `[string]` | ALPN |
| `NotifyPushAppleHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifyPushAppleHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifyPushAppleHttp` | `credential` | `secret` | Credential |
| `NotifyPushAppleHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifyPushAppleHttp` | `credentialHeader` | `string` | Credential header |
| `NotifyPushAppleHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifyPushAppleHttp` | `credentialIn` | `string` | Credential placement |
| `NotifyPushAppleHttp` | `credentialName` | `string` | Credential name |
| `NotifyPushAppleHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifyPushAppleHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifyPushAppleHttp` | `credentialScope` | `string` | Credential scope |
| `NotifyPushAppleHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifyPushAppleHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifyPushAppleHttp` | `hexDigits` | `string` | Hex digits |
| `NotifyPushAppleHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifyPushAppleHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifyPushAppleHttp` | `lengthPattern` | `string` | Content length |
| `NotifyPushAppleHttp` | `maxBody` | `number` | Largest body |
| `NotifyPushAppleHttp` | `maxHead` | `number` | Largest head |
| `NotifyPushAppleHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifyPushAppleHttp` | `pool` | `string` | Connection pool |
| `NotifyPushAppleHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifyPushAppleHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifyPushAppleHttp` | `recvBytes` | `number` | Read size |
| `NotifyPushAppleHttp` | `serverName` | `string` | Server name |
| `NotifyPushAppleHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifyPushAppleHttp` | `statusLinePattern` | `string` | Status line |
| `NotifyPushAppleHttp` | `stepOwner` | `string` |  |
| `NotifyPushAppleHttp` | `streams` | `[string]` | Streams |
| `NotifyPushAppleHttp` | `targetPattern` | `string` | Target |
| `NotifyPushAppleHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifyPushAppleHttp` | `tokenPattern` | `string` | Token |
| `NotifyPushAppleHttp` | `valuePattern` | `string` | Header value |
| `NotifyPushWnsHttp` | `alpn` | `[string]` | ALPN |
| `NotifyPushWnsHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifyPushWnsHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifyPushWnsHttp` | `credential` | `secret` | Credential |
| `NotifyPushWnsHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifyPushWnsHttp` | `credentialHeader` | `string` | Credential header |
| `NotifyPushWnsHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifyPushWnsHttp` | `credentialIn` | `string` | Credential placement |
| `NotifyPushWnsHttp` | `credentialName` | `string` | Credential name |
| `NotifyPushWnsHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifyPushWnsHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifyPushWnsHttp` | `credentialScope` | `string` | Credential scope |
| `NotifyPushWnsHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifyPushWnsHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifyPushWnsHttp` | `hexDigits` | `string` | Hex digits |
| `NotifyPushWnsHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifyPushWnsHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifyPushWnsHttp` | `lengthPattern` | `string` | Content length |
| `NotifyPushWnsHttp` | `maxBody` | `number` | Largest body |
| `NotifyPushWnsHttp` | `maxHead` | `number` | Largest head |
| `NotifyPushWnsHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifyPushWnsHttp` | `pool` | `string` | Connection pool |
| `NotifyPushWnsHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifyPushWnsHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifyPushWnsHttp` | `recvBytes` | `number` | Read size |
| `NotifyPushWnsHttp` | `serverName` | `string` | Server name |
| `NotifyPushWnsHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifyPushWnsHttp` | `statusLinePattern` | `string` | Status line |
| `NotifyPushWnsHttp` | `stepOwner` | `string` |  |
| `NotifyPushWnsHttp` | `streams` | `[string]` | Streams |
| `NotifyPushWnsHttp` | `targetPattern` | `string` | Target |
| `NotifyPushWnsHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifyPushWnsHttp` | `tokenPattern` | `string` | Token |
| `NotifyPushWnsHttp` | `valuePattern` | `string` | Header value |
| `NotifyFcmApi` | `accessTokenCredential` | `secret` | Access token credential |
| `NotifyFcmApi` | `fcmProject` | `string` | Firebase project |
| `NotifyFcmApi` | `fcmScope` | `string` | Token scope |
| `NotifyFcmApi` | `serviceAccountCredential` | `secret` | Service account credential |
| `NotifyFcmApi` | `tokenUrl` | `string` | Token endpoint |
| `NotifyFcmHttp` | `alpn` | `[string]` | ALPN |
| `NotifyFcmHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifyFcmHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifyFcmHttp` | `credential` | `secret` | Credential |
| `NotifyFcmHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifyFcmHttp` | `credentialHeader` | `string` | Credential header |
| `NotifyFcmHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifyFcmHttp` | `credentialIn` | `string` | Credential placement |
| `NotifyFcmHttp` | `credentialName` | `string` | Credential name |
| `NotifyFcmHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifyFcmHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifyFcmHttp` | `credentialScope` | `string` | Credential scope |
| `NotifyFcmHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifyFcmHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifyFcmHttp` | `hexDigits` | `string` | Hex digits |
| `NotifyFcmHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifyFcmHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifyFcmHttp` | `lengthPattern` | `string` | Content length |
| `NotifyFcmHttp` | `maxBody` | `number` | Largest body |
| `NotifyFcmHttp` | `maxHead` | `number` | Largest head |
| `NotifyFcmHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifyFcmHttp` | `pool` | `string` | Connection pool |
| `NotifyFcmHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifyFcmHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifyFcmHttp` | `recvBytes` | `number` | Read size |
| `NotifyFcmHttp` | `serverName` | `string` | Server name |
| `NotifyFcmHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifyFcmHttp` | `statusLinePattern` | `string` | Status line |
| `NotifyFcmHttp` | `stepOwner` | `string` |  |
| `NotifyFcmHttp` | `streams` | `[string]` | Streams |
| `NotifyFcmHttp` | `targetPattern` | `string` | Target |
| `NotifyFcmHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifyFcmHttp` | `tokenPattern` | `string` | Token |
| `NotifyFcmHttp` | `valuePattern` | `string` | Header value |
| `NotifyWebhookApi` | `allowDynamicDestination` | `boolean` | Per-delivery destination (follows the orbital knob) |
| `NotifyWebhookApi` | `destinationHost` | `string` | Declared destination host |
| `NotifyWebhookApi` | `hostPattern` | `string` | Destination host |
| `NotifyWebhookApi` | `path` | `string` | Destination path |
| `NotifyWebhookApi` | `pathPattern` | `string` | Destination path |
| `NotifyWebhookApi` | `signed` | `boolean` | Sign with the configured secret |
| `NotifyWebhookApi` | `signingSecret` | `secret` | Signing secret |
| `NotifyWebhookApiHttp` | `alpn` | `[string]` | ALPN |
| `NotifyWebhookApiHttp` | `bodyMethods` | `[string]` | Body methods |
| `NotifyWebhookApiHttp` | `chunkSizePattern` | `string` | Chunk size |
| `NotifyWebhookApiHttp` | `credential` | `secret` | Credential |
| `NotifyWebhookApiHttp` | `credentialEncode` | `string` | Credential encode |
| `NotifyWebhookApiHttp` | `credentialHeader` | `string` | Credential header |
| `NotifyWebhookApiHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `NotifyWebhookApiHttp` | `credentialIn` | `string` | Credential placement |
| `NotifyWebhookApiHttp` | `credentialName` | `string` | Credential name |
| `NotifyWebhookApiHttp` | `credentialOptional` | `boolean` | Credential optional |
| `NotifyWebhookApiHttp` | `credentialPrefix` | `string` | Credential prefix |
| `NotifyWebhookApiHttp` | `credentialScope` | `string` | Credential scope |
| `NotifyWebhookApiHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `NotifyWebhookApiHttp` | `framingHeaders` | `[string]` | Framing headers |
| `NotifyWebhookApiHttp` | `hexDigits` | `string` | Hex digits |
| `NotifyWebhookApiHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `NotifyWebhookApiHttp` | `keepAlive` | `boolean` | Keep the connection |
| `NotifyWebhookApiHttp` | `lengthPattern` | `string` | Content length |
| `NotifyWebhookApiHttp` | `maxBody` | `number` | Largest body |
| `NotifyWebhookApiHttp` | `maxHead` | `number` | Largest head |
| `NotifyWebhookApiHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `NotifyWebhookApiHttp` | `pool` | `string` | Connection pool |
| `NotifyWebhookApiHttp` | `poolUses` | `number` | Calls per pooled socket |
| `NotifyWebhookApiHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `NotifyWebhookApiHttp` | `recvBytes` | `number` | Read size |
| `NotifyWebhookApiHttp` | `serverName` | `string` | Server name |
| `NotifyWebhookApiHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `NotifyWebhookApiHttp` | `statusLinePattern` | `string` | Status line |
| `NotifyWebhookApiHttp` | `stepOwner` | `string` |  |
| `NotifyWebhookApiHttp` | `streams` | `[string]` | Streams |
| `NotifyWebhookApiHttp` | `targetPattern` | `string` | Target |
| `NotifyWebhookApiHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `NotifyWebhookApiHttp` | `tokenPattern` | `string` | Token |
| `NotifyWebhookApiHttp` | `valuePattern` | `string` | Header value |
| `NotifyWebhookApiTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `NotifyWebhookApiTimeout` | `stepOwner` | `string` |  |
| `NotifyWebhookApiTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `NotifyWebhookRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `NotifyWebhookRetry` | `maxAttempts` | `number` | Maximum attempts |
| `NotifyWebhookRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `NotifyWebhookRetry` | `multiplier` | `number` | Backoff multiplier |
| `NotifyWebhookRetry` | `stepOwner` | `string` |  |
| `NotifyOnEventListener` | `audience` | `string` | Audience |
| `NotifyOnEventListener` | `coalesce` | `string` | Collapse repeat notifications from one action? |
| `NotifyOnEventListener` | `coalesceKey` | `field` | Which field makes two events distinct? |
| `NotifyOnEventListener` | `emailSubject` | `string` | Email subject |
| `NotifyOnEventListener` | `eventKey` | `string` | Event key for preferences |
| `NotifyOnEventListener` | `excludeActor` | `boolean` | Skip the actor |
| `NotifyOnEventListener` | `fallbackRecipient` | `string` | Fallback recipient |
| `NotifyOnEventListener` | `frequencyCapPerWeek` | `number` | Frequency cap (per week) |
| `NotifyOnEventListener` | `guardField` | `string` | Guard field (numeric) |
| `NotifyOnEventListener` | `guardOp` | `string` | Guard comparison |
| `NotifyOnEventListener` | `guardValue` | `number` | Guard value (numeric) |
| `NotifyOnEventListener` | `maxPreferenceRows` | `number` | Preference rows per lookup |
| `NotifyOnEventListener` | `maxRecordRows` | `number` | Audit rows per cap window |
| `NotifyOnEventListener` | `maxSubscriptionRows` | `number` | Push subscription rows per lookup |
| `NotifyOnEventListener` | `notifyChannel` | `string` | Channel |
| `NotifyOnEventListener` | `onlyField` | `string` | Narrow by a data field |
| `NotifyOnEventListener` | `pushDeepLink` | `string` | Push deep link |
| `NotifyOnEventListener` | `pushIcon` | `string` | Push icon |
| `NotifyOnEventListener` | `pushTitle` | `string` | Push title |
| `NotifyOnEventListener` | `quietEndHour` | `number` | Quiet hours end |
| `NotifyOnEventListener` | `quietStartHour` | `number` | Quiet hours start |
| `NotifyOnEventListener` | `recipients` | `[string]` | Recipients |
| `NotifyOnEventListener` | `severity` | `string` | Severity |
| `NotifyOnEventListener` | `sourceEntity` | `entity` | Entity of the upstream event's data |
| `NotifyOnEventListener` | `suppressionList` | `[string]` | Suppression list |
| `NotifyOnEventListener` | `template` | `string` | Message template |
| `NotifyOnEventListener` | `triggerStatus` | `string` | Trigger status |
| `NotifyOnEventListener` | `webhookPath` | `string` | Webhook path |
| `ChannelSender` | `appBaseUrl` | `string` | App base URL for links |
| `ChannelSender` | `emailField` | `field` | Field holding the email address |
| `ChannelSender` | `emailSubject` | `string` | Email subject |
| `ChannelSender` | `maxPersonRows` | `number` | Person rows per lookup |
| `ChannelSender` | `maxSubscriptionRows` | `number` | Push subscription rows per lookup |
| `ChannelSender` | `ownedIdsOnly` | `boolean` | Count only subscriptions whose id carries the owner? |
| `ChannelSender` | `personEntity` | `entity` | Entity holding people's email addresses |
| `ChannelSender` | `pushDeepLink` | `string` | Push deep link |
| `ChannelSender` | `pushIcon` | `string` | Push icon |
| `ChannelSender` | `pushTitle` | `string` | Push title |
| `InboxListModel` | `excludeMatchField` | `field` | Which field leaves rows out when it holds a given value? |
| `InboxListModel` | `excludeMatchValue` | `string` | What value leaves a row out? |
| `InboxListModel` | `excludeOwnField` | `field` | Leave out records the signed-in user raised? |
| `InboxListModel` | `initialFilterField` | `field` | Which field does the first load filter on? |
| `InboxListModel` | `initialFilterValue` | `string` | What value does the first load filter for? |
| `InboxListModel` | `keptCopy` | `boolean` | Keep a copy in the browser? |
| `InboxListModel` | `keptKey` | `string` | Kept copy key |
| `InboxListModel` | `keptView` | `string` | Where is the kept copy drawn? |
| `InboxListModel` | `matchField` | `field` | Which field must every row match? |
| `InboxListModel` | `matchValue` | `string` | What value must the match field equal? |
| `InboxListModel` | `maxRows` | `number` | Most rows per load |
| `InboxListModel` | `orderBy` | `string` | Which field orders the list? |
| `InboxListModel` | `pageSize` | `number` | How many rows to fetch per page? |
| `InboxListModel` | `parentField` | `field` | Which field ties these rows to the page's record? |
| `InboxListModel` | `relatedEntity` | `entity` | Related entity |
| `InboxListModel` | `relatedSearchField` | `field` | Related search field |
| `InboxListModel` | `relationsIncluded` | `boolean` | Do the loaded rows pass through relation includes? |
| `InboxListModel` | `scopeField` | `field` | Only show records owned by the signed-in user? |
| `InboxListModel` | `searchField` | `field` | Which column does the search box match against? |
| `InboxListModel` | `searchRelation` | `field` | Search through relation |
| `InboxListModel` | `whenUnscoped` | `string` | What does a parent-scoped list show before a parent is picked? |
| `InboxList` | `bodyContent` | `render-ui` | Body content tree |
| `InboxList` | `bodySearch` | `boolean` | Show the list's own search box? |
| `InboxList` | `browseLook` | `string` | Browse look |
| `InboxList` | `cols` | `number` | How many columns in the grid? |
| `InboxList` | `columns` | `[std-browse::ColumnSpec]` | Table columns |
| `InboxList` | `denseBodyContent` | `render-ui` | Dense look body |
| `InboxList` | `detailActions` | `[std-browse::BrowseDetailAction]` | Master-detail record pane actions |
| `InboxList` | `detailCloseEvent` | `event` | Which pane action closes the record? |
| `InboxList` | `detailFields` | `[std-browse::BrowseFieldSpec]` | Which fields appear in the master-detail record pane? |
| `InboxList` | `displayPageSize` | `number` | How many rows to show at once? |
| `InboxList` | `emptyDescription` | `string` | Empty-state description |
| `InboxList` | `emptyIcon` | `icon` | Empty-state icon |
| `InboxList` | `emptyTitle` | `string` | Empty-state title |
| `InboxList` | `feedBodyContent` | `render-ui` | Feed look body |
| `InboxList` | `feedSurface` | `string` | How are feed items separated? |
| `InboxList` | `fields` | `[std-browse::BrowseFieldSpec]` | Which fields should appear as columns? |
| `InboxList` | `filterBarLook` | `string` | Filter bar look |
| `InboxList` | `filters` | `[std-browse::FilterSpec]` | Which filters should appear above the list? |
| `InboxList` | `fitHeight` | `boolean` | Fit the list to the window height? |
| `InboxList` | `galleryBodyContent` | `render-ui` | Gallery look body |
| `InboxList` | `gap` | `string` | Spacing between rows |
| `InboxList` | `imageField` | `field` | Which field holds the row image? |
| `InboxList` | `imageLook` | `string` | Image look |
| `InboxList` | `itemActions` | `[std-browse::ItemAction]` | What actions can users take on each row? |
| `InboxList` | `itemClickEvent` | `event` | Which event does clicking a row fire? |
| `InboxList` | `itemEnter` | `string` | Row entrance |
| `InboxList` | `listBodyContent` | `render-ui` | List look body |
| `InboxList` | `masterDetailBodyContent` | `render-ui` | Master-detail look body (no selection) |
| `InboxList` | `masterDetailRecordBodyContent` | `render-ui` | Master-detail look body (record open) |
| `InboxList` | `maxInlineActions` | `number` | How many row actions to show before collapsing? |
| `InboxList` | `mobileCard` | `std-browse::MobileCardSpec` | Phone card layout |
| `InboxList` | `reorderEvent` | `event` | Event fired when a row is dragged |
| `InboxList` | `rowLook` | `string` | How do the rows look? (list look) |
| `InboxList` | `searchInFilterBar` | `boolean` | Put the search box in the filter bar? |
| `InboxList` | `searchPlaceholder` | `string` | Search box placeholder text |
| `InboxList` | `selectEvent` | `event` | Event fired when the ticked rows change |
| `InboxList` | `selectable` | `boolean` | Show row selection checkboxes? |
| `InboxList` | `singlePagePager` | `string` | Show the pager when there is only one page? |
| `InboxList` | `sortBy` | `string` | Sort rows by (list look) |
| `InboxList` | `sortDirection` | `string` | Sort direction (list look) |
| `InboxList` | `surface` | `string` | Paint a surface behind the list? |
| `InboxList` | `triageBodyContent` | `render-ui` | Triage look body |
| `InboxList` | `viewerRole` | `string` | Viewer's role |
| `InboxList` | `whenEmpty` | `string` | How does an empty list look? (list look) |
| `InboxActions` | `maxMarkAll` | `number` | Most rows marked read at once |
| `InboxActions` | `subjectClick` | `boolean` | Row click opens the subject |
| `InboxActions` | `subjectClickEvent` | `event` | Event a subject click emits |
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

### `std-oauth-connect`

the connect page of one OAuth provider over std-oauth, subject-agnostic: a status card (the connected account, avatar, granted scopes, when it was connected) with Connect and Disconnect, the authorization step that opens the provider, and the callback page that finishes the connection when the provider returns. The card and the callback emit ACCOUNT_CONNECTED and ACCOUNT_DISCONNECTED, which a composer hears. The tokens stay with the host credential store, held for the signed-in viewer under the connection credential; nothing here ever holds one. Provider, scopes, client id, callback address, credential names and every label are knobs.

```clojure
uses OauthConnect from "std/behaviors/std-oauth-connect"
```

Entity: `ConnectView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ConnectDiscoveryFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ConnectDiscoveryHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ConnectUserFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ConnectUserHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ConnectTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `ConnectOAuth` | `OAUTH_AUTHORIZE`, `OAUTH_HTTP_REPLIED`, `OAUTH_DRAWN`, `OAUTH_STORED`, `OAUTH_CONNECT`, `OAUTH_GRANT_ABSENT`, `OAUTH_GRANT_LOADED`, `OAUTH_GRANT_TAKEN`, `OAUTH_KNOWN`, `OAUTH_REFRESH`, `OAUTH_ROW_LOADED`, `OAUTH_USERINFO`, `OAUTH_REVOKE`, `OAUTH_CONNECTION`, `OAUTH_ROW_ABSENT`, `OAUTH_DISCONNECT`, `OAUTH_STEP_FAILED`, `OAUTH_HOST_FAILED`, `OAUTH_STORE_FAILED`, `OAUTH_GRANT_DROPPED` | `OAUTH_AUTHORIZED`, `OAUTH_REFRESHED`, `OAUTH_REVOKED`, `OAUTH_USERINFO_RESULT`, `OAUTH_CONNECTED`, `OAUTH_CONNECTION_RESULT`, `OAUTH_DISCONNECTED`, `OAUTH_AUTHORIZE_ERROR`, `OAUTH_CONNECT_ERROR`, `OAUTH_REFRESH_ERROR`, `OAUTH_REVOKE_ERROR`, `OAUTH_USERINFO_ERROR`, `OAUTH_CONNECTION_ERROR`, `OAUTH_DISCONNECT_ERROR`, `OAUTH_HTTP_SEND`, `OAUTH_STEP_FAILED`, `OAUTH_HOST_FAILED`, `OAUTH_STORE_FAILED`, `OAUTH_GRANT_DROPPED`, `OAUTH_DRAWN`, `OAUTH_STORED`, `OAUTH_GRANT_LOADED`, `OAUTH_GRANT_ABSENT`, `OAUTH_GRANT_TAKEN`, `OAUTH_ROW_LOADED`, `OAUTH_ROW_ABSENT`, `OAUTH_KNOWN` |
| `ConnectCard` | `CONNECTION_LOADED`, `CONNECT_LOAD_FAILED`, `CONNECT_SHOWN`, `CONNECT`, `AUTH_READY`, `CONNECT_FAILED`, `DISCONNECT`, `DISCONNECTED`, `DISCONNECT_FAILED`, `CANCEL_CONNECT`, `RETRY` | `CONNECT_SHOWN`, `ACCOUNT_DISCONNECTED`, `OAUTH_CONNECTION`, `OAUTH_AUTHORIZE`, `OAUTH_DISCONNECT` |
| `ConnectCallback` | `LINKED`, `LINK_FAILED`, `BACK` | `ACCOUNT_CONNECTED`, `OAUTH_CONNECT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ConnectDiscoveryHttp` | `alpn` | `[string]` | ALPN |
| `ConnectDiscoveryHttp` | `bodyMethods` | `[string]` | Body methods |
| `ConnectDiscoveryHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ConnectDiscoveryHttp` | `credential` | `secret` | Credential |
| `ConnectDiscoveryHttp` | `credentialEncode` | `string` | Credential encode |
| `ConnectDiscoveryHttp` | `credentialHeader` | `string` | Credential header |
| `ConnectDiscoveryHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ConnectDiscoveryHttp` | `credentialIn` | `string` | Credential placement |
| `ConnectDiscoveryHttp` | `credentialName` | `string` | Credential name |
| `ConnectDiscoveryHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ConnectDiscoveryHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ConnectDiscoveryHttp` | `credentialScope` | `string` | Credential scope |
| `ConnectDiscoveryHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ConnectDiscoveryHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ConnectDiscoveryHttp` | `hexDigits` | `string` | Hex digits |
| `ConnectDiscoveryHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ConnectDiscoveryHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ConnectDiscoveryHttp` | `lengthPattern` | `string` | Content length |
| `ConnectDiscoveryHttp` | `maxBody` | `number` | Largest body |
| `ConnectDiscoveryHttp` | `maxHead` | `number` | Largest head |
| `ConnectDiscoveryHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ConnectDiscoveryHttp` | `pool` | `string` | Connection pool |
| `ConnectDiscoveryHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ConnectDiscoveryHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `ConnectDiscoveryHttp` | `recvBytes` | `number` | Read size |
| `ConnectDiscoveryHttp` | `serverName` | `string` | Server name |
| `ConnectDiscoveryHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ConnectDiscoveryHttp` | `statusLinePattern` | `string` | Status line |
| `ConnectDiscoveryHttp` | `stepOwner` | `string` |  |
| `ConnectDiscoveryHttp` | `streams` | `[string]` | Streams |
| `ConnectDiscoveryHttp` | `targetPattern` | `string` | Target |
| `ConnectDiscoveryHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `ConnectDiscoveryHttp` | `tokenPattern` | `string` | Token |
| `ConnectDiscoveryHttp` | `valuePattern` | `string` | Header value |
| `ConnectUserHttp` | `alpn` | `[string]` | ALPN |
| `ConnectUserHttp` | `bodyMethods` | `[string]` | Body methods |
| `ConnectUserHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ConnectUserHttp` | `credential` | `secret` | Credential |
| `ConnectUserHttp` | `credentialEncode` | `string` | Credential encode |
| `ConnectUserHttp` | `credentialHeader` | `string` | Credential header |
| `ConnectUserHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ConnectUserHttp` | `credentialIn` | `string` | Credential placement |
| `ConnectUserHttp` | `credentialName` | `string` | Credential name |
| `ConnectUserHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ConnectUserHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ConnectUserHttp` | `credentialScope` | `string` | Credential scope |
| `ConnectUserHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ConnectUserHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ConnectUserHttp` | `hexDigits` | `string` | Hex digits |
| `ConnectUserHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ConnectUserHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ConnectUserHttp` | `lengthPattern` | `string` | Content length |
| `ConnectUserHttp` | `maxBody` | `number` | Largest body |
| `ConnectUserHttp` | `maxHead` | `number` | Largest head |
| `ConnectUserHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ConnectUserHttp` | `pool` | `string` | Connection pool |
| `ConnectUserHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ConnectUserHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `ConnectUserHttp` | `recvBytes` | `number` | Read size |
| `ConnectUserHttp` | `serverName` | `string` | Server name |
| `ConnectUserHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ConnectUserHttp` | `statusLinePattern` | `string` | Status line |
| `ConnectUserHttp` | `stepOwner` | `string` |  |
| `ConnectUserHttp` | `streams` | `[string]` | Streams |
| `ConnectUserHttp` | `targetPattern` | `string` | Target |
| `ConnectUserHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `ConnectUserHttp` | `tokenPattern` | `string` | Token |
| `ConnectUserHttp` | `valuePattern` | `string` | Header value |
| `ConnectTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `ConnectTimeout` | `stepOwner` | `string` |  |
| `ConnectTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `ConnectOAuth` | `authClientId` | `string` | OAuth client id |
| `ConnectOAuth` | `clientAuth` | `string` | Client authentication |
| `ConnectOAuth` | `clientId` | `secret` | OAuth client id credential |
| `ConnectOAuth` | `clientSecret` | `secret` | OAuth client secret credential |
| `ConnectOAuth` | `credential` | `secret` | Connection credential |
| `ConnectOAuth` | `grantTtlMs` | `number` | Authorization lifetime |
| `ConnectOAuth` | `issuerUrl` | `string` | OIDC issuer |
| `ConnectOAuth` | `provider` | `string` | OAuth provider |
| `ConnectOAuth` | `redirectUri` | `string` | Default redirect URI |
| `ConnectOAuth` | `revocationOrigin` | `string` | Revocation origin |
| `ConnectOAuth` | `userinfoOrigin` | `string` | Userinfo origin |
| `ConnectCard` | `blurb` | `string` | Connect description |
| `ConnectCard` | `crumbs` | `[Crumb]` | Breadcrumbs |
| `ConnectCard` | `heading` | `string` | Provider name |
| `ConnectCard` | `icon` | `string` | Provider icon |
| `ConnectCard` | `manageLink` | `string` | Manage address |
| `ConnectCard` | `providerKey` | `string` | Provider key |
| `ConnectCard` | `returnUrl` | `string` | Callback address |
| `ConnectCard` | `scopes` | `[string]` | Scopes |
| `ConnectCallback` | `backPath` | `string` | Connect page path |
| `ConnectCallback` | `heading` | `string` | Provider name |
| `ConnectCallback` | `providerKey` | `string` | Provider key |

### `std-openverse`

openly licensed image search through the keyless Openverse API (api.openverse.org). OPENVERSE_SEARCH_IMAGES answers OPENVERSE_IMAGES_RESULT with the matching images in relevance order, each with its creator and license for attribution, optionally from one source collection (for example met); a blank query answers no images, a non-2xx reply or no reply answers OPENVERSE_IMAGES_FAILURE.

```clojure
uses Openverse from "std/behaviors/std-openverse"
```

Entity: `OpenverseSearch` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `OpenverseFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `OpenverseClient` | `OPENVERSE_SEARCH_IMAGES`, `OPENVERSE_REPLIED`, `OPENVERSE_FAILED` | `OPENVERSE_IMAGES_RESULT`, `OPENVERSE_IMAGES_FAILURE`, `OPENVERSE_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `OpenverseFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `OpenverseFetch` | `framingHeaders` | `[string]` | Framing headers |
| `OpenverseFetch` | `maxBody` | `number` | Largest body |
| `OpenverseFetch` | `origin` | `url` | Origin |
| `OpenverseFetch` | `recvBytes` | `number` | Read size |
| `OpenverseFetch` | `streams` | `[string]` | Streams |
| `OpenverseFetch` | `targetPattern` | `string` | Target |
| `OpenverseFetch` | `timeoutMs` | `number` | Timeout |
| `OpenverseFetch` | `tokenPattern` | `string` | Token |
| `OpenverseFetch` | `valuePattern` | `string` | Header value |
| `OpenverseClient` | `imageLimit` | `number` | Images per search |
| `OpenverseClient` | `userAgent` | `string` | User-Agent |

### `std-os-serial`

Byte transport over a PL011 UART through the os/ device operators. SERIAL_START enables the UART, unmasks its receive interrupt and waits on its irq line; each interrupt drains the receive FIFO, delivering one INPUT_BYTES per byte, then clears and acknowledges the interrupt and waits again. WRITE_BYTES queues bytes and writes them one register write at a time while the transmit FIFO has room. Every register access is an os/mmio-read or os/mmio-write inside the granted window at base; a failed device call emits SERIAL_ERROR and stops the driver. The grant covers the defaults (QEMU virt UART0); a call site that moves base or irq grants its own window and line.

```clojure
uses OsSerial from "std/behaviors/std-os-serial"
```

Entity: `SerialSession` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SerialPort` | `SERIAL_START`, `SERIAL_FAILED`, `SERIAL_ENABLED`, `SERIAL_UNMASKED`, `SERIAL_IRQ`, `SERIAL_RX_FLAGS`, `SERIAL_RX_BYTE`, `SERIAL_CLEARED`, `SERIAL_ACKED`, `WRITE_BYTES`, `SERIAL_TX_PUMP`, `SERIAL_TX_FLAGS`, `SERIAL_TX_WRITTEN` | `INPUT_BYTES`, `SERIAL_ERROR`, `SERIAL_TX_PUMP`, `SERIAL_ENABLED`, `SERIAL_UNMASKED`, `SERIAL_IRQ`, `SERIAL_RX_FLAGS`, `SERIAL_RX_BYTE`, `SERIAL_CLEARED`, `SERIAL_ACKED`, `SERIAL_TX_FLAGS`, `SERIAL_TX_WRITTEN`, `SERIAL_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SerialPort` | `base` | `int` |  |
| `SerialPort` | `irq` | `int` |  |

### `std-page-open`

opens a URL in a new, focused browser tab and reports the tab. Wire OPEN to something the person does (a button or a row action), so a page only ever opens because they asked for it. Needs a host with browser tabs (a browser extension).

```clojure
uses PageOpen from "std/behaviors/std-page-open"
```

Entity: `PageOpenRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PageOpen` | `OPEN`, `TAB_OPENED`, `OPEN_CALL_FAILED` | `TAB_OPENED`, `OPEN_CALL_FAILED`, `OPENED`, `OPEN_FAILED` |

### `std-page-pictures`

photographs pages in a headless browser and keeps each picture as a row of the caller's entity. PICTURES_TAKE { items } queues pages ({ id, url, fullPage }); an item whose id is already queued replaces it. One page at a time, it asks the browser to open the url (PAGE_NAVIGATE), size the window (PAGE_VIEWPORT, the viewport knobs), and take a picture (PAGE_SCREENSHOT), all under the key knob, so the composer wires them to a std-chrome Chrome trait and wires its PAGE_LOADED, PAGE_VIEWPORT_SET, PAGE_SCREENSHOT_TAKEN and PAGE_FAILED back. The picture is upserted as base64 PNG in the imageField of the row of pictureEntity whose id is the item's id. A page that fails is tried once more at the end of the queue, then logged and skipped; a row that cannot be written is logged and skipped. When the queue is empty it answers PICTURES_TAKEN { taken, failed }.

```clojure
uses PagePictures from "std/behaviors/std-page-pictures"
```

Entity: `PagePicturesRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PagePictures` | `PICTURES_TAKE`, `PICTURE_NEXT`, `PICTURE_LOADED`, `PICTURE_SIZED`, `PICTURE_SHOT`, `PICTURE_SAVED`, `PICTURE_UNSAVED`, `PICTURE_FAILED` | `PICTURES_TAKEN`, `PAGE_NAVIGATE`, `PAGE_VIEWPORT`, `PAGE_SCREENSHOT`, `PICTURE_NEXT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PagePictures` | `height` | `number` |  |
| `PagePictures` | `imageField` | `string` |  |
| `PagePictures` | `key` | `string` |  |
| `PagePictures` | `pictureEntity` | `entity` |  |
| `PagePictures` | `width` | `number` |  |

### `std-page-read`

Reads declared fields from every matching element of one explicitly selected browser tab, only on READ. It never watches, changes, opens or closes a page, and never truncates results.

```clojure
uses PageRead from "std/behaviors/std-page-read"
```

Entity: `PageReadRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PageRead` | `READ_CANCEL`, `READ`, `PAGE_READ`, `PAGE_READ_FAILED`, `PAGE_READ_CANCELLED` | `READ_DONE`, `READ_FAILED`, `READ_CANCELLED`, `PAGE_READ`, `PAGE_READ_FAILED`, `PAGE_READ_CANCELLED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PageRead` | `fields` | `Map<string,PageReadField>` | Fields to read |
| `PageRead` | `selector` | `string` | Elements to read |

### `std-page-search`

runs one search on a site in a background tab: opens `searchUrl` with the query as the `queryParam` parameter, reads up to `maxResults` elements matching `resultSelector` (waiting up to `waitMs` for the results to appear), closes the tab, and reports RESULTS with the fields read from each. One search at a time: SEARCH is accepted again once RESULTS or SEARCH_FAILED is reported. It never clicks anything. Needs a host with browser tabs (a browser extension with access to the search pages).

```clojure
uses PageSearch from "std/behaviors/std-page-search"
```

Entity: `PageSearchRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PageSearch` | `SEARCH`, `TAB_OPENED`, `RESULTS_READ`, `SEARCH_CALL_FAILED` | `TAB_OPENED`, `RESULTS_READ`, `SEARCH_CALL_FAILED`, `RESULTS`, `SEARCH_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PageSearch` | `fields` | `Map<string,PageField>` | Fields |
| `PageSearch` | `maxResults` | `number` | Results per search |
| `PageSearch` | `queryParam` | `string` | Query parameter |
| `PageSearch` | `resultSelector` | `string` | Result selector |
| `PageSearch` | `resultsMatch` | `string` | Results pages |
| `PageSearch` | `searchUrl` | `string` | Search page |
| `PageSearch` | `waitMs` | `number` | Wait for results (ms) |

### `std-page-treat`

applies a declared visual treatment to one element of a browser tab (hide, blur, highlight, or label it with text) or restores it, and reports which element it treated. TREAT takes the tab and element id std-page-watch reports; TREAT_MANY treats a whole list at once and reports which elements were treated and which had already left their page. The treatments are a fixed, declared set: no arbitrary styles or scripts. Needs a host with browser tabs (a browser extension).

```clojure
uses PageTreat from "std/behaviors/std-page-treat"
```

Entity: `PageTreatRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PageTreat` | `TREAT`, `APPLIED`, `TREAT_MANY`, `APPLIED_MANY`, `APPLY_FAILED` | `APPLIED`, `APPLIED_MANY`, `APPLY_FAILED`, `TREATED`, `TREATED_MANY`, `TREAT_FAILED` |

### `std-page-watch`

watches every browser tab whose URL matches `match` for elements matching `itemSelector`, and reports each element once as ITEM with the `fields` read from it, now and as the page changes. Needs a host with browser tabs (a browser extension, which asks for access to exactly the `match` pages). Each item carries its tab and element id; compose std-page-treat to hide, blur, highlight or label it.

```clojure
uses PageWatch from "std/behaviors/std-page-watch"
```

Entity: `PageWatchRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PageWatch` | `WATCHING`, `WATCH_CALL_FAILED`, `ITEM_FOUND` | `WATCHING`, `WATCH_CALL_FAILED`, `WATCH_FAILED`, `ITEM` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PageWatch` | `fields` | `Map<string,PageField>` | Fields |
| `PageWatch` | `itemEvent` | `event` | Item input |
| `PageWatch` | `itemSelector` | `string` | Item selector |
| `PageWatch` | `match` | `string` | Pages |

### `std-push`

Web Push delivery to a browser PushSubscription, done in .lolo over std-http-client: PUSH_SEND checks the subscription, draws a 16-byte salt, runs an ephemeral ECDH P-256 with the subscription key, derives the content key with HKDF-SHA256 and encrypts the notification as aes128gcm records of 4096 bytes (RFC 8291, RFC 8188), signs a VAPID ES256 token (RFC 8292) with the stored private key, and posts it to the subscription endpoint. A push service reply answers PUSH_SEND_RESULT {statusCode, ok, expired} (expired when the subscription is gone, 404 or 410); a 5xx reply, a transport failure, an invalid subscription or VAPID setting, an endpoint host outside pushHosts answers PUSH_SEND_FAILED with the message. The endpoint host must be one of the push services composed below and in the app egress list.

```clojure
uses Push from "std/behaviors/std-push"
```

Entity: `PushDelivery` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PushFcmHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PushFcmHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PushAndroidHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PushAndroidHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PushMozillaHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PushMozillaHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PushAppleHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PushAppleHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PushWnsHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PushWnsHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PushClient` | `PUSH_SEND`, `VAPID_READ`, `VAPID_UNREAD`, `PUSH_SEND_READY`, `PUSH_CHECKED`, `PUSH_SALT_FAILED`, `PUSH_SALT_DRAWN`, `PUSH_ENCRYPT`, `PUSH_SIGN`, `PUSH_SEND_REPLIED`, `PUSH_SEND_HTTP_FAILED` | `PUSH_SEND_RESULT`, `PUSH_SEND_FAILED`, `PUSH_CHECKED`, `PUSH_ENCRYPT`, `PUSH_SIGN`, `PUSH_HTTP_SEND`, `PUSH_SALT_DRAWN`, `PUSH_SALT_FAILED`, `PUSH_SEND_READY`, `VAPID_READ`, `VAPID_UNREAD` |
| `FcmHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `FcmHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `FcmClient` | `FCM_SEND`, `FCM_DISPATCH`, `FCM_REPLIED`, `FCM_HTTP_FAILED`, `FCM_CONNECTED`, `FCM_CONNECT_FAILED` | `FCM_SEND_RESULT`, `FCM_SEND_FAILED`, `FCM_HTTP_SEND`, `FCM_DISPATCH`, `FCM_CONNECTED`, `FCM_CONNECT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PushFcmHttp` | `alpn` | `[string]` | ALPN |
| `PushFcmHttp` | `bodyMethods` | `[string]` | Body methods |
| `PushFcmHttp` | `chunkSizePattern` | `string` | Chunk size |
| `PushFcmHttp` | `credential` | `secret` | Credential |
| `PushFcmHttp` | `credentialEncode` | `string` | Credential encode |
| `PushFcmHttp` | `credentialHeader` | `string` | Credential header |
| `PushFcmHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `PushFcmHttp` | `credentialIn` | `string` | Credential placement |
| `PushFcmHttp` | `credentialName` | `string` | Credential name |
| `PushFcmHttp` | `credentialOptional` | `boolean` | Credential optional |
| `PushFcmHttp` | `credentialPrefix` | `string` | Credential prefix |
| `PushFcmHttp` | `credentialScope` | `string` | Credential scope |
| `PushFcmHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `PushFcmHttp` | `framingHeaders` | `[string]` | Framing headers |
| `PushFcmHttp` | `hexDigits` | `string` | Hex digits |
| `PushFcmHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `PushFcmHttp` | `keepAlive` | `boolean` | Keep the connection |
| `PushFcmHttp` | `lengthPattern` | `string` | Content length |
| `PushFcmHttp` | `maxBody` | `number` | Largest body |
| `PushFcmHttp` | `maxHead` | `number` | Largest head |
| `PushFcmHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PushFcmHttp` | `pool` | `string` | Connection pool |
| `PushFcmHttp` | `poolUses` | `number` | Calls per pooled socket |
| `PushFcmHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `PushFcmHttp` | `recvBytes` | `number` | Read size |
| `PushFcmHttp` | `serverName` | `string` | Server name |
| `PushFcmHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PushFcmHttp` | `statusLinePattern` | `string` | Status line |
| `PushFcmHttp` | `stepOwner` | `string` |  |
| `PushFcmHttp` | `streams` | `[string]` | Streams |
| `PushFcmHttp` | `targetPattern` | `string` | Target |
| `PushFcmHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PushFcmHttp` | `tokenPattern` | `string` | Token |
| `PushFcmHttp` | `valuePattern` | `string` | Header value |
| `PushAndroidHttp` | `alpn` | `[string]` | ALPN |
| `PushAndroidHttp` | `bodyMethods` | `[string]` | Body methods |
| `PushAndroidHttp` | `chunkSizePattern` | `string` | Chunk size |
| `PushAndroidHttp` | `credential` | `secret` | Credential |
| `PushAndroidHttp` | `credentialEncode` | `string` | Credential encode |
| `PushAndroidHttp` | `credentialHeader` | `string` | Credential header |
| `PushAndroidHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `PushAndroidHttp` | `credentialIn` | `string` | Credential placement |
| `PushAndroidHttp` | `credentialName` | `string` | Credential name |
| `PushAndroidHttp` | `credentialOptional` | `boolean` | Credential optional |
| `PushAndroidHttp` | `credentialPrefix` | `string` | Credential prefix |
| `PushAndroidHttp` | `credentialScope` | `string` | Credential scope |
| `PushAndroidHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `PushAndroidHttp` | `framingHeaders` | `[string]` | Framing headers |
| `PushAndroidHttp` | `hexDigits` | `string` | Hex digits |
| `PushAndroidHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `PushAndroidHttp` | `keepAlive` | `boolean` | Keep the connection |
| `PushAndroidHttp` | `lengthPattern` | `string` | Content length |
| `PushAndroidHttp` | `maxBody` | `number` | Largest body |
| `PushAndroidHttp` | `maxHead` | `number` | Largest head |
| `PushAndroidHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PushAndroidHttp` | `pool` | `string` | Connection pool |
| `PushAndroidHttp` | `poolUses` | `number` | Calls per pooled socket |
| `PushAndroidHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `PushAndroidHttp` | `recvBytes` | `number` | Read size |
| `PushAndroidHttp` | `serverName` | `string` | Server name |
| `PushAndroidHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PushAndroidHttp` | `statusLinePattern` | `string` | Status line |
| `PushAndroidHttp` | `stepOwner` | `string` |  |
| `PushAndroidHttp` | `streams` | `[string]` | Streams |
| `PushAndroidHttp` | `targetPattern` | `string` | Target |
| `PushAndroidHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PushAndroidHttp` | `tokenPattern` | `string` | Token |
| `PushAndroidHttp` | `valuePattern` | `string` | Header value |
| `PushMozillaHttp` | `alpn` | `[string]` | ALPN |
| `PushMozillaHttp` | `bodyMethods` | `[string]` | Body methods |
| `PushMozillaHttp` | `chunkSizePattern` | `string` | Chunk size |
| `PushMozillaHttp` | `credential` | `secret` | Credential |
| `PushMozillaHttp` | `credentialEncode` | `string` | Credential encode |
| `PushMozillaHttp` | `credentialHeader` | `string` | Credential header |
| `PushMozillaHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `PushMozillaHttp` | `credentialIn` | `string` | Credential placement |
| `PushMozillaHttp` | `credentialName` | `string` | Credential name |
| `PushMozillaHttp` | `credentialOptional` | `boolean` | Credential optional |
| `PushMozillaHttp` | `credentialPrefix` | `string` | Credential prefix |
| `PushMozillaHttp` | `credentialScope` | `string` | Credential scope |
| `PushMozillaHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `PushMozillaHttp` | `framingHeaders` | `[string]` | Framing headers |
| `PushMozillaHttp` | `hexDigits` | `string` | Hex digits |
| `PushMozillaHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `PushMozillaHttp` | `keepAlive` | `boolean` | Keep the connection |
| `PushMozillaHttp` | `lengthPattern` | `string` | Content length |
| `PushMozillaHttp` | `maxBody` | `number` | Largest body |
| `PushMozillaHttp` | `maxHead` | `number` | Largest head |
| `PushMozillaHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PushMozillaHttp` | `pool` | `string` | Connection pool |
| `PushMozillaHttp` | `poolUses` | `number` | Calls per pooled socket |
| `PushMozillaHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `PushMozillaHttp` | `recvBytes` | `number` | Read size |
| `PushMozillaHttp` | `serverName` | `string` | Server name |
| `PushMozillaHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PushMozillaHttp` | `statusLinePattern` | `string` | Status line |
| `PushMozillaHttp` | `stepOwner` | `string` |  |
| `PushMozillaHttp` | `streams` | `[string]` | Streams |
| `PushMozillaHttp` | `targetPattern` | `string` | Target |
| `PushMozillaHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PushMozillaHttp` | `tokenPattern` | `string` | Token |
| `PushMozillaHttp` | `valuePattern` | `string` | Header value |
| `PushAppleHttp` | `alpn` | `[string]` | ALPN |
| `PushAppleHttp` | `bodyMethods` | `[string]` | Body methods |
| `PushAppleHttp` | `chunkSizePattern` | `string` | Chunk size |
| `PushAppleHttp` | `credential` | `secret` | Credential |
| `PushAppleHttp` | `credentialEncode` | `string` | Credential encode |
| `PushAppleHttp` | `credentialHeader` | `string` | Credential header |
| `PushAppleHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `PushAppleHttp` | `credentialIn` | `string` | Credential placement |
| `PushAppleHttp` | `credentialName` | `string` | Credential name |
| `PushAppleHttp` | `credentialOptional` | `boolean` | Credential optional |
| `PushAppleHttp` | `credentialPrefix` | `string` | Credential prefix |
| `PushAppleHttp` | `credentialScope` | `string` | Credential scope |
| `PushAppleHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `PushAppleHttp` | `framingHeaders` | `[string]` | Framing headers |
| `PushAppleHttp` | `hexDigits` | `string` | Hex digits |
| `PushAppleHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `PushAppleHttp` | `keepAlive` | `boolean` | Keep the connection |
| `PushAppleHttp` | `lengthPattern` | `string` | Content length |
| `PushAppleHttp` | `maxBody` | `number` | Largest body |
| `PushAppleHttp` | `maxHead` | `number` | Largest head |
| `PushAppleHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PushAppleHttp` | `pool` | `string` | Connection pool |
| `PushAppleHttp` | `poolUses` | `number` | Calls per pooled socket |
| `PushAppleHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `PushAppleHttp` | `recvBytes` | `number` | Read size |
| `PushAppleHttp` | `serverName` | `string` | Server name |
| `PushAppleHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PushAppleHttp` | `statusLinePattern` | `string` | Status line |
| `PushAppleHttp` | `stepOwner` | `string` |  |
| `PushAppleHttp` | `streams` | `[string]` | Streams |
| `PushAppleHttp` | `targetPattern` | `string` | Target |
| `PushAppleHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PushAppleHttp` | `tokenPattern` | `string` | Token |
| `PushAppleHttp` | `valuePattern` | `string` | Header value |
| `PushWnsHttp` | `alpn` | `[string]` | ALPN |
| `PushWnsHttp` | `bodyMethods` | `[string]` | Body methods |
| `PushWnsHttp` | `chunkSizePattern` | `string` | Chunk size |
| `PushWnsHttp` | `credential` | `secret` | Credential |
| `PushWnsHttp` | `credentialEncode` | `string` | Credential encode |
| `PushWnsHttp` | `credentialHeader` | `string` | Credential header |
| `PushWnsHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `PushWnsHttp` | `credentialIn` | `string` | Credential placement |
| `PushWnsHttp` | `credentialName` | `string` | Credential name |
| `PushWnsHttp` | `credentialOptional` | `boolean` | Credential optional |
| `PushWnsHttp` | `credentialPrefix` | `string` | Credential prefix |
| `PushWnsHttp` | `credentialScope` | `string` | Credential scope |
| `PushWnsHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `PushWnsHttp` | `framingHeaders` | `[string]` | Framing headers |
| `PushWnsHttp` | `hexDigits` | `string` | Hex digits |
| `PushWnsHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `PushWnsHttp` | `keepAlive` | `boolean` | Keep the connection |
| `PushWnsHttp` | `lengthPattern` | `string` | Content length |
| `PushWnsHttp` | `maxBody` | `number` | Largest body |
| `PushWnsHttp` | `maxHead` | `number` | Largest head |
| `PushWnsHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PushWnsHttp` | `pool` | `string` | Connection pool |
| `PushWnsHttp` | `poolUses` | `number` | Calls per pooled socket |
| `PushWnsHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `PushWnsHttp` | `recvBytes` | `number` | Read size |
| `PushWnsHttp` | `serverName` | `string` | Server name |
| `PushWnsHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PushWnsHttp` | `statusLinePattern` | `string` | Status line |
| `PushWnsHttp` | `stepOwner` | `string` |  |
| `PushWnsHttp` | `streams` | `[string]` | Streams |
| `PushWnsHttp` | `targetPattern` | `string` | Target |
| `PushWnsHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PushWnsHttp` | `tokenPattern` | `string` | Token |
| `PushWnsHttp` | `valuePattern` | `string` | Header value |
| `PushClient` | `epoch` | `instant` | Epoch |
| `PushClient` | `privateKeyCredential` | `secret` | VAPID private key credential |
| `PushClient` | `pushHosts` | `[string]` | Push service hosts |
| `PushClient` | `tokenLifetimeSeconds` | `number` | VAPID token lifetime |
| `PushClient` | `ttlSeconds` | `number` | Time to live |
| `PushClient` | `urgency` | `string` | Urgency |
| `PushClient` | `vapidSubject` | `string` | VAPID subject |
| `FcmHttp` | `alpn` | `[string]` | ALPN |
| `FcmHttp` | `bodyMethods` | `[string]` | Body methods |
| `FcmHttp` | `chunkSizePattern` | `string` | Chunk size |
| `FcmHttp` | `credential` | `secret` | Credential |
| `FcmHttp` | `credentialEncode` | `string` | Credential encode |
| `FcmHttp` | `credentialHeader` | `string` | Credential header |
| `FcmHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `FcmHttp` | `credentialIn` | `string` | Credential placement |
| `FcmHttp` | `credentialName` | `string` | Credential name |
| `FcmHttp` | `credentialOptional` | `boolean` | Credential optional |
| `FcmHttp` | `credentialPrefix` | `string` | Credential prefix |
| `FcmHttp` | `credentialScope` | `string` | Credential scope |
| `FcmHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `FcmHttp` | `framingHeaders` | `[string]` | Framing headers |
| `FcmHttp` | `hexDigits` | `string` | Hex digits |
| `FcmHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `FcmHttp` | `keepAlive` | `boolean` | Keep the connection |
| `FcmHttp` | `lengthPattern` | `string` | Content length |
| `FcmHttp` | `maxBody` | `number` | Largest body |
| `FcmHttp` | `maxHead` | `number` | Largest head |
| `FcmHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `FcmHttp` | `pool` | `string` | Connection pool |
| `FcmHttp` | `poolUses` | `number` | Calls per pooled socket |
| `FcmHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `FcmHttp` | `recvBytes` | `number` | Read size |
| `FcmHttp` | `serverName` | `string` | Server name |
| `FcmHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `FcmHttp` | `statusLinePattern` | `string` | Status line |
| `FcmHttp` | `stepOwner` | `string` |  |
| `FcmHttp` | `streams` | `[string]` | Streams |
| `FcmHttp` | `targetPattern` | `string` | Target |
| `FcmHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `FcmHttp` | `tokenPattern` | `string` | Token |
| `FcmHttp` | `valuePattern` | `string` | Header value |
| `FcmClient` | `accessTokenCredential` | `secret` | Access token credential |
| `FcmClient` | `fcmProject` | `string` | Firebase project |
| `FcmClient` | `fcmScope` | `string` | Token scope |
| `FcmClient` | `serviceAccountCredential` | `secret` | Service account credential |
| `FcmClient` | `tokenUrl` | `string` | Token endpoint |

### `std-rigger`

the local rigger service (FastAPI mesh-rigging, cutout-layer and image-generation server, default http://127.0.0.1:8181) as one atom: health, build a mesh bundle, render a preset, list presets, load and save a rig file, build the pixel-ownership map, cut the layers, sample a pose and generate an image. Every action POSTs (or GETs) JSON to its endpoint and answers a typed result event; a non-2xx reply answers the action's failure event with the message `Rigger <path> returned <status>: <detail>` (detail is the service's `detail` field when present) and no code; an unreachable service answers the network error message. Generation is validated before it is sent: the model must be z-image-turbo or kontext, and kontext needs a sourcePath.

```clojure
uses Rigger from "std/behaviors/std-rigger"
```

Entity: `RiggerCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RiggerFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `RiggerGenerateFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `RiggerClient` | `RIGGER_HEALTH`, `RIGGER_REPLIED`, `RIGGER_FAILED`, `RIGGER_BUILD_MESH`, `RIGGER_RENDER`, `RIGGER_LIST_PRESETS`, `RIGGER_LOAD_RIG`, `RIGGER_SAVE_RIG`, `RIGGER_OWNERSHIP`, `RIGGER_BUILD_LAYERS`, `RIGGER_POSE`, `RIGGER_GENERATE` | `RIGGER_HEALTH_CHECKED`, `RIGGER_HEALTH_FAILED`, `RIGGER_MESH_BUILT`, `RIGGER_BUILD_MESH_FAILED`, `RIGGER_RENDERED`, `RIGGER_RENDER_FAILED`, `RIGGER_PRESETS`, `RIGGER_LIST_PRESETS_FAILED`, `RIGGER_RIG_LOADED`, `RIGGER_LOAD_RIG_FAILED`, `RIGGER_RIG_SAVED`, `RIGGER_SAVE_RIG_FAILED`, `RIGGER_OWNERSHIP_BUILT`, `RIGGER_OWNERSHIP_FAILED`, `RIGGER_LAYERS_BUILT`, `RIGGER_BUILD_LAYERS_FAILED`, `RIGGER_POSED`, `RIGGER_POSE_FAILED`, `RIGGER_GENERATED`, `RIGGER_GENERATE_FAILED`, `RIGGER_GENERATE_SEND`, `RIGGER_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RiggerFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `RiggerFetch` | `framingHeaders` | `[string]` | Framing headers |
| `RiggerFetch` | `maxBody` | `number` | Largest body |
| `RiggerFetch` | `origin` | `url` | Origin |
| `RiggerFetch` | `recvBytes` | `number` | Read size |
| `RiggerFetch` | `streams` | `[string]` | Streams |
| `RiggerFetch` | `targetPattern` | `string` | Target |
| `RiggerFetch` | `timeoutMs` | `number` | Timeout |
| `RiggerFetch` | `tokenPattern` | `string` | Token |
| `RiggerFetch` | `valuePattern` | `string` | Header value |
| `RiggerGenerateFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `RiggerGenerateFetch` | `framingHeaders` | `[string]` | Framing headers |
| `RiggerGenerateFetch` | `maxBody` | `number` | Largest body |
| `RiggerGenerateFetch` | `origin` | `url` | Origin |
| `RiggerGenerateFetch` | `recvBytes` | `number` | Read size |
| `RiggerGenerateFetch` | `streams` | `[string]` | Streams |
| `RiggerGenerateFetch` | `targetPattern` | `string` | Target |
| `RiggerGenerateFetch` | `timeoutMs` | `number` | Timeout |
| `RiggerGenerateFetch` | `tokenPattern` | `string` | Token |
| `RiggerGenerateFetch` | `valuePattern` | `string` | Header value |

### `std-stdio-lines`

UTF-8 line transport over native standard input and output. INPUT_START begins reading; INPUT_NEXT acknowledges each INPUT_LINE before another line is delivered or another read is requested. Bytes are buffered until LF before decoding, preserving fragmented UTF-8, empty lines and multiple lines per read. The LF is removed; all other bytes, including CR, are preserved. EOF delivers a nonempty unterminated final line before STDIO_CLOSED. WRITE_LINE appends one LF without interpreting its content.

```clojure
uses StdioLines from "std/behaviors/std-stdio-lines"
```

Entity: `StdioLinesSession` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StdioLines` | `INPUT_START`, `WRITE_LINE`, `STDIO_FAILED`, `STDIO_READ`, `INPUT_NEXT`, `STDIO_PUMP` | `INPUT_LINE`, `STDIO_ERROR`, `STDIO_CLOSED`, `STDIO_PUMP`, `STDIO_READ`, `STDIO_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StdioLines` | `chunkBytes` | `number` |  |

### `std-stripe`

payments and subscriptions through the Stripe API (api.stripe.com, version 2025-02-24.acacia): PaymentIntents, refunds, customers, hosted Checkout and Billing Portal sessions, and subscription read, create, update and cancel. Requests are form-encoded with bearer auth and an idempotency key on every POST. Every failure answers STRIPE_FAILED with Stripe's own message. The inbound hook POST /api/hooks/stripe-webhook verifies Stripe's signed webhooks (the stripe-signature header, HMAC-SHA256 over <t>.<rawBody> with the STRIPE_WEBHOOK_SECRET credential, a replay tolerance) and reports each accepted customer.subscription.created, updated or deleted event as STRIPE_SUBSCRIPTION_CHANGED; the hook always answers 200 { received: true } or 400 { received: false, error }.

```clojure
uses Stripe from "std/behaviors/std-stripe"
```

Entity: `StripeCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StripeClient` | `STRIPE_CREATE_PAYMENT_INTENT`, `STRIPE_CONFIRM_PAYMENT`, `STRIPE_REFUND`, `STRIPE_CREATE_CUSTOMER`, `STRIPE_CREATE_CHECKOUT_SESSION`, `STRIPE_CREATE_PORTAL_SESSION`, `STRIPE_GET_SUBSCRIPTION`, `STRIPE_CREATE_SUBSCRIPTION`, `STRIPE_UPDATE_SUBSCRIPTION`, `STRIPE_UPDATE_READY`, `STRIPE_CANCEL_SUBSCRIPTION`, `STRIPE_KEY_DRAWN`, `STRIPE_RANDOM_FAILED`, `STRIPE_REPLIED`, `STRIPE_HTTP_FAILED`, `STRIPE_OK`, `STRIPE_SUBSCRIPTION_SHAPED` | `STRIPE_CREATE_PAYMENT_INTENT_RESULT`, `STRIPE_CONFIRM_PAYMENT_RESULT`, `STRIPE_REFUND_RESULT`, `STRIPE_CREATE_CUSTOMER_RESULT`, `STRIPE_CREATE_CHECKOUT_SESSION_RESULT`, `STRIPE_CREATE_PORTAL_SESSION_RESULT`, `STRIPE_GET_SUBSCRIPTION_RESULT`, `STRIPE_CREATE_SUBSCRIPTION_RESULT`, `STRIPE_UPDATE_SUBSCRIPTION_RESULT`, `STRIPE_CANCEL_SUBSCRIPTION_RESULT`, `STRIPE_FAILED`, `STRIPE_KEY_DRAWN`, `STRIPE_RANDOM_FAILED`, `STRIPE_HTTP_SEND`, `STRIPE_REPLIED`, `STRIPE_HTTP_FAILED`, `STRIPE_OK`, `STRIPE_SUBSCRIPTION_SHAPED`, `STRIPE_UPDATE_READY` |
| `StripeWebhook` | `STRIPE_WEBHOOK_CALLED` | `STRIPE_WEBHOOK_ANSWERED`, `STRIPE_SUBSCRIPTION_CHANGED` |
| `StripeHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `StripeHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `StripeTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StripeClient` | `apiVersion` | `string` | Stripe API version |
| `StripeClient` | `priceSolo` | `string` | Solo price id |
| `StripeClient` | `priceTeams` | `string` | Teams price id |
| `StripeWebhook` | `toleranceSeconds` | `number` | Signature tolerance (seconds) |
| `StripeWebhook` | `webhookSecret` | `secret` | Webhook signing secret credential |
| `StripeHttp` | `alpn` | `[string]` | ALPN |
| `StripeHttp` | `bodyMethods` | `[string]` | Body methods |
| `StripeHttp` | `chunkSizePattern` | `string` | Chunk size |
| `StripeHttp` | `credential` | `secret` | Credential |
| `StripeHttp` | `credentialEncode` | `string` | Credential encode |
| `StripeHttp` | `credentialHeader` | `string` | Credential header |
| `StripeHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `StripeHttp` | `credentialIn` | `string` | Credential placement |
| `StripeHttp` | `credentialName` | `string` | Credential name |
| `StripeHttp` | `credentialOptional` | `boolean` | Credential optional |
| `StripeHttp` | `credentialPrefix` | `string` | Credential prefix |
| `StripeHttp` | `credentialScope` | `string` | Credential scope |
| `StripeHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `StripeHttp` | `framingHeaders` | `[string]` | Framing headers |
| `StripeHttp` | `hexDigits` | `string` | Hex digits |
| `StripeHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `StripeHttp` | `keepAlive` | `boolean` | Keep the connection |
| `StripeHttp` | `lengthPattern` | `string` | Content length |
| `StripeHttp` | `maxBody` | `number` | Largest body |
| `StripeHttp` | `maxHead` | `number` | Largest head |
| `StripeHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `StripeHttp` | `pool` | `string` | Connection pool |
| `StripeHttp` | `poolUses` | `number` | Calls per pooled socket |
| `StripeHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `StripeHttp` | `recvBytes` | `number` | Read size |
| `StripeHttp` | `serverName` | `string` | Server name |
| `StripeHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `StripeHttp` | `statusLinePattern` | `string` | Status line |
| `StripeHttp` | `stepOwner` | `string` |  |
| `StripeHttp` | `streams` | `[string]` | Streams |
| `StripeHttp` | `targetPattern` | `string` | Target |
| `StripeHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `StripeHttp` | `tokenPattern` | `string` | Token |
| `StripeHttp` | `valuePattern` | `string` | Header value |
| `StripeTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `StripeTimeout` | `stepOwner` | `string` |  |
| `StripeTimeout` | `timeoutMs` | `number` | Deadline (ms) |

### `std-tab-capture`

captures what one browser tab shows. CAPTURE { tab } brings the tab to the front of its window and captures the window in the format knob's format (png, or jpeg at jpegQuality), then reports CAPTURED { tab, format, image } with the image as bytes, or CAPTURE_FAILED { tab, error, kind }: kind unavailable when the host has no browser tabs, not-ready when the browser will not capture that page, invalid or failed otherwise. One capture at a time: CAPTURE is accepted again once CAPTURED or CAPTURE_FAILED is reported. Needs a host with browser tabs (a browser extension).

```clojure
uses TabCapture from "std/behaviors/std-tab-capture"
```

Entity: `TabCaptureRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TabCapture` | `CAPTURE`, `SHOT`, `SHOT_FAILED` | `SHOT`, `SHOT_FAILED`, `CAPTURED`, `CAPTURE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TabCapture` | `format` | `string` | Image format |
| `TabCapture` | `jpegQuality` | `number` | JPEG quality |

### `std-transcribe`

speech to text through the Whisper transcription API of OpenAI or Groq over the composed std-http-client. TRANSCRIBE sends one audio file as a multipart/form-data POST to <base>/audio/transcriptions (fields file, model, language when one is given, response_format verbose_json) and answers TRANSCRIBED { key?, text, language, durationSeconds } or TRANSCRIBE_FAILED { key?, code?, message }; an optional key is echoed on its answer (it rides the wire key as <vendor>:<key>). The language is an ISO-639-1 code (sl, en, ar, ...): the request's language wins over the language knob, and an empty or absent one sends no language field so the provider detects it. The multipart body is built in .lolo as bytes, so the text of the reply (Slovenian č, š, ž included) is kept exactly as returned. A file over 25 MB is refused with TOO_LARGE before any request. The credential is OPENAI_API_KEY or GROQ_API_KEY, resolved by the host.

```clojure
uses Transcribe from "std/behaviors/std-transcribe"
```

Entity: `Transcription` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Transcriber` | `TRANSCRIBE`, `TRANSCRIBE_REPLIED`, `TRANSCRIBE_REQUEST_FAILED` | `TRANSCRIBED`, `TRANSCRIBE_FAILED`, `TRANSCRIBE_HTTP_SEND` |
| `TranscribeOpenaiHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `TranscribeOpenaiHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `TranscribeGroqHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `TranscribeGroqHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `TranscribeTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Transcriber` | `boundary` | `string` | Multipart boundary |
| `Transcriber` | `language` | `string` | Default language |
| `Transcriber` | `maxBytes` | `number` | Largest file |
| `Transcriber` | `model` | `string` | Model |
| `Transcriber` | `vendor` | `string` | Transcription vendor |
| `TranscribeOpenaiHttp` | `alpn` | `[string]` | ALPN |
| `TranscribeOpenaiHttp` | `bodyMethods` | `[string]` | Body methods |
| `TranscribeOpenaiHttp` | `chunkSizePattern` | `string` | Chunk size |
| `TranscribeOpenaiHttp` | `credential` | `secret` | Credential |
| `TranscribeOpenaiHttp` | `credentialEncode` | `string` | Credential encode |
| `TranscribeOpenaiHttp` | `credentialHeader` | `string` | Credential header |
| `TranscribeOpenaiHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `TranscribeOpenaiHttp` | `credentialIn` | `string` | Credential placement |
| `TranscribeOpenaiHttp` | `credentialName` | `string` | Credential name |
| `TranscribeOpenaiHttp` | `credentialOptional` | `boolean` | Credential optional |
| `TranscribeOpenaiHttp` | `credentialPrefix` | `string` | Credential prefix |
| `TranscribeOpenaiHttp` | `credentialScope` | `string` | Credential scope |
| `TranscribeOpenaiHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `TranscribeOpenaiHttp` | `framingHeaders` | `[string]` | Framing headers |
| `TranscribeOpenaiHttp` | `hexDigits` | `string` | Hex digits |
| `TranscribeOpenaiHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `TranscribeOpenaiHttp` | `keepAlive` | `boolean` | Keep the connection |
| `TranscribeOpenaiHttp` | `lengthPattern` | `string` | Content length |
| `TranscribeOpenaiHttp` | `maxBody` | `number` | Largest body |
| `TranscribeOpenaiHttp` | `maxHead` | `number` | Largest head |
| `TranscribeOpenaiHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `TranscribeOpenaiHttp` | `pool` | `string` | Connection pool |
| `TranscribeOpenaiHttp` | `poolUses` | `number` | Calls per pooled socket |
| `TranscribeOpenaiHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `TranscribeOpenaiHttp` | `recvBytes` | `number` | Read size |
| `TranscribeOpenaiHttp` | `serverName` | `string` | Server name |
| `TranscribeOpenaiHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `TranscribeOpenaiHttp` | `statusLinePattern` | `string` | Status line |
| `TranscribeOpenaiHttp` | `stepOwner` | `string` |  |
| `TranscribeOpenaiHttp` | `streams` | `[string]` | Streams |
| `TranscribeOpenaiHttp` | `targetPattern` | `string` | Target |
| `TranscribeOpenaiHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `TranscribeOpenaiHttp` | `tokenPattern` | `string` | Token |
| `TranscribeOpenaiHttp` | `valuePattern` | `string` | Header value |
| `TranscribeGroqHttp` | `alpn` | `[string]` | ALPN |
| `TranscribeGroqHttp` | `bodyMethods` | `[string]` | Body methods |
| `TranscribeGroqHttp` | `chunkSizePattern` | `string` | Chunk size |
| `TranscribeGroqHttp` | `credential` | `secret` | Credential |
| `TranscribeGroqHttp` | `credentialEncode` | `string` | Credential encode |
| `TranscribeGroqHttp` | `credentialHeader` | `string` | Credential header |
| `TranscribeGroqHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `TranscribeGroqHttp` | `credentialIn` | `string` | Credential placement |
| `TranscribeGroqHttp` | `credentialName` | `string` | Credential name |
| `TranscribeGroqHttp` | `credentialOptional` | `boolean` | Credential optional |
| `TranscribeGroqHttp` | `credentialPrefix` | `string` | Credential prefix |
| `TranscribeGroqHttp` | `credentialScope` | `string` | Credential scope |
| `TranscribeGroqHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `TranscribeGroqHttp` | `framingHeaders` | `[string]` | Framing headers |
| `TranscribeGroqHttp` | `hexDigits` | `string` | Hex digits |
| `TranscribeGroqHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `TranscribeGroqHttp` | `keepAlive` | `boolean` | Keep the connection |
| `TranscribeGroqHttp` | `lengthPattern` | `string` | Content length |
| `TranscribeGroqHttp` | `maxBody` | `number` | Largest body |
| `TranscribeGroqHttp` | `maxHead` | `number` | Largest head |
| `TranscribeGroqHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `TranscribeGroqHttp` | `pool` | `string` | Connection pool |
| `TranscribeGroqHttp` | `poolUses` | `number` | Calls per pooled socket |
| `TranscribeGroqHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `TranscribeGroqHttp` | `recvBytes` | `number` | Read size |
| `TranscribeGroqHttp` | `serverName` | `string` | Server name |
| `TranscribeGroqHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `TranscribeGroqHttp` | `statusLinePattern` | `string` | Status line |
| `TranscribeGroqHttp` | `stepOwner` | `string` |  |
| `TranscribeGroqHttp` | `streams` | `[string]` | Streams |
| `TranscribeGroqHttp` | `targetPattern` | `string` | Target |
| `TranscribeGroqHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `TranscribeGroqHttp` | `tokenPattern` | `string` | Token |
| `TranscribeGroqHttp` | `valuePattern` | `string` | Header value |
| `TranscribeTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `TranscribeTimeout` | `stepOwner` | `string` |  |
| `TranscribeTimeout` | `timeoutMs` | `number` | Deadline (ms) |

### `std-twilio`

outbound SMS and WhatsApp through the Twilio Messages REST resource (api.twilio.com). TWILIO_SEND_SMS sends a text (sender defaults to the configured phone number), TWILIO_SEND_WHATSAPP sends a whatsapp: message from the configured number. Each answers a result event with the message sid and status, or a failure event carrying the provider error message.

```clojure
uses Twilio from "std/behaviors/std-twilio"
```

Entity: `TwilioMessageRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TwilioHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `TwilioHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `TwilioTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `TwilioClient` | `TWILIO_SEND_SMS`, `TWILIO_SMS_REPLIED`, `TWILIO_SMS_HTTP_FAILED`, `TWILIO_SEND_WHATSAPP`, `TWILIO_WHATSAPP_REPLIED`, `TWILIO_WHATSAPP_HTTP_FAILED` | `TWILIO_HTTP_SEND`, `TWILIO_SMS_RESULT`, `TWILIO_SMS_FAILED`, `TWILIO_WHATSAPP_RESULT`, `TWILIO_WHATSAPP_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TwilioHttp` | `alpn` | `[string]` | ALPN |
| `TwilioHttp` | `bodyMethods` | `[string]` | Body methods |
| `TwilioHttp` | `chunkSizePattern` | `string` | Chunk size |
| `TwilioHttp` | `credential` | `secret` | Credential |
| `TwilioHttp` | `credentialEncode` | `string` | Credential encode |
| `TwilioHttp` | `credentialHeader` | `string` | Credential header |
| `TwilioHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `TwilioHttp` | `credentialIn` | `string` | Credential placement |
| `TwilioHttp` | `credentialName` | `string` | Credential name |
| `TwilioHttp` | `credentialOptional` | `boolean` | Credential optional |
| `TwilioHttp` | `credentialPrefix` | `string` | Credential prefix |
| `TwilioHttp` | `credentialScope` | `string` | Credential scope |
| `TwilioHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `TwilioHttp` | `framingHeaders` | `[string]` | Framing headers |
| `TwilioHttp` | `hexDigits` | `string` | Hex digits |
| `TwilioHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `TwilioHttp` | `keepAlive` | `boolean` | Keep the connection |
| `TwilioHttp` | `lengthPattern` | `string` | Content length |
| `TwilioHttp` | `maxBody` | `number` | Largest body |
| `TwilioHttp` | `maxHead` | `number` | Largest head |
| `TwilioHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `TwilioHttp` | `pool` | `string` | Connection pool |
| `TwilioHttp` | `poolUses` | `number` | Calls per pooled socket |
| `TwilioHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `TwilioHttp` | `recvBytes` | `number` | Read size |
| `TwilioHttp` | `serverName` | `string` | Server name |
| `TwilioHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `TwilioHttp` | `statusLinePattern` | `string` | Status line |
| `TwilioHttp` | `stepOwner` | `string` |  |
| `TwilioHttp` | `streams` | `[string]` | Streams |
| `TwilioHttp` | `targetPattern` | `string` | Target |
| `TwilioHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `TwilioHttp` | `tokenPattern` | `string` | Token |
| `TwilioHttp` | `valuePattern` | `string` | Header value |
| `TwilioTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `TwilioTimeout` | `stepOwner` | `string` |  |
| `TwilioTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `TwilioClient` | `accountSid` | `string` | Account SID |
| `TwilioClient` | `phoneNumber` | `string` | Sender phone number |

### `std-wikimedia`

redirect-resolved Wikipedia page lookup and Wikimedia Commons image search through the keyless MediaWiki API. WIKIMEDIA_GET_PAGE answers WIKIMEDIA_PAGE_RESULT with the page title, a one-line description, the Commons thumbnail and the lead-section extract; a blank title, a missing page or a non-2xx reply answers an empty page. WIKIMEDIA_SEARCH_IMAGES answers WIKIMEDIA_IMAGES_RESULT with the matching Commons bitmaps in search order, each with its creator and license for attribution.

```clojure
uses Wikimedia from "std/behaviors/std-wikimedia"
```

Entity: `WikimediaLookup` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WikimediaFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `CommonsFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `WikimediaClient` | `WIKIMEDIA_GET_PAGE`, `WIKIMEDIA_PAGE_REPLIED`, `WIKIMEDIA_PAGE_FAILED`, `WIKIMEDIA_SEARCH_IMAGES`, `WIKIMEDIA_IMAGES_REPLIED`, `WIKIMEDIA_IMAGES_FAILED` | `WIKIMEDIA_PAGE_RESULT`, `WIKIMEDIA_PAGE_FAILURE`, `WIKIMEDIA_IMAGES_RESULT`, `WIKIMEDIA_IMAGES_FAILURE`, `WIKIMEDIA_COMMONS_SEND`, `WIKIMEDIA_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WikimediaFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `WikimediaFetch` | `framingHeaders` | `[string]` | Framing headers |
| `WikimediaFetch` | `maxBody` | `number` | Largest body |
| `WikimediaFetch` | `origin` | `url` | Origin |
| `WikimediaFetch` | `recvBytes` | `number` | Read size |
| `WikimediaFetch` | `streams` | `[string]` | Streams |
| `WikimediaFetch` | `targetPattern` | `string` | Target |
| `WikimediaFetch` | `timeoutMs` | `number` | Timeout |
| `WikimediaFetch` | `tokenPattern` | `string` | Token |
| `WikimediaFetch` | `valuePattern` | `string` | Header value |
| `CommonsFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `CommonsFetch` | `framingHeaders` | `[string]` | Framing headers |
| `CommonsFetch` | `maxBody` | `number` | Largest body |
| `CommonsFetch` | `origin` | `url` | Origin |
| `CommonsFetch` | `recvBytes` | `number` | Read size |
| `CommonsFetch` | `streams` | `[string]` | Streams |
| `CommonsFetch` | `targetPattern` | `string` | Target |
| `CommonsFetch` | `timeoutMs` | `number` | Timeout |
| `CommonsFetch` | `tokenPattern` | `string` | Token |
| `CommonsFetch` | `valuePattern` | `string` | Header value |
| `WikimediaClient` | `imageLimit` | `number` | Images per search |
| `WikimediaClient` | `previewWidth` | `number` | Preview width |
| `WikimediaClient` | `userAgent` | `string` | User-Agent |

### `std-youtube`

YouTube Data API v3 search, video and channel lookups. YOUTUBE_SEARCH lists matching video snippets, YOUTUBE_GET_VIDEO and YOUTUBE_GET_CHANNEL fetch snippet and statistics. The API key is the credential of the composed std-http-client trait YoutubeHttp, written by the host as the key query parameter; server errors, rate limiting and dead connections are retried as the googleapis SDK does.

```clojure
uses Youtube from "std/behaviors/std-youtube"
```

Entity: `YoutubeLookup` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `YoutubeHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `YoutubeHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `YoutubeTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `YoutubeClient` | `YOUTUBE_SEARCH`, `YOUTUBE_GET_VIDEO`, `YOUTUBE_GET_CHANNEL`, `YOUTUBE_REQUEST`, `YOUTUBE_REPLIED`, `YOUTUBE_UNREACHED`, `YOUTUBE_REJECTED` | `YOUTUBE_SEARCH_RESULT`, `YOUTUBE_VIDEO_RESULT`, `YOUTUBE_CHANNEL_RESULT`, `YOUTUBE_SEARCH_FAILED`, `YOUTUBE_VIDEO_FAILED`, `YOUTUBE_CHANNEL_FAILED`, `YOUTUBE_REQUEST`, `YOUTUBE_HTTP_SEND`, `YOUTUBE_REJECTED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `YoutubeHttp` | `alpn` | `[string]` | ALPN |
| `YoutubeHttp` | `bodyMethods` | `[string]` | Body methods |
| `YoutubeHttp` | `chunkSizePattern` | `string` | Chunk size |
| `YoutubeHttp` | `credential` | `secret` | Credential |
| `YoutubeHttp` | `credentialEncode` | `string` | Credential encode |
| `YoutubeHttp` | `credentialHeader` | `string` | Credential header |
| `YoutubeHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `YoutubeHttp` | `credentialIn` | `string` | Credential placement |
| `YoutubeHttp` | `credentialName` | `string` | Credential name |
| `YoutubeHttp` | `credentialOptional` | `boolean` | Credential optional |
| `YoutubeHttp` | `credentialPrefix` | `string` | Credential prefix |
| `YoutubeHttp` | `credentialScope` | `string` | Credential scope |
| `YoutubeHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `YoutubeHttp` | `framingHeaders` | `[string]` | Framing headers |
| `YoutubeHttp` | `hexDigits` | `string` | Hex digits |
| `YoutubeHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `YoutubeHttp` | `keepAlive` | `boolean` | Keep the connection |
| `YoutubeHttp` | `lengthPattern` | `string` | Content length |
| `YoutubeHttp` | `maxBody` | `number` | Largest body |
| `YoutubeHttp` | `maxHead` | `number` | Largest head |
| `YoutubeHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `YoutubeHttp` | `pool` | `string` | Connection pool |
| `YoutubeHttp` | `poolUses` | `number` | Calls per pooled socket |
| `YoutubeHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `YoutubeHttp` | `recvBytes` | `number` | Read size |
| `YoutubeHttp` | `serverName` | `string` | Server name |
| `YoutubeHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `YoutubeHttp` | `statusLinePattern` | `string` | Status line |
| `YoutubeHttp` | `stepOwner` | `string` |  |
| `YoutubeHttp` | `streams` | `[string]` | Streams |
| `YoutubeHttp` | `targetPattern` | `string` | Target |
| `YoutubeHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `YoutubeHttp` | `tokenPattern` | `string` | Token |
| `YoutubeHttp` | `valuePattern` | `string` | Header value |
| `YoutubeTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `YoutubeTimeout` | `stepOwner` | `string` |  |
| `YoutubeTimeout` | `timeoutMs` | `number` | Deadline (ms) |

### `std-zoom`

Zoom cloud-recording transcripts through the REST API (api.zoom.us/v2) for a Server-to-Server OAuth app. LIST_RECORDINGS answers the cloud recordings of a date range, following next_page_token, and whether each has a transcript; ZOOM_FETCH_TRANSCRIPT reads one meeting's recording files, downloads its TRANSCRIPT file (WebVTT) and answers the raw file and its plain Speaker: line text. The text passes through byte for byte: no translation, no truncation. The access token is minted and held by the host credential store (a client-credentials grant with Zoom's account_credentials grant type and the account id, the client id and secret as HTTP Basic), re-minted by the store when it expires, and carried by one keyed HTTP client, never by an event or a row. Every call runs on its own row under its own key; each step retries under std-retry. A failure answers ZOOM_FAILED with the provider's message, NO_TRANSCRIPT when the meeting has no transcript file, NOT_CONFIGURED when no credential or account is set.

```clojure
uses Zoom from "std/behaviors/std-zoom"
```

Entity: `ZoomRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ZoomApiKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `ZoomApiHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ZoomRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `ZoomClient` | `LIST_RECORDINGS`, `ZOOM_FETCH_TRANSCRIPT` | `ZOOM_READY` |
| `ZoomCall` | `CALL_READY`, `ZOOM_ATTEMPT`, `ZOOM_DISPATCH`, `ZOOM_REPLIED`, `ZOOM_REPLY_ERROR`, `ZOOM_GAVE_UP`, `ZOOM_REQUEST_FAILED`, `ZOOM_CONNECTED`, `ZOOM_CONNECT_FAILED`, `ZOOM_FAIL`, `ZOOM_RETRY_DONE`, `ZOOM_CLEAR` | `RECORDINGS_LISTED`, `ZOOM_TRANSCRIPT_FETCHED`, `ZOOM_FAILED`, `ZOOM_API_HTTP_SEND`, `ZOOM_CONNECTED`, `ZOOM_CONNECT_FAILED`, `ZOOM_RETRY_START`, `ZOOM_RETRY_FAILED`, `ZOOM_RETRY_CANCEL`, `ZOOM_DISPATCH`, `ZOOM_REPLY_ERROR`, `ZOOM_FAIL`, `ZOOM_CLEAR` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ZoomApiKeyed` | `stepOwner` | `string` |  |
| `ZoomApiHttp` | `alpn` | `[string]` | ALPN |
| `ZoomApiHttp` | `bodyMethods` | `[string]` | Body methods |
| `ZoomApiHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ZoomApiHttp` | `credential` | `secret` | Credential |
| `ZoomApiHttp` | `credentialEncode` | `string` | Credential encode |
| `ZoomApiHttp` | `credentialHeader` | `string` | Credential header |
| `ZoomApiHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ZoomApiHttp` | `credentialIn` | `string` | Credential placement |
| `ZoomApiHttp` | `credentialName` | `string` | Credential name |
| `ZoomApiHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ZoomApiHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ZoomApiHttp` | `credentialScope` | `string` | Credential scope |
| `ZoomApiHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ZoomApiHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ZoomApiHttp` | `hexDigits` | `string` | Hex digits |
| `ZoomApiHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ZoomApiHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ZoomApiHttp` | `lengthPattern` | `string` | Content length |
| `ZoomApiHttp` | `maxBody` | `number` | Largest body |
| `ZoomApiHttp` | `maxHead` | `number` | Largest head |
| `ZoomApiHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ZoomApiHttp` | `pool` | `string` | Connection pool |
| `ZoomApiHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ZoomApiHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `ZoomApiHttp` | `recvBytes` | `number` | Read size |
| `ZoomApiHttp` | `serverName` | `string` | Server name |
| `ZoomApiHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ZoomApiHttp` | `statusLinePattern` | `string` | Status line |
| `ZoomApiHttp` | `stepOwner` | `string` |  |
| `ZoomApiHttp` | `streams` | `[string]` | Streams |
| `ZoomApiHttp` | `targetPattern` | `string` | Target |
| `ZoomApiHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `ZoomApiHttp` | `tokenPattern` | `string` | Token |
| `ZoomApiHttp` | `valuePattern` | `string` | Header value |
| `ZoomRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `ZoomRetry` | `maxAttempts` | `number` | Maximum attempts |
| `ZoomRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `ZoomRetry` | `multiplier` | `number` | Backoff multiplier |
| `ZoomRetry` | `stepOwner` | `string` |  |
| `ZoomClient` | `accountId` | `string` | Zoom account id |
| `ZoomCall` | `accessToken` | `secret` | Zoom access token credential |
| `ZoomCall` | `clientId` | `secret` | Zoom client id credential |
| `ZoomCall` | `clientSecret` | `secret` | Zoom client secret credential |
| `ZoomCall` | `tokenUrl` | `url` | Zoom token endpoint |

---

← [Flow](../../reference/behaviors/flow.md) · [Operations](../../reference/behaviors/ops.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/connect)
