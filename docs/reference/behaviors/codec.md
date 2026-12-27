<!-- Generated from the Orb site docs (/docs/reference/behaviors/codec) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Codecs

25 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-bigcmp`

exact comparison of scaled integers, the one primitive the exact decimal rounding in std-sig6 needs. BIGCMP_BATCH { items, tag } answers BIGCMP_ANSWERED { results, tag } (the tag is echoed so two batches with equal answers stay distinct events): per item the sign (-1, 0, 1) of A * 2^p2 * 10^p10 minus B * 2^q2 * 10^q10, with A = ahi * 2^24 + alo and B = bhi * 2^24 + blo. Negative exponents move to the other side, each side becomes an integer product held as 24 little-endian limbs of 24 bits (multiplied by small chunks of 2^16 and 10^7, carries propagated), and the limbs compare from the top. Exact up to 2^570; no floating point rounding is involved.

```clojure
uses Bigcmp from "std/behaviors/std-bigcmp"
```

Entity: `BigCmpRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BigCmp` | `BIGCMP_BATCH`, `BIGCMP_DONE` | `BIGCMP_DONE`, `BIGCMP_ANSWERED` |

### `std-brotli`

Pack bytes through the brotli crate. BROTLI { data } answers BROTLI_ANSWERED { data, size, packed }; quality (0–11) and window (10–24) select the encoder parameters. A request may carry a key, which each answer echoes (empty when none), and a keyed run's fields return to their defaults once it has answered, so a composer can key each run to its own row (EXEC-STEP-1a) and the row ends quiet (EXEC-STEP-1b); an unkeyed run keeps them, as before.

```clojure
uses Brotli from "std/behaviors/std-brotli"
```

Entity: `BrotliRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Brotli` | `BROTLI`, `BROTLI_CHECKED` | `BROTLI_CHECKED`, `BROTLI_REFUSED`, `BROTLI_ANSWERED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Brotli` | `quality` | `number` | Compression quality |
| `Brotli` | `window` | `number` | Window bits |

### `std-document-text`

the one owner for turning a file into text by pages, composing std-pdf-text, std-ocr and the file read. DOC_TEXT_READ { key, path } chooses by the path's extension, compared case-insensitively against three declared lists: a path in pdfExtensions is read by pdftotext through std-pdf-text and answers DOC_TEXT with method pdftotext, and when the PDF carries no text layer it is read by OCR through std-ocr and answers method ocr; a path in imageExtensions is read by OCR and answers method ocr; a path in textExtensions is read as UTF-8 text and answers one page with method text; a path in docxExtensions (Word documents) is read by the pandoc command through std-cli as `pandoc --to plain --wrap none <path>` and answers one page, the command's stdout, with method docx; a path in sheetExtensions (spreadsheets) is read the same way and answers method sheet. DOC_TEXT { key, pages, method } numbers the pages from 1 in document order, nothing truncated. DOC_TEXT_FAILED { key, error, code } answers doc_unsupported (the extension is in no list), doc_not_text (a text file that is not valid UTF-8), doc_unreadable (a text file that could not be read), doc_no_text (OCR found no text on any page) and doc_busy (a read while another is in flight); a Word document pandoc could not read (it exited non-zero, could not be run, or the path starts with a dash) answers doc_unreadable with the command error; a failure of the composed readers passes through with its own pdf_unreadable, pdf_command_failed, ocr_unreadable, ocr_command_failed or ocr_unsupported code. The pdftotext, pdftoppm, tesseract and pandoc exec grants and the OCR work directory grant are this atom's own; the path is opened by the child or by the host relative to the working directory. The vision reader's model endpoint is the environment variable DOC_VISION_HOST (host, port 443, TLS) by default, granted by this atom's net and env entries; a composer that reads with the model sets the VisionHttp host, port, tls and serverName knobs, the VisionRequest hostEnv knob to empty, and grants that endpoint. The composer decides which files it can name and may narrow the cwd read grant.

```clojure
uses DocumentText from "std/behaviors/std-document-text"
```

Entity: `DocRead` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PdfCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `PdfText` | `PDF_READ`, `PDF_RAN`, `PDF_CLI_FAILED` | `PDF_TEXT`, `PDF_NO_TEXT`, `PDF_FAILED`, `PDF_EXEC` |
| `OcrRenderCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `OcrCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `OcrReader` | `OCR_RELEASE`, `OCR_READ`, `OCR_DIR_MADE`, `OCR_DIR_REAL`, `OCR_HOST_FAILED`, `OCR_RENDER_RAN`, `OCR_RENDER_CLI_FAILED`, `OCR_LISTED`, `OCR_LISTED_NEXT`, `OCR_LIST_WRITTEN`, `OCR_RAN`, `OCR_CLI_FAILED`, `OCR_CLEAN_NEXT`, `OCR_REMOVED` | `OCR_TEXT`, `OCR_NO_TEXT`, `OCR_PAGES`, `OCR_RELEASED`, `OCR_FAILED`, `OCR_RENDER_EXEC`, `OCR_EXEC`, `OCR_LISTED_NEXT`, `OCR_CLEAN_NEXT` |
| `PageRenderCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `PageRenderer` | `OCR_RELEASE`, `OCR_READ`, `OCR_DIR_MADE`, `OCR_DIR_REAL`, `OCR_HOST_FAILED`, `OCR_RENDER_RAN`, `OCR_RENDER_CLI_FAILED`, `OCR_LISTED`, `OCR_LISTED_NEXT`, `OCR_LIST_WRITTEN`, `OCR_RAN`, `OCR_CLI_FAILED`, `OCR_CLEAN_NEXT`, `OCR_REMOVED` | `OCR_TEXT`, `OCR_NO_TEXT`, `OCR_PAGES`, `OCR_RELEASED`, `OCR_FAILED`, `OCR_RENDER_EXEC`, `OCR_EXEC`, `OCR_LISTED_NEXT`, `OCR_CLEAN_NEXT` |
| `VisionLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `VisionRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `VisionRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `VisionRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `VisionHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `VisionHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `DocxCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `DocumentText` | `DOC_TEXT_UPLOAD`, `DOC_TEXT_READ`, `DOC_UPLOAD_DIR`, `DOC_UPLOAD_WROTE`, `DOC_UPLOAD_RESOLVED`, `DOC_UPLOAD_FAILED`, `DOC_DOCX_RAN`, `DOC_DOCX_CLI_FAILED`, `DOC_PDF_TEXT`, `DOC_PDF_NO_TEXT`, `DOC_PDF_FAILED`, `DOC_OCR_TEXT`, `DOC_OCR_NO_TEXT`, `DOC_OCR_FAILED`, `DOC_RENDER_PAGES`, `DOC_RENDER_FAILED`, `DOC_FILE_READ`, `DOC_FILE_FAILED`, `DOC_VISION_TEXT`, `DOC_VISION_FAILED`, `DOC_RENDER_RELEASED` | `DOC_TEXT_READ`, `DOC_TEXT`, `DOC_TEXT_FAILED`, `DOC_PDF_REQUEST`, `DOC_OCR_REQUEST`, `DOC_RENDER_REQUEST`, `DOC_RENDER_RELEASE`, `DOCX_EXEC`, `LLM_GENERATE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PdfCli` | `binaryOutput` | `boolean` | Binary output |
| `PdfCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `PdfCli` | `cwd` | `string` | Working directory |
| `PdfCli` | `env` | `Map<string,string>` | Environment |
| `PdfCli` | `lines` | `boolean` | Line events |
| `PdfCli` | `passEnv` | `[string]` | Host variables passed through |
| `PdfCli` | `priority` | `string` | Scheduling priority |
| `PdfCli` | `stdio` | `string` | Standard streams |
| `PdfCli` | `stepOwner` | `string` |  |
| `OcrRenderCli` | `binaryOutput` | `boolean` | Binary output |
| `OcrRenderCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `OcrRenderCli` | `cwd` | `string` | Working directory |
| `OcrRenderCli` | `env` | `Map<string,string>` | Environment |
| `OcrRenderCli` | `lines` | `boolean` | Line events |
| `OcrRenderCli` | `passEnv` | `[string]` | Host variables passed through |
| `OcrRenderCli` | `priority` | `string` | Scheduling priority |
| `OcrRenderCli` | `stdio` | `string` | Standard streams |
| `OcrRenderCli` | `stepOwner` | `string` |  |
| `OcrCli` | `binaryOutput` | `boolean` | Binary output |
| `OcrCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `OcrCli` | `cwd` | `string` | Working directory |
| `OcrCli` | `env` | `Map<string,string>` | Environment |
| `OcrCli` | `lines` | `boolean` | Line events |
| `OcrCli` | `passEnv` | `[string]` | Host variables passed through |
| `OcrCli` | `priority` | `string` | Scheduling priority |
| `OcrCli` | `stdio` | `string` | Standard streams |
| `OcrCli` | `stepOwner` | `string` |  |
| `OcrReader` | `dpi` | `number` | Render resolution |
| `OcrReader` | `imageExtensions` | `[string]` | Image extensions |
| `OcrReader` | `languages` | `string` | Recognition languages |
| `OcrReader` | `mode` | `string` | Mode |
| `OcrReader` | `pdfExtensions` | `[string]` | PDF extensions |
| `OcrReader` | `workDir` | `string` | Work directory |
| `PageRenderCli` | `binaryOutput` | `boolean` | Binary output |
| `PageRenderCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `PageRenderCli` | `cwd` | `string` | Working directory |
| `PageRenderCli` | `env` | `Map<string,string>` | Environment |
| `PageRenderCli` | `lines` | `boolean` | Line events |
| `PageRenderCli` | `passEnv` | `[string]` | Host variables passed through |
| `PageRenderCli` | `priority` | `string` | Scheduling priority |
| `PageRenderCli` | `stdio` | `string` | Standard streams |
| `PageRenderCli` | `stepOwner` | `string` |  |
| `PageRenderer` | `dpi` | `number` | Render resolution |
| `PageRenderer` | `imageExtensions` | `[string]` | Image extensions |
| `PageRenderer` | `languages` | `string` | Recognition languages |
| `PageRenderer` | `mode` | `string` | Mode |
| `PageRenderer` | `pdfExtensions` | `[string]` | PDF extensions |
| `PageRenderer` | `workDir` | `string` | Work directory |
| `VisionLlm` | `basePath` | `string` | Chat base path |
| `VisionLlm` | `cache` | `boolean` | Response cache |
| `VisionLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `VisionLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `VisionLlm` | `contextReserve` | `number` | Room for the next call |
| `VisionLlm` | `contextTokens` | `number` | Context size |
| `VisionLlm` | `embedBasePath` | `string` | Embeddings base path |
| `VisionLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `VisionLlm` | `embedModel` | `string` | Embedding model |
| `VisionLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `VisionLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `VisionLlm` | `firstToolChoice` | `string` | First tool call |
| `VisionLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `VisionLlm` | `model` | `string` | Default chat model |
| `VisionLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `VisionLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `VisionLlm` | `providerOrder` | `[string]` | Provider order |
| `VisionLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `VisionLlm` | `providerSort` | `string` | Provider sort |
| `VisionLlm` | `reasoning` | `string` | Reasoning switch |
| `VisionLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `VisionLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `VisionLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `VisionLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `VisionRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `VisionRequest` | `bytesType` | `string` | Bytes content type |
| `VisionRequest` | `formEncoding` | `string` | Form encoding |
| `VisionRequest` | `formType` | `string` | Form content type |
| `VisionRequest` | `hostEnv` | `string` | Host variable |
| `VisionRequest` | `jsonType` | `string` | JSON content type |
| `VisionRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `VisionRequest` | `nextMarkers` | `[string]` | Next markers |
| `VisionRequest` | `paginations` | `[string]` | Paginations |
| `VisionRequest` | `portEnv` | `string` | Port variable |
| `VisionRequest` | `queryEncoding` | `string` | Query encoding |
| `VisionRequest` | `textType` | `string` | Text content type |
| `VisionRequest` | `timeoutMs` | `number` | Request timeout |
| `VisionRequest` | `tlsEnv` | `string` | TLS variable |
| `VisionRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `VisionRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `VisionHttp` | `alpn` | `[string]` | ALPN |
| `VisionHttp` | `bodyMethods` | `[string]` | Body methods |
| `VisionHttp` | `chunkSizePattern` | `string` | Chunk size |
| `VisionHttp` | `credential` | `secret` | Credential |
| `VisionHttp` | `credentialEncode` | `string` | Credential encode |
| `VisionHttp` | `credentialHeader` | `string` | Credential header |
| `VisionHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `VisionHttp` | `credentialIn` | `string` | Credential placement |
| `VisionHttp` | `credentialName` | `string` | Credential name |
| `VisionHttp` | `credentialOptional` | `boolean` | Credential optional |
| `VisionHttp` | `credentialPrefix` | `string` | Credential prefix |
| `VisionHttp` | `credentialScope` | `string` | Credential scope |
| `VisionHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `VisionHttp` | `framingHeaders` | `[string]` | Framing headers |
| `VisionHttp` | `hexDigits` | `string` | Hex digits |
| `VisionHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `VisionHttp` | `keepAlive` | `boolean` | Keep the connection |
| `VisionHttp` | `lengthPattern` | `string` | Content length |
| `VisionHttp` | `maxBody` | `number` | Largest body |
| `VisionHttp` | `maxHead` | `number` | Largest head |
| `VisionHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `VisionHttp` | `pool` | `string` | Connection pool |
| `VisionHttp` | `poolUses` | `number` | Calls per pooled socket |
| `VisionHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `VisionHttp` | `recvBytes` | `number` | Read size |
| `VisionHttp` | `serverName` | `string` | Server name |
| `VisionHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `VisionHttp` | `statusLinePattern` | `string` | Status line |
| `VisionHttp` | `stepOwner` | `string` |  |
| `VisionHttp` | `streams` | `[string]` | Streams |
| `VisionHttp` | `targetPattern` | `string` | Target |
| `VisionHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `VisionHttp` | `tokenPattern` | `string` | Token |
| `VisionHttp` | `valuePattern` | `string` | Header value |
| `DocxCli` | `binaryOutput` | `boolean` | Binary output |
| `DocxCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `DocxCli` | `cwd` | `string` | Working directory |
| `DocxCli` | `env` | `Map<string,string>` | Environment |
| `DocxCli` | `lines` | `boolean` | Line events |
| `DocxCli` | `passEnv` | `[string]` | Host variables passed through |
| `DocxCli` | `priority` | `string` | Scheduling priority |
| `DocxCli` | `stdio` | `string` | Standard streams |
| `DocxCli` | `stepOwner` | `string` |  |
| `DocumentText` | `docxExtensions` | `[string]` | Word extensions |
| `DocumentText` | `imageExtensions` | `[string]` | Image extensions |
| `DocumentText` | `imageMediaTypes` | `[DocImageType]` | Image media types |
| `DocumentText` | `pdfExtensions` | `[string]` | PDF extensions |
| `DocumentText` | `reader` | `string` | Reader |
| `DocumentText` | `sheetExtensions` | `[string]` | Spreadsheet extensions |
| `DocumentText` | `textExtensions` | `[string]` | Text extensions |
| `DocumentText` | `uploadDir` | `string` | Upload directory |
| `DocumentText` | `visionPrompt` | `string` | Vision prompt |
| `DocumentText` | `workDir` | `string` | Work directory |

### `std-f32`

encode numbers as IEEE 754 binary32 in exact integer arithmetic over math/*, no float-to-bits operator. F32_ENCODE { values, tag } answers F32_ENCODED { bits, rounded, tag } (the tag is echoed so two requests with equal answers stay distinct events): per value the unsigned bit pattern and the number it stands for, rounded to nearest with ties to the even mantissa (what a Rust f64 to f32 cast does). The binade is found from the natural log and corrected against exact powers of two; the value is scaled by an exact power of two to a count of units in the last place (2^-149 on the subnormal grid), rounded on that integer's exact fraction, and a round-up past 2^24 units carries into the next exponent. Overflow past the largest finite binary32 is refused as F32_REFUSED { index, reason: overflow }, never an infinity.

```clojure
uses F32 from "std/behaviors/std-f32"
```

Entity: `F32Run` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `F32Encode` | `F32_ENCODE`, `F32_DONE` | `F32_DONE`, `F32_ENCODED`, `F32_REFUSED` |

### `std-gzip`

Pack and unpack gzip through flate2. GZIP answers GZIP_ANSWERED { data, size, crc }; GUNZIP answers GUNZIP_ANSWERED { data, size, crc } or GZIP_REFUSED { reason }. Every gzip member is checked; crc is the last member's CRC32. level controls crate compression (0–9). A request may carry a key, which each answer echoes (empty when none), and a keyed run's fields return to their defaults once it has answered, so a composer can key each run to its own row (EXEC-STEP-1a) and the row ends quiet (EXEC-STEP-1b); an unkeyed run keeps them, as before. maxBytes bounds decompression output; a request may supply its own cap. Refusal codes: magic, method, flags, header-crc, truncated, block, crc, size, trailing, output-limit.

```clojure
uses Gzip from "std/behaviors/std-gzip"
```

Entity: `GzipRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Gunzip` | `GZIP`, `GZIP_CHECKED`, `GUNZIP`, `GUNZIP_CHECKED` | `GZIP_CHECKED`, `GUNZIP_CHECKED`, `GUNZIP_ANSWERED`, `GZIP_ANSWERED`, `GZIP_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Gunzip` | `level` | `number` | Compression level |
| `Gunzip` | `maxBytes` | `number` | Decompression output cap |

### `std-lolo-kotlin`

renders .lolo source as Kotlin text, so a learner who reads an exercise written in .lolo can read the same program as Kotlin text that follows the kernel's answers; the entity and payload types it names are the ones a generated model declares. It is std-lolo-source with the Kotlin vocabulary in config and nothing else: LOLO_TO_KOTLIN { source, path } answers KOTLIN_RENDERED { text, warnings }, or KOTLIN_RENDER_FAILED { error } when the source cannot be read or the request carries no absolute path (the types come from the kernel checker). Each trait becomes a class holding the entity (a var, rebuilt by copy on every set), state, ports and config, with one on<Event> method per event: an if / else if branch per transition (the from-state and the guard), the effects, then the new state; an emit records an Emitted(event, payload) in emitted with the payload built as the shell's generated payload type. The file is in package generated, beside the shell's Entities.kt and Events.kt (written by orb compile -s android), so the entity and payload types need no import. entityNames mirrors the Android shell's KOTLIN_RESERVED_TYPES table (orbital-shell-android backend.rs): an entity named like a Kotlin or Compose type is generated with the suffix Entity (Pair is PairEntity), and the constructor uses that name. Every number is a Double, as in the kernel; a length is a Long or a Double as the checker types it. Kernel answers that are null (a division by zero, nth past the end, a square root of a negative number) are nullable values, and default is an elvis, written once as a small helper. String length and slicing count code points. An operator with no Kotlin template is a named warning and a stub that throws when run; persist, fetch, notify, navigate and call-service are invoked on the ports function and each is listed in warnings; render-ui is a comment. See std-lolo-source for the config knobs and the type placeholders.

```clojure
uses LoloKotlin from "std/behaviors/std-lolo-kotlin"
```

Entity: `LoloKotlinRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoloKotlin` | `LOLO_TO_KOTLIN`, `SRC_TABLE_FAILED`, `SRC_STD`, `SRC_OPERATORS`, `LOLO_READ_FAILED`, `LOLO_READ`, `LOLO_RESOLVED`, `LOLO_INSPECTED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` | `KOTLIN_RENDERED`, `KOTLIN_RENDER_FAILED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoloKotlin` | `attrAccess` | `string` | Attribute access |
| `LoloKotlin` | `attributeRoots` | `Map<string,string>` | Attribute roots |
| `LoloKotlin` | `blockClose` | `string` | Block close |
| `LoloKotlin` | `bodyPrefix` | `string` | Body prefix |
| `LoloKotlin` | `boxForm` | `string` | Boxed field write |
| `LoloKotlin` | `branchClose` | `string` | Branch close |
| `LoloKotlin` | `branchFirst` | `string` | First branch |
| `LoloKotlin` | `branchNext` | `string` | Next branch |
| `LoloKotlin` | `branchTest` | `string` | Branch test |
| `LoloKotlin` | `branchTestPlain` | `string` | Branch test (no guard) |
| `LoloKotlin` | `calleeForm` | `string` | Callee form |
| `LoloKotlin` | `callees` | `Map<string,string>` | Callees |
| `LoloKotlin` | `classCase` | `string` | Class case |
| `LoloKotlin` | `classClose` | `string` | Class close |
| `LoloKotlin` | `classEmpty` | `string` | Class empty |
| `LoloKotlin` | `classOpen` | `string` | Class open |
| `LoloKotlin` | `commentForm` | `string` | Comment |
| `LoloKotlin` | `completeMethod` | `[string]` | Complete method |
| `LoloKotlin` | `condExpr` | `string` | Conditional expression |
| `LoloKotlin` | `configType` | `string` | Config type name |
| `LoloKotlin` | `constructor` | `[string]` | Constructor |
| `LoloKotlin` | `deliverCase` | `string` | Deliver case |
| `LoloKotlin` | `deliverCasePlain` | `string` | Deliver case (no payload) |
| `LoloKotlin` | `deliverClose` | `[string]` | Deliver close |
| `LoloKotlin` | `deliverOpen` | `[string]` | Deliver open |
| `LoloKotlin` | `elseOpen` | `string` | Else open |
| `LoloKotlin` | `emitForm` | `string` | Emit |
| `LoloKotlin` | `emitMethod` | `[string]` | Emit method |
| `LoloKotlin` | `emptyBody` | `string` | Empty body |
| `LoloKotlin` | `entityNames` | `Map<string,string>` | Entity names |
| `LoloKotlin` | `entityReadDefault` | `string` | Entity read default |
| `LoloKotlin` | `enumForm` | `string` | Enum member |
| `LoloKotlin` | `enumMemberCase` | `string` | Enum member case |
| `LoloKotlin` | `falseLit` | `string` | false |
| `LoloKotlin` | `fetchAll` | `string` | Fetch all |
| `LoloKotlin` | `fieldCase` | `string` | Field case |
| `LoloKotlin` | `fieldNames` | `Map<string,string>` | Field names |
| `LoloKotlin` | `fileHeader` | `string` | File header |
| `LoloKotlin` | `filterForm` | `string` | Filter form |
| `LoloKotlin` | `guardForm` | `[string]` | Listen guard |
| `LoloKotlin` | `guardName` | `string` | Guard name |
| `LoloKotlin` | `guardRef` | `string` | Guard reference |
| `LoloKotlin` | `helperGap` | `string` | Helper gap |
| `LoloKotlin` | `helpers` | `Map<string,[string]>` | Helpers |
| `LoloKotlin` | `ifOpen` | `string` | If open |
| `LoloKotlin` | `imports` | `Map<string,string>` | Imports |
| `LoloKotlin` | `indent` | `string` | Indent |
| `LoloKotlin` | `indexAccess` | `string` | Index access |
| `LoloKotlin` | `indexedSource` | `string` | Indexed source |
| `LoloKotlin` | `indexedVars` | `string` | Indexed loop target |
| `LoloKotlin` | `infix` | `Map<string,string>` | Infix operators |
| `LoloKotlin` | `infixForm` | `string` | Infix form |
| `LoloKotlin` | `itemAccess` | `string` | Item access |
| `LoloKotlin` | `itemRoots` | `Map<string,string>` | Item roots |
| `LoloKotlin` | `lambdaForm` | `string` | Lambda form |
| `LoloKotlin` | `lambdaOperators` | `Map<string,string>` | Lambda operators |
| `LoloKotlin` | `language` | `string` | Language name |
| `LoloKotlin` | `letExpr` | `string` | Let expression |
| `LoloKotlin` | `letStmt` | `string` | Let statement |
| `LoloKotlin` | `listForm` | `string` | List literal |
| `LoloKotlin` | `localAccess` | `string` | Local access |
| `LoloKotlin` | `localCase` | `string` | Local case |
| `LoloKotlin` | `mapClose` | `string` | Map close |
| `LoloKotlin` | `mapEmpty` | `string` | Empty map |
| `LoloKotlin` | `mapForm` | `[string]` | Listen mapping |
| `LoloKotlin` | `mapName` | `string` | Mapping name |
| `LoloKotlin` | `mapOpen` | `string` | Map open |
| `LoloKotlin` | `mapPair` | `string` | Map pair |
| `LoloKotlin` | `mapRef` | `string` | Mapping reference |
| `LoloKotlin` | `mapSep` | `string` | Map separator |
| `LoloKotlin` | `methodCase` | `string` | Method case |
| `LoloKotlin` | `methodClose` | `string` | Method close |
| `LoloKotlin` | `methodName` | `string` | Method name |
| `LoloKotlin` | `methodOpen` | `string` | Method open |
| `LoloKotlin` | `methodOpenPlain` | `string` | Method open (no payload) |
| `LoloKotlin` | `modelAlias` | `string` | Model alias |
| `LoloKotlin` | `modelAnnotation` | `string` | Model annotation |
| `LoloKotlin` | `modelClassClose` | `string` | Model close |
| `LoloKotlin` | `modelClassOpen` | `string` | Model open |
| `LoloKotlin` | `modelDefault` | `string` | Model default |
| `LoloKotlin` | `modelEmpty` | `string` | Model empty |
| `LoloKotlin` | `modelFactory` | `string` | Model collection default |
| `LoloKotlin` | `modelField` | `string` | Model field |
| `LoloKotlin` | `modelImportEach` | `boolean` | One import per name |
| `LoloKotlin` | `modelImportSep` | `string` | Model import separator |
| `LoloKotlin` | `modelImports` | `Map<string,string>` | Model imports |
| `LoloKotlin` | `narrowUnwrap` | `string` | Narrowed read unwrap |
| `LoloKotlin` | `nullEqForm` | `string` | Null equality form |
| `LoloKotlin` | `nullLit` | `string` | null |
| `LoloKotlin` | `nullNeForm` | `string` | Null inequality form |
| `LoloKotlin` | `nullTyped` | `string` | Typed null |
| `LoloKotlin` | `nullUnknown` | `string` | Untyped null |
| `LoloKotlin` | `numberForm` | `string` | Number form |
| `LoloKotlin` | `numberIntForm` | `string` | Integer form |
| `LoloKotlin` | `operators` | `Map<string,string>` | Operator templates |
| `LoloKotlin` | `pageArgForm` | `string` | Page argument form |
| `LoloKotlin` | `payloadCtor` | `string` | Payload constructor |
| `LoloKotlin` | `payloadDecode` | `string` | Payload decode |
| `LoloKotlin` | `payloadField` | `string` | Payload field |
| `LoloKotlin` | `payloadFieldOrder` | `string` | Payload field order |
| `LoloKotlin` | `payloadSep` | `string` | Payload separator |
| `LoloKotlin` | `payloadType` | `string` | Payload type name |
| `LoloKotlin` | `portCall` | `string` | Port call |
| `LoloKotlin` | `portCase` | `string` | Port name case |
| `LoloKotlin` | `portEffects` | `[string]` | Port effects |
| `LoloKotlin` | `portWarn` | `string` | Port warning |
| `LoloKotlin` | `programBinds` | `Map<string,string>` | Program binds |
| `LoloKotlin` | `programClose` | `[string]` | Program close |
| `LoloKotlin` | `programEntity` | `string` | Program entity |
| `LoloKotlin` | `programEntitySep` | `string` | Program entity separator |
| `LoloKotlin` | `programHandles` | `string` | Program handles |
| `LoloKotlin` | `programOpen` | `[string]` | Program open |
| `LoloKotlin` | `programRow` | `string` | Program row |
| `LoloKotlin` | `programStoreParam` | `string` | Program store parameter |
| `LoloKotlin` | `programTrait` | `string` | Program trait |
| `LoloKotlin` | `programTraitStore` | `string` | Program store trait |
| `LoloKotlin` | `programViewerParam` | `string` | Program viewer parameter |
| `LoloKotlin` | `recordField` | `string` | Record field |
| `LoloKotlin` | `recordForm` | `string` | Record form |
| `LoloKotlin` | `recordSep` | `string` | Record separator |
| `LoloKotlin` | `renderModels` | `boolean` | Render models |
| `LoloKotlin` | `requiresTypes` | `boolean` | Needs checker types |
| `LoloKotlin` | `routeForm` | `string` | Route form |
| `LoloKotlin` | `routedEffects` | `Map<string,string>` | Routed effects |
| `LoloKotlin` | `rowLocal` | `string` | Fetch row local |
| `LoloKotlin` | `sectionGap` | `string` | Section gap |
| `LoloKotlin` | `setAssign` | `string` | Set assign |
| `LoloKotlin` | `setCopy` | `string` | Set copy |
| `LoloKotlin` | `setStyle` | `string` | Set style |
| `LoloKotlin` | `stateAssign` | `string` | State assignment |
| `LoloKotlin` | `stateTest` | `string` | State test |
| `LoloKotlin` | `stringEscapes` | `Map<string,string>` | String escapes |
| `LoloKotlin` | `stringForm` | `string` | String form |
| `LoloKotlin` | `terminator` | `string` | Terminator |
| `LoloKotlin` | `trueLit` | `string` | true |
| `LoloKotlin` | `typeAny` | `string` | Any type |
| `LoloKotlin` | `typeDict` | `string` | Map type |
| `LoloKotlin` | `typeDictBare` | `string` | Bare map type |
| `LoloKotlin` | `typeList` | `string` | List type |
| `LoloKotlin` | `typeListBare` | `string` | Bare list type |
| `LoloKotlin` | `typeLiteral` | `string` | Literal type |
| `LoloKotlin` | `typeMap` | `Map<string,string>` | Type map |
| `LoloKotlin` | `typeNames` | `Map<string,string>` | Type names |
| `LoloKotlin` | `typeNullable` | `string` | Nullable type |
| `LoloKotlin` | `typeUnknown` | `string` | Unknown type |
| `LoloKotlin` | `unary` | `Map<string,string>` | Unary templates |
| `LoloKotlin` | `unionArmCase` | `string` | Union arm case |
| `LoloKotlin` | `unionArmForm` | `string` | Union arm |
| `LoloKotlin` | `unsupportedForm` | `string` | Unsupported form |
| `LoloKotlin` | `unsupportedWarn` | `string` | Unsupported warning |
| `LoloKotlin` | `voidPayload` | `string` | Void payload |

### `std-lolo-python`

renders .lolo source as Python text, so a learner who reads an exercise written in .lolo can see the same program as Python that runs and gives the kernel's answers. It is std-lolo-source with the Python vocabulary in config and nothing else: LOLO_TO_PYTHON { source } answers PYTHON_RENDERED { text, warnings }, or PYTHON_RENDER_FAILED { error } when the source cannot be read. Each trait becomes a class holding state, entity, ports and config, with one on_<event> method per event: an if/elif branch per transition (the from-state and the guard), the effects, then the new state; an emit records (event, payload) in self.emitted with the payload built as the shell's generated payload type. The entity and payload types are imported from orbital_app.generated.entities and orbital_app.generated.events, the modules the Python shell generates. Kernel answers that are null (a division by zero, nth past the end, a missing key) come from small helper functions written once, and only the ones the output uses. An operator with no Python template is a named warning and a stub that raises when run. persist, fetch, notify, navigate and call-service are called on the injected ports object and each is listed in warnings; render-ui is a comment. See std-lolo-source for the config knobs and the type placeholders.

```clojure
uses LoloPython from "std/behaviors/std-lolo-python"
```

Entity: `LoloPythonRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoloPython` | `LOLO_TO_PYTHON`, `SRC_TABLE_FAILED`, `SRC_STD`, `SRC_OPERATORS`, `LOLO_READ_FAILED`, `LOLO_READ`, `LOLO_RESOLVED`, `LOLO_INSPECTED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` | `PYTHON_RENDERED`, `PYTHON_RENDER_FAILED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoloPython` | `attrAccess` | `string` | Attribute access |
| `LoloPython` | `attributeRoots` | `Map<string,string>` | Attribute roots |
| `LoloPython` | `blockClose` | `string` | Block close |
| `LoloPython` | `bodyPrefix` | `string` | Body prefix |
| `LoloPython` | `boxForm` | `string` | Boxed field write |
| `LoloPython` | `branchClose` | `string` | Branch close |
| `LoloPython` | `branchFirst` | `string` | First branch |
| `LoloPython` | `branchNext` | `string` | Next branch |
| `LoloPython` | `branchTest` | `string` | Branch test |
| `LoloPython` | `branchTestPlain` | `string` | Branch test (no guard) |
| `LoloPython` | `calleeForm` | `string` | Callee form |
| `LoloPython` | `callees` | `Map<string,string>` | Callees |
| `LoloPython` | `classCase` | `string` | Class case |
| `LoloPython` | `classClose` | `string` | Class close |
| `LoloPython` | `classEmpty` | `string` | Class empty |
| `LoloPython` | `classOpen` | `string` | Class open |
| `LoloPython` | `commentForm` | `string` | Comment |
| `LoloPython` | `completeMethod` | `[string]` | Complete method |
| `LoloPython` | `condExpr` | `string` | Conditional expression |
| `LoloPython` | `configType` | `string` | Config type name |
| `LoloPython` | `constructor` | `[string]` | Constructor |
| `LoloPython` | `deliverCase` | `string` | Deliver case |
| `LoloPython` | `deliverCasePlain` | `string` | Deliver case (no payload) |
| `LoloPython` | `deliverClose` | `[string]` | Deliver close |
| `LoloPython` | `deliverOpen` | `[string]` | Deliver open |
| `LoloPython` | `elseOpen` | `string` | Else open |
| `LoloPython` | `emitForm` | `string` | Emit |
| `LoloPython` | `emitMethod` | `[string]` | Emit method |
| `LoloPython` | `emptyBody` | `string` | Empty body |
| `LoloPython` | `entityNames` | `Map<string,string>` | Entity names |
| `LoloPython` | `entityReadDefault` | `string` | Entity read default |
| `LoloPython` | `enumForm` | `string` | Enum member |
| `LoloPython` | `enumMemberCase` | `string` | Enum member case |
| `LoloPython` | `falseLit` | `string` | false |
| `LoloPython` | `fetchAll` | `string` | Fetch all |
| `LoloPython` | `fieldCase` | `string` | Field case |
| `LoloPython` | `fieldNames` | `Map<string,string>` | Field names |
| `LoloPython` | `fileHeader` | `string` | File header |
| `LoloPython` | `filterForm` | `string` | Filter form |
| `LoloPython` | `guardForm` | `[string]` | Listen guard |
| `LoloPython` | `guardName` | `string` | Guard name |
| `LoloPython` | `guardRef` | `string` | Guard reference |
| `LoloPython` | `helperGap` | `string` | Helper gap |
| `LoloPython` | `helpers` | `Map<string,[string]>` | Helpers |
| `LoloPython` | `ifOpen` | `string` | If open |
| `LoloPython` | `imports` | `Map<string,string>` | Imports |
| `LoloPython` | `indent` | `string` | Indent |
| `LoloPython` | `indexAccess` | `string` | Index access |
| `LoloPython` | `indexedSource` | `string` | Indexed source |
| `LoloPython` | `indexedVars` | `string` | Indexed loop target |
| `LoloPython` | `infix` | `Map<string,string>` | Infix operators |
| `LoloPython` | `infixForm` | `string` | Infix form |
| `LoloPython` | `itemAccess` | `string` | Item access |
| `LoloPython` | `itemRoots` | `Map<string,string>` | Item roots |
| `LoloPython` | `lambdaForm` | `string` | Lambda form |
| `LoloPython` | `lambdaOperators` | `Map<string,string>` | Lambda operators |
| `LoloPython` | `language` | `string` | Language name |
| `LoloPython` | `letExpr` | `string` | Let expression |
| `LoloPython` | `letStmt` | `string` | Let statement |
| `LoloPython` | `listForm` | `string` | List literal |
| `LoloPython` | `localAccess` | `string` | Local access |
| `LoloPython` | `localCase` | `string` | Local case |
| `LoloPython` | `mapClose` | `string` | Map close |
| `LoloPython` | `mapEmpty` | `string` | Empty map |
| `LoloPython` | `mapForm` | `[string]` | Listen mapping |
| `LoloPython` | `mapName` | `string` | Mapping name |
| `LoloPython` | `mapOpen` | `string` | Map open |
| `LoloPython` | `mapPair` | `string` | Map pair |
| `LoloPython` | `mapRef` | `string` | Mapping reference |
| `LoloPython` | `mapSep` | `string` | Map separator |
| `LoloPython` | `methodCase` | `string` | Method case |
| `LoloPython` | `methodClose` | `string` | Method close |
| `LoloPython` | `methodName` | `string` | Method name |
| `LoloPython` | `methodOpen` | `string` | Method open |
| `LoloPython` | `methodOpenPlain` | `string` | Method open (no payload) |
| `LoloPython` | `modelAlias` | `string` | Model alias |
| `LoloPython` | `modelAnnotation` | `string` | Model annotation |
| `LoloPython` | `modelClassClose` | `string` | Model close |
| `LoloPython` | `modelClassOpen` | `string` | Model open |
| `LoloPython` | `modelDefault` | `string` | Model default |
| `LoloPython` | `modelEmpty` | `string` | Model empty |
| `LoloPython` | `modelFactory` | `string` | Model collection default |
| `LoloPython` | `modelField` | `string` | Model field |
| `LoloPython` | `modelImportEach` | `boolean` | One import per name |
| `LoloPython` | `modelImportSep` | `string` | Model import separator |
| `LoloPython` | `modelImports` | `Map<string,string>` | Model imports |
| `LoloPython` | `narrowUnwrap` | `string` | Narrowed read unwrap |
| `LoloPython` | `nullEqForm` | `string` | Null equality form |
| `LoloPython` | `nullLit` | `string` | null |
| `LoloPython` | `nullNeForm` | `string` | Null inequality form |
| `LoloPython` | `nullTyped` | `string` | Typed null |
| `LoloPython` | `nullUnknown` | `string` | Untyped null |
| `LoloPython` | `numberForm` | `string` | Number form |
| `LoloPython` | `numberIntForm` | `string` | Integer form |
| `LoloPython` | `operators` | `Map<string,string>` | Operator templates |
| `LoloPython` | `pageArgForm` | `string` | Page argument form |
| `LoloPython` | `payloadCtor` | `string` | Payload constructor |
| `LoloPython` | `payloadDecode` | `string` | Payload decode |
| `LoloPython` | `payloadField` | `string` | Payload field |
| `LoloPython` | `payloadFieldOrder` | `string` | Payload field order |
| `LoloPython` | `payloadSep` | `string` | Payload separator |
| `LoloPython` | `payloadType` | `string` | Payload type name |
| `LoloPython` | `portCall` | `string` | Port call |
| `LoloPython` | `portCase` | `string` | Port name case |
| `LoloPython` | `portEffects` | `[string]` | Port effects |
| `LoloPython` | `portWarn` | `string` | Port warning |
| `LoloPython` | `programBinds` | `Map<string,string>` | Program binds |
| `LoloPython` | `programClose` | `[string]` | Program close |
| `LoloPython` | `programEntity` | `string` | Program entity |
| `LoloPython` | `programEntitySep` | `string` | Program entity separator |
| `LoloPython` | `programHandles` | `string` | Program handles |
| `LoloPython` | `programOpen` | `[string]` | Program open |
| `LoloPython` | `programRow` | `string` | Program row |
| `LoloPython` | `programStoreParam` | `string` | Program store parameter |
| `LoloPython` | `programTrait` | `string` | Program trait |
| `LoloPython` | `programTraitStore` | `string` | Program store trait |
| `LoloPython` | `programViewerParam` | `string` | Program viewer parameter |
| `LoloPython` | `recordField` | `string` | Record field |
| `LoloPython` | `recordForm` | `string` | Record form |
| `LoloPython` | `recordSep` | `string` | Record separator |
| `LoloPython` | `renderModels` | `boolean` | Render models |
| `LoloPython` | `requiresTypes` | `boolean` | Needs checker types |
| `LoloPython` | `routeForm` | `string` | Route form |
| `LoloPython` | `routedEffects` | `Map<string,string>` | Routed effects |
| `LoloPython` | `rowLocal` | `string` | Fetch row local |
| `LoloPython` | `sectionGap` | `string` | Section gap |
| `LoloPython` | `setAssign` | `string` | Set assign |
| `LoloPython` | `setCopy` | `string` | Set copy |
| `LoloPython` | `setStyle` | `string` | Set style |
| `LoloPython` | `stateAssign` | `string` | State assignment |
| `LoloPython` | `stateTest` | `string` | State test |
| `LoloPython` | `stringEscapes` | `Map<string,string>` | String escapes |
| `LoloPython` | `stringForm` | `string` | String form |
| `LoloPython` | `terminator` | `string` | Terminator |
| `LoloPython` | `trueLit` | `string` | true |
| `LoloPython` | `typeAny` | `string` | Any type |
| `LoloPython` | `typeDict` | `string` | Map type |
| `LoloPython` | `typeDictBare` | `string` | Bare map type |
| `LoloPython` | `typeList` | `string` | List type |
| `LoloPython` | `typeListBare` | `string` | Bare list type |
| `LoloPython` | `typeLiteral` | `string` | Literal type |
| `LoloPython` | `typeMap` | `Map<string,string>` | Type map |
| `LoloPython` | `typeNames` | `Map<string,string>` | Type names |
| `LoloPython` | `typeNullable` | `string` | Nullable type |
| `LoloPython` | `typeUnknown` | `string` | Unknown type |
| `LoloPython` | `unary` | `Map<string,string>` | Unary templates |
| `LoloPython` | `unionArmCase` | `string` | Union arm case |
| `LoloPython` | `unionArmForm` | `string` | Union arm |
| `LoloPython` | `unsupportedForm` | `string` | Unsupported form |
| `LoloPython` | `unsupportedWarn` | `string` | Unsupported warning |
| `LoloPython` | `voidPayload` | `string` | Void payload |

### `std-lolo-rust`

renders .lolo source as Rust text, so a learner who reads an exercise written in .lolo can see the same program as Rust that compiles against the Rust shell's generated models and gives the kernel's answers. It is std-lolo-source with the Rust vocabulary in config and nothing else: LOLO_TO_RUST { source, path } answers RUST_RENDERED { text, warnings }, or RUST_RENDER_FAILED { error } when the source cannot be read or the request carries no path (the checker's types are required). Each trait becomes a struct holding state, entity, a ports callback and the emitted events, with one on_<event>(&mut self, payload: &<Trait><EVENT>Payload) method per event: an if / else if branch per transition (the from-state and the guard), the effects, then the new state; an emit records (event, the serde_json value of the payload built as the shell's generated payload type) in self.emitted. The entity and payload types are imported from crate::generated::entities and crate::generated::events, the modules the Rust shell generates. Numbers are f64. A failable operator (division, modulo, sqrt, ln, log10, pow, acos, asin, nth, first, last, to-int, avg, max, min) answers Option<f64> and default unwraps it. A set and every payload field convert the value with clone().into(), so a defaulted entity field (Option<T> in the shell's model) and a required one are written the same way, and a read of a defaulted entity field unwraps to its declared default. Kernel answers that are null or errors come from small helper functions written once, and only the ones the output uses; string length, slicing and padding count characters, and a count or index that is not a whole number panics as the kernel errors. An operator with no Rust template is a named warning and a stub that panics when run. persist, fetch, notify, navigate and call-service are called on the injected ports callback with the effect name and their arguments as JSON, and each is listed in warnings; render-ui is a comment. Limits: a trait's config knobs are not rendered; fields the checker types int are i64 in the shell's models and are not converted from f64; a literal dotted path in object/get is read as one flat key; array/zip needs two lists of one type; object/keys, values and entries have no template because the shell's maps are ordered by key while the kernel keeps insertion order. See std-lolo-source for the config knobs and the type placeholders.

```clojure
uses LoloRust from "std/behaviors/std-lolo-rust"
```

Entity: `LoloRustRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoloRust` | `LOLO_TO_RUST`, `SRC_TABLE_FAILED`, `SRC_STD`, `SRC_OPERATORS`, `LOLO_READ_FAILED`, `LOLO_READ`, `LOLO_RESOLVED`, `LOLO_INSPECTED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` | `RUST_RENDERED`, `RUST_RENDER_FAILED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoloRust` | `attrAccess` | `string` | Attribute access |
| `LoloRust` | `attributeRoots` | `Map<string,string>` | Attribute roots |
| `LoloRust` | `blockClose` | `string` | Block close |
| `LoloRust` | `bodyPrefix` | `string` | Body prefix |
| `LoloRust` | `boxForm` | `string` | Boxed field write |
| `LoloRust` | `branchClose` | `string` | Branch close |
| `LoloRust` | `branchFirst` | `string` | First branch |
| `LoloRust` | `branchNext` | `string` | Next branch |
| `LoloRust` | `branchTest` | `string` | Branch test |
| `LoloRust` | `branchTestPlain` | `string` | Branch test (no guard) |
| `LoloRust` | `calleeForm` | `string` | Callee form |
| `LoloRust` | `callees` | `Map<string,string>` | Callees |
| `LoloRust` | `classCase` | `string` | Class case |
| `LoloRust` | `classClose` | `string` | Class close |
| `LoloRust` | `classEmpty` | `string` | Class empty |
| `LoloRust` | `classOpen` | `string` | Class open |
| `LoloRust` | `commentForm` | `string` | Comment |
| `LoloRust` | `completeMethod` | `[string]` | Complete method |
| `LoloRust` | `condExpr` | `string` | Conditional expression |
| `LoloRust` | `configType` | `string` | Config type name |
| `LoloRust` | `constructor` | `[string]` | Constructor |
| `LoloRust` | `deliverCase` | `string` | Deliver case |
| `LoloRust` | `deliverCasePlain` | `string` | Deliver case (no payload) |
| `LoloRust` | `deliverClose` | `[string]` | Deliver close |
| `LoloRust` | `deliverOpen` | `[string]` | Deliver open |
| `LoloRust` | `elseOpen` | `string` | Else open |
| `LoloRust` | `emitForm` | `string` | Emit |
| `LoloRust` | `emitMethod` | `[string]` | Emit method |
| `LoloRust` | `emptyBody` | `string` | Empty body |
| `LoloRust` | `entityNames` | `Map<string,string>` | Entity names |
| `LoloRust` | `entityReadDefault` | `string` | Entity read default |
| `LoloRust` | `enumForm` | `string` | Enum member |
| `LoloRust` | `enumMemberCase` | `string` | Enum member case |
| `LoloRust` | `falseLit` | `string` | false |
| `LoloRust` | `fetchAll` | `string` | Fetch all |
| `LoloRust` | `fieldCase` | `string` | Field case |
| `LoloRust` | `fieldNames` | `Map<string,string>` | Field names |
| `LoloRust` | `fileHeader` | `string` | File header |
| `LoloRust` | `filterForm` | `string` | Filter form |
| `LoloRust` | `guardForm` | `[string]` | Listen guard |
| `LoloRust` | `guardName` | `string` | Guard name |
| `LoloRust` | `guardRef` | `string` | Guard reference |
| `LoloRust` | `helperGap` | `string` | Helper gap |
| `LoloRust` | `helpers` | `Map<string,[string]>` | Helpers |
| `LoloRust` | `ifOpen` | `string` | If open |
| `LoloRust` | `imports` | `Map<string,string>` | Imports |
| `LoloRust` | `indent` | `string` | Indent |
| `LoloRust` | `indexAccess` | `string` | Index access |
| `LoloRust` | `indexedSource` | `string` | Indexed source |
| `LoloRust` | `indexedVars` | `string` | Indexed loop target |
| `LoloRust` | `infix` | `Map<string,string>` | Infix operators |
| `LoloRust` | `infixForm` | `string` | Infix form |
| `LoloRust` | `itemAccess` | `string` | Item access |
| `LoloRust` | `itemRoots` | `Map<string,string>` | Item roots |
| `LoloRust` | `lambdaForm` | `string` | Lambda form |
| `LoloRust` | `lambdaOperators` | `Map<string,string>` | Lambda operators |
| `LoloRust` | `language` | `string` | Language name |
| `LoloRust` | `letExpr` | `string` | Let expression |
| `LoloRust` | `letStmt` | `string` | Let statement |
| `LoloRust` | `listForm` | `string` | List literal |
| `LoloRust` | `localAccess` | `string` | Local access |
| `LoloRust` | `localCase` | `string` | Local case |
| `LoloRust` | `mapClose` | `string` | Map close |
| `LoloRust` | `mapEmpty` | `string` | Empty map |
| `LoloRust` | `mapForm` | `[string]` | Listen mapping |
| `LoloRust` | `mapName` | `string` | Mapping name |
| `LoloRust` | `mapOpen` | `string` | Map open |
| `LoloRust` | `mapPair` | `string` | Map pair |
| `LoloRust` | `mapRef` | `string` | Mapping reference |
| `LoloRust` | `mapSep` | `string` | Map separator |
| `LoloRust` | `methodCase` | `string` | Method case |
| `LoloRust` | `methodClose` | `string` | Method close |
| `LoloRust` | `methodName` | `string` | Method name |
| `LoloRust` | `methodOpen` | `string` | Method open |
| `LoloRust` | `methodOpenPlain` | `string` | Method open (no payload) |
| `LoloRust` | `modelAlias` | `string` | Model alias |
| `LoloRust` | `modelAnnotation` | `string` | Model annotation |
| `LoloRust` | `modelClassClose` | `string` | Model close |
| `LoloRust` | `modelClassOpen` | `string` | Model open |
| `LoloRust` | `modelDefault` | `string` | Model default |
| `LoloRust` | `modelEmpty` | `string` | Model empty |
| `LoloRust` | `modelFactory` | `string` | Model collection default |
| `LoloRust` | `modelField` | `string` | Model field |
| `LoloRust` | `modelImportEach` | `boolean` | One import per name |
| `LoloRust` | `modelImportSep` | `string` | Model import separator |
| `LoloRust` | `modelImports` | `Map<string,string>` | Model imports |
| `LoloRust` | `narrowUnwrap` | `string` | Narrowed read unwrap |
| `LoloRust` | `nullEqForm` | `string` | Null equality form |
| `LoloRust` | `nullLit` | `string` | null |
| `LoloRust` | `nullNeForm` | `string` | Null inequality form |
| `LoloRust` | `nullTyped` | `string` | Typed null |
| `LoloRust` | `nullUnknown` | `string` | Untyped null |
| `LoloRust` | `numberForm` | `string` | Number form |
| `LoloRust` | `numberIntForm` | `string` | Integer form |
| `LoloRust` | `operators` | `Map<string,string>` | Operator templates |
| `LoloRust` | `pageArgForm` | `string` | Page argument form |
| `LoloRust` | `payloadCtor` | `string` | Payload constructor |
| `LoloRust` | `payloadDecode` | `string` | Payload decode |
| `LoloRust` | `payloadField` | `string` | Payload field |
| `LoloRust` | `payloadFieldOrder` | `string` | Payload field order |
| `LoloRust` | `payloadSep` | `string` | Payload separator |
| `LoloRust` | `payloadType` | `string` | Payload type name |
| `LoloRust` | `portCall` | `string` | Port call |
| `LoloRust` | `portCase` | `string` | Port name case |
| `LoloRust` | `portEffects` | `[string]` | Port effects |
| `LoloRust` | `portWarn` | `string` | Port warning |
| `LoloRust` | `programBinds` | `Map<string,string>` | Program binds |
| `LoloRust` | `programClose` | `[string]` | Program close |
| `LoloRust` | `programEntity` | `string` | Program entity |
| `LoloRust` | `programEntitySep` | `string` | Program entity separator |
| `LoloRust` | `programHandles` | `string` | Program handles |
| `LoloRust` | `programOpen` | `[string]` | Program open |
| `LoloRust` | `programRow` | `string` | Program row |
| `LoloRust` | `programStoreParam` | `string` | Program store parameter |
| `LoloRust` | `programTrait` | `string` | Program trait |
| `LoloRust` | `programTraitStore` | `string` | Program store trait |
| `LoloRust` | `programViewerParam` | `string` | Program viewer parameter |
| `LoloRust` | `recordField` | `string` | Record field |
| `LoloRust` | `recordForm` | `string` | Record form |
| `LoloRust` | `recordSep` | `string` | Record separator |
| `LoloRust` | `renderModels` | `boolean` | Render models |
| `LoloRust` | `requiresTypes` | `boolean` | Needs checker types |
| `LoloRust` | `routeForm` | `string` | Route form |
| `LoloRust` | `routedEffects` | `Map<string,string>` | Routed effects |
| `LoloRust` | `rowLocal` | `string` | Fetch row local |
| `LoloRust` | `sectionGap` | `string` | Section gap |
| `LoloRust` | `setAssign` | `string` | Set assign |
| `LoloRust` | `setCopy` | `string` | Set copy |
| `LoloRust` | `setStyle` | `string` | Set style |
| `LoloRust` | `stateAssign` | `string` | State assignment |
| `LoloRust` | `stateTest` | `string` | State test |
| `LoloRust` | `stringEscapes` | `Map<string,string>` | String escapes |
| `LoloRust` | `stringForm` | `string` | String form |
| `LoloRust` | `terminator` | `string` | Terminator |
| `LoloRust` | `trueLit` | `string` | true |
| `LoloRust` | `typeAny` | `string` | Any type |
| `LoloRust` | `typeDict` | `string` | Map type |
| `LoloRust` | `typeDictBare` | `string` | Bare map type |
| `LoloRust` | `typeList` | `string` | List type |
| `LoloRust` | `typeListBare` | `string` | Bare list type |
| `LoloRust` | `typeLiteral` | `string` | Literal type |
| `LoloRust` | `typeMap` | `Map<string,string>` | Type map |
| `LoloRust` | `typeNames` | `Map<string,string>` | Type names |
| `LoloRust` | `typeNullable` | `string` | Nullable type |
| `LoloRust` | `typeUnknown` | `string` | Unknown type |
| `LoloRust` | `unary` | `Map<string,string>` | Unary templates |
| `LoloRust` | `unionArmCase` | `string` | Union arm case |
| `LoloRust` | `unionArmForm` | `string` | Union arm |
| `LoloRust` | `unsupportedForm` | `string` | Unsupported form |
| `LoloRust` | `unsupportedWarn` | `string` | Unsupported warning |
| `LoloRust` | `voidPayload` | `string` | Void payload |

### `std-lolo-source`

renders .lolo source as native code in any target language, with every spelling of the language in config. LOLO_TO_SOURCE { source, path? } answers SOURCE_RENDERED { text, warnings }, or SOURCE_RENDER_FAILED { error } when the source cannot be read, the installed operator table is not readable, a render is already running, or the target needs the checker's types (requiresTypes) and the request carries no path. The output never calls the kernel and gives the kernel's answers. 
Pipeline: it reads the installed operator table once per request (the file @almadar/std declares as orbLanguage.operators, for the operator names only), reads the program with program/read, collects the containers and the traits, renders every guard, effect and default with tree/fold, and assembles imports, helpers and one class per trait. A list is a call exactly when its first item is a string naming an operator of that table (a form included: fn, let, if, do, set, emit, render-ui, when) or match or invoke; any other list is a list literal. 
Templates are strings with {{key}} placeholders filled in one pass, so text that looks like a placeholder inside a program string is never filled twice. A call takes the first of: the lambda template (lambdaOperators, when the second argument is an fn), the unary template (one argument), the infix symbol (two or more arguments), operators[op#N] (exactly N arguments), operators[op], the callee (callees). An operator no table covers is the unsupported form, which must raise when run, plus the warning unsupportedWarn: the output never calls a name it does not define. helpers keys an operator or token to the definitions it needs; each used definition is written once, sorted. imports keys an operator or token to its import line. 
An effect listed in portEffects is called on the ports object (portCall) and each is a warning that names the site (Trait.EVENT). render-ui is a comment. emit builds the payload as the shell's generated payload type (payloadType names it like the TypeScript shell, <Trait><EVENT>Payload) and the entity and payload types are imported (modelImports) unless renderModels is true, which writes the entities and type aliases as model code. set is an assignment, or with setStyle copy a rebuilt entity (one field deep; a deeper path warns). entityReadDefault, when set, reads a defaulted entity field with a scalar or empty default as coalesce(field, default). 
Types: with the original absolute path of the .lolo file the reader answers the kernel checker's type of every node (program/read with inspect) by ir-path. {{type}} in an operator template is the type of the call, {{type0}}, {{type1}}... the types of its arguments, and {{type}} in letStmt and letExpr the type of the bound value; each is typeNames[type text] when listed, else the checker's text, else typeUnknown. The atom infers no type itself. A typed target sets requiresTypes. 
Literals: stringEscapes adds target-specific replacements inside every string literal (sorted key order, quotes untouched); numberIntForm writes a number whose JSON text is an integer and numberForm writes any other. A map literal with no pair is mapEmpty when set. entityNames renames the .lolo entity wherever its name is written, payloadFieldOrder sorted lists payload fields by name, and fileHeader is written before the imports.
Known limits: a let binding named like an operator (path, list, log...) adds a spurious unsupported or port warning for the binding; entityReadDefault covers scalar and empty-collection defaults only; a fn body renders its last expression only.

```clojure
uses LoloSource from "std/behaviors/std-lolo-source"
```

Entity: `LoloSourceRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoloSource` | `LOLO_TO_SOURCE`, `SRC_TABLE_FAILED`, `SRC_STD`, `SRC_OPERATORS`, `LOLO_READ_FAILED`, `LOLO_READ`, `LOLO_RESOLVED`, `LOLO_INSPECTED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` | `SOURCE_RENDERED`, `SOURCE_RENDER_FAILED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoloSource` | `attrAccess` | `string` | Attribute access |
| `LoloSource` | `attributeRoots` | `Map<string,string>` | Attribute roots |
| `LoloSource` | `blockClose` | `string` | Block close |
| `LoloSource` | `bodyPrefix` | `string` | Body prefix |
| `LoloSource` | `boxForm` | `string` | Boxed field write |
| `LoloSource` | `branchClose` | `string` | Branch close |
| `LoloSource` | `branchFirst` | `string` | First branch |
| `LoloSource` | `branchNext` | `string` | Next branch |
| `LoloSource` | `branchTest` | `string` | Branch test |
| `LoloSource` | `branchTestPlain` | `string` | Branch test (no guard) |
| `LoloSource` | `calleeForm` | `string` | Callee form |
| `LoloSource` | `callees` | `Map<string,string>` | Callees |
| `LoloSource` | `classCase` | `string` | Class case |
| `LoloSource` | `classClose` | `string` | Class close |
| `LoloSource` | `classEmpty` | `string` | Class empty |
| `LoloSource` | `classOpen` | `string` | Class open |
| `LoloSource` | `commentForm` | `string` | Comment |
| `LoloSource` | `completeMethod` | `[string]` | Complete method |
| `LoloSource` | `condExpr` | `string` | Conditional expression |
| `LoloSource` | `configType` | `string` | Config type name |
| `LoloSource` | `constructor` | `[string]` | Constructor |
| `LoloSource` | `deliverCase` | `string` | Deliver case |
| `LoloSource` | `deliverCasePlain` | `string` | Deliver case (no payload) |
| `LoloSource` | `deliverClose` | `[string]` | Deliver close |
| `LoloSource` | `deliverOpen` | `[string]` | Deliver open |
| `LoloSource` | `elseOpen` | `string` | Else open |
| `LoloSource` | `emitForm` | `string` | Emit |
| `LoloSource` | `emitMethod` | `[string]` | Emit method |
| `LoloSource` | `emptyBody` | `string` | Empty body |
| `LoloSource` | `entityNames` | `Map<string,string>` | Entity names |
| `LoloSource` | `entityReadDefault` | `string` | Entity read default |
| `LoloSource` | `enumForm` | `string` | Enum member |
| `LoloSource` | `enumMemberCase` | `string` | Enum member case |
| `LoloSource` | `falseLit` | `string` | false |
| `LoloSource` | `fetchAll` | `string` | Fetch all |
| `LoloSource` | `fieldCase` | `string` | Field case |
| `LoloSource` | `fieldNames` | `Map<string,string>` | Field names |
| `LoloSource` | `fileHeader` | `string` | File header |
| `LoloSource` | `filterForm` | `string` | Filter form |
| `LoloSource` | `guardForm` | `[string]` | Listen guard |
| `LoloSource` | `guardName` | `string` | Guard name |
| `LoloSource` | `guardRef` | `string` | Guard reference |
| `LoloSource` | `helperGap` | `string` | Helper gap |
| `LoloSource` | `helpers` | `Map<string,[string]>` | Helpers |
| `LoloSource` | `ifOpen` | `string` | If open |
| `LoloSource` | `imports` | `Map<string,string>` | Imports |
| `LoloSource` | `indent` | `string` | Indent |
| `LoloSource` | `indexAccess` | `string` | Index access |
| `LoloSource` | `indexedSource` | `string` | Indexed source |
| `LoloSource` | `indexedVars` | `string` | Indexed loop target |
| `LoloSource` | `infix` | `Map<string,string>` | Infix operators |
| `LoloSource` | `infixForm` | `string` | Infix form |
| `LoloSource` | `itemAccess` | `string` | Item access |
| `LoloSource` | `itemRoots` | `Map<string,string>` | Item roots |
| `LoloSource` | `lambdaForm` | `string` | Lambda form |
| `LoloSource` | `lambdaOperators` | `Map<string,string>` | Lambda operators |
| `LoloSource` | `language` | `string` | Language name |
| `LoloSource` | `letExpr` | `string` | Let expression |
| `LoloSource` | `letStmt` | `string` | Let statement |
| `LoloSource` | `listForm` | `string` | List literal |
| `LoloSource` | `localAccess` | `string` | Local access |
| `LoloSource` | `localCase` | `string` | Local case |
| `LoloSource` | `mapClose` | `string` | Map close |
| `LoloSource` | `mapEmpty` | `string` | Empty map |
| `LoloSource` | `mapForm` | `[string]` | Listen mapping |
| `LoloSource` | `mapName` | `string` | Mapping name |
| `LoloSource` | `mapOpen` | `string` | Map open |
| `LoloSource` | `mapPair` | `string` | Map pair |
| `LoloSource` | `mapRef` | `string` | Mapping reference |
| `LoloSource` | `mapSep` | `string` | Map separator |
| `LoloSource` | `methodCase` | `string` | Method case |
| `LoloSource` | `methodClose` | `string` | Method close |
| `LoloSource` | `methodName` | `string` | Method name |
| `LoloSource` | `methodOpen` | `string` | Method open |
| `LoloSource` | `methodOpenPlain` | `string` | Method open (no payload) |
| `LoloSource` | `modelAlias` | `string` | Model alias |
| `LoloSource` | `modelAnnotation` | `string` | Model annotation |
| `LoloSource` | `modelClassClose` | `string` | Model close |
| `LoloSource` | `modelClassOpen` | `string` | Model open |
| `LoloSource` | `modelDefault` | `string` | Model default |
| `LoloSource` | `modelEmpty` | `string` | Model empty |
| `LoloSource` | `modelFactory` | `string` | Model collection default |
| `LoloSource` | `modelField` | `string` | Model field |
| `LoloSource` | `modelImportEach` | `boolean` | One import per name |
| `LoloSource` | `modelImportSep` | `string` | Model import separator |
| `LoloSource` | `modelImports` | `Map<string,string>` | Model imports |
| `LoloSource` | `narrowUnwrap` | `string` | Narrowed read unwrap |
| `LoloSource` | `nullEqForm` | `string` | Null equality form |
| `LoloSource` | `nullLit` | `string` | null |
| `LoloSource` | `nullNeForm` | `string` | Null inequality form |
| `LoloSource` | `nullTyped` | `string` | Typed null |
| `LoloSource` | `nullUnknown` | `string` | Untyped null |
| `LoloSource` | `numberForm` | `string` | Number form |
| `LoloSource` | `numberIntForm` | `string` | Integer form |
| `LoloSource` | `operators` | `Map<string,string>` | Operator templates |
| `LoloSource` | `pageArgForm` | `string` | Page argument form |
| `LoloSource` | `payloadCtor` | `string` | Payload constructor |
| `LoloSource` | `payloadDecode` | `string` | Payload decode |
| `LoloSource` | `payloadField` | `string` | Payload field |
| `LoloSource` | `payloadFieldOrder` | `string` | Payload field order |
| `LoloSource` | `payloadSep` | `string` | Payload separator |
| `LoloSource` | `payloadType` | `string` | Payload type name |
| `LoloSource` | `portCall` | `string` | Port call |
| `LoloSource` | `portCase` | `string` | Port name case |
| `LoloSource` | `portEffects` | `[string]` | Port effects |
| `LoloSource` | `portWarn` | `string` | Port warning |
| `LoloSource` | `programBinds` | `Map<string,string>` | Program binds |
| `LoloSource` | `programClose` | `[string]` | Program close |
| `LoloSource` | `programEntity` | `string` | Program entity |
| `LoloSource` | `programEntitySep` | `string` | Program entity separator |
| `LoloSource` | `programHandles` | `string` | Program handles |
| `LoloSource` | `programOpen` | `[string]` | Program open |
| `LoloSource` | `programRow` | `string` | Program row |
| `LoloSource` | `programStoreParam` | `string` | Program store parameter |
| `LoloSource` | `programTrait` | `string` | Program trait |
| `LoloSource` | `programTraitStore` | `string` | Program store trait |
| `LoloSource` | `programViewerParam` | `string` | Program viewer parameter |
| `LoloSource` | `recordField` | `string` | Record field |
| `LoloSource` | `recordForm` | `string` | Record form |
| `LoloSource` | `recordSep` | `string` | Record separator |
| `LoloSource` | `renderModels` | `boolean` | Render models |
| `LoloSource` | `requiresTypes` | `boolean` | Needs checker types |
| `LoloSource` | `routeForm` | `string` | Route form |
| `LoloSource` | `routedEffects` | `Map<string,string>` | Routed effects |
| `LoloSource` | `rowLocal` | `string` | Fetch row local |
| `LoloSource` | `sectionGap` | `string` | Section gap |
| `LoloSource` | `setAssign` | `string` | Set assign |
| `LoloSource` | `setCopy` | `string` | Set copy |
| `LoloSource` | `setStyle` | `string` | Set style |
| `LoloSource` | `stateAssign` | `string` | State assignment |
| `LoloSource` | `stateTest` | `string` | State test |
| `LoloSource` | `stringEscapes` | `Map<string,string>` | String escapes |
| `LoloSource` | `stringForm` | `string` | String form |
| `LoloSource` | `terminator` | `string` | Terminator |
| `LoloSource` | `trueLit` | `string` | true |
| `LoloSource` | `typeAny` | `string` | Any type |
| `LoloSource` | `typeDict` | `string` | Map type |
| `LoloSource` | `typeDictBare` | `string` | Bare map type |
| `LoloSource` | `typeList` | `string` | List type |
| `LoloSource` | `typeListBare` | `string` | Bare list type |
| `LoloSource` | `typeLiteral` | `string` | Literal type |
| `LoloSource` | `typeMap` | `Map<string,string>` | Type map |
| `LoloSource` | `typeNames` | `Map<string,string>` | Type names |
| `LoloSource` | `typeNullable` | `string` | Nullable type |
| `LoloSource` | `typeUnknown` | `string` | Unknown type |
| `LoloSource` | `unary` | `Map<string,string>` | Unary templates |
| `LoloSource` | `unionArmCase` | `string` | Union arm case |
| `LoloSource` | `unionArmForm` | `string` | Union arm |
| `LoloSource` | `unsupportedForm` | `string` | Unsupported form |
| `LoloSource` | `unsupportedWarn` | `string` | Unsupported warning |
| `LoloSource` | `voidPayload` | `string` | Void payload |

### `std-lolo-swift`

renders .lolo source as Swift, so a learner who reads an exercise written in .lolo can read the same program as Swift text that follows the kernel's answers; the entity and payload types it names are the ones a generated model declares. It is std-lolo-source with the Swift vocabulary in config and nothing else: LOLO_TO_SWIFT { source, path } answers SWIFT_RENDERED { text, warnings }, or SWIFT_RENDER_FAILED { error } when the source cannot be read or the request carries no path (Swift is typed, so the types come from the kernel checker). Each trait becomes a final class holding state, entity, ports and config, with one on<Event> method per event: an if / else if branch per transition (the from-state and the guard), the effects, then the new state; an emit records (event, payload) in emitted with the payload built as the shell's generated payload struct. The entity and payload structs are the ones Entities.swift and Events.swift of the iOS shell declare in the same module, so the output imports nothing but Foundation. entityNames mirrors the iOS shell's SWIFT_RESERVED_TYPES table (orbital-shell-ios backend.rs): an entity named like a Swift, Foundation or SwiftUI type is generated with the suffix Entity (Task is TaskEntity), and the constructor uses that name. payloadFieldOrder sorted builds a payload struct with its fields by name, the order the shell declares them in, which the memberwise initializer needs; mapEmpty writes the empty map as [:]. Every number is a Double, a string is measured and sliced by Unicode scalar like the kernel, and an answer that is null in the kernel (a division by zero, nth past the end, a missing key) is an Optional that default reads with ??. Kernel-semantics helpers are fileprivate functions written once, and only the ones the output uses. An operator with no Swift template is a named warning and a generic stub that stops when run. persist, fetch, notify, navigate and call-service are called on the ports dictionary of closures and each is listed in warnings; render-ui is a comment. See std-lolo-source for the config knobs and the type placeholders.

```clojure
uses LoloSwift from "std/behaviors/std-lolo-swift"
```

Entity: `LoloSwiftRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoloSwift` | `LOLO_TO_SWIFT`, `SRC_TABLE_FAILED`, `SRC_STD`, `SRC_OPERATORS`, `LOLO_READ_FAILED`, `LOLO_READ`, `LOLO_RESOLVED`, `LOLO_INSPECTED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` | `SWIFT_RENDERED`, `SWIFT_RENDER_FAILED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoloSwift` | `attrAccess` | `string` | Attribute access |
| `LoloSwift` | `attributeRoots` | `Map<string,string>` | Attribute roots |
| `LoloSwift` | `blockClose` | `string` | Block close |
| `LoloSwift` | `bodyPrefix` | `string` | Body prefix |
| `LoloSwift` | `boxForm` | `string` | Boxed field write |
| `LoloSwift` | `branchClose` | `string` | Branch close |
| `LoloSwift` | `branchFirst` | `string` | First branch |
| `LoloSwift` | `branchNext` | `string` | Next branch |
| `LoloSwift` | `branchTest` | `string` | Branch test |
| `LoloSwift` | `branchTestPlain` | `string` | Branch test (no guard) |
| `LoloSwift` | `calleeForm` | `string` | Callee form |
| `LoloSwift` | `callees` | `Map<string,string>` | Callees |
| `LoloSwift` | `classCase` | `string` | Class case |
| `LoloSwift` | `classClose` | `string` | Class close |
| `LoloSwift` | `classEmpty` | `string` | Class empty |
| `LoloSwift` | `classOpen` | `string` | Class open |
| `LoloSwift` | `commentForm` | `string` | Comment |
| `LoloSwift` | `completeMethod` | `[string]` | Complete method |
| `LoloSwift` | `condExpr` | `string` | Conditional expression |
| `LoloSwift` | `configType` | `string` | Config type name |
| `LoloSwift` | `constructor` | `[string]` | Constructor |
| `LoloSwift` | `deliverCase` | `string` | Deliver case |
| `LoloSwift` | `deliverCasePlain` | `string` | Deliver case (no payload) |
| `LoloSwift` | `deliverClose` | `[string]` | Deliver close |
| `LoloSwift` | `deliverOpen` | `[string]` | Deliver open |
| `LoloSwift` | `elseOpen` | `string` | Else open |
| `LoloSwift` | `emitForm` | `string` | Emit |
| `LoloSwift` | `emitMethod` | `[string]` | Emit method |
| `LoloSwift` | `emptyBody` | `string` | Empty body |
| `LoloSwift` | `entityNames` | `Map<string,string>` | Entity names |
| `LoloSwift` | `entityReadDefault` | `string` | Entity read default |
| `LoloSwift` | `enumForm` | `string` | Enum member |
| `LoloSwift` | `enumMemberCase` | `string` | Enum member case |
| `LoloSwift` | `falseLit` | `string` | false |
| `LoloSwift` | `fetchAll` | `string` | Fetch all |
| `LoloSwift` | `fieldCase` | `string` | Field case |
| `LoloSwift` | `fieldNames` | `Map<string,string>` | Field names |
| `LoloSwift` | `fileHeader` | `string` | File header |
| `LoloSwift` | `filterForm` | `string` | Filter form |
| `LoloSwift` | `guardForm` | `[string]` | Listen guard |
| `LoloSwift` | `guardName` | `string` | Guard name |
| `LoloSwift` | `guardRef` | `string` | Guard reference |
| `LoloSwift` | `helperGap` | `string` | Helper gap |
| `LoloSwift` | `helpers` | `Map<string,[string]>` | Helpers |
| `LoloSwift` | `ifOpen` | `string` | If open |
| `LoloSwift` | `imports` | `Map<string,string>` | Imports |
| `LoloSwift` | `indent` | `string` | Indent |
| `LoloSwift` | `indexAccess` | `string` | Index access |
| `LoloSwift` | `indexedSource` | `string` | Indexed source |
| `LoloSwift` | `indexedVars` | `string` | Indexed loop target |
| `LoloSwift` | `infix` | `Map<string,string>` | Infix operators |
| `LoloSwift` | `infixForm` | `string` | Infix form |
| `LoloSwift` | `itemAccess` | `string` | Item access |
| `LoloSwift` | `itemRoots` | `Map<string,string>` | Item roots |
| `LoloSwift` | `lambdaForm` | `string` | Lambda form |
| `LoloSwift` | `lambdaOperators` | `Map<string,string>` | Lambda operators |
| `LoloSwift` | `language` | `string` | Language name |
| `LoloSwift` | `letExpr` | `string` | Let expression |
| `LoloSwift` | `letStmt` | `string` | Let statement |
| `LoloSwift` | `listForm` | `string` | List literal |
| `LoloSwift` | `localAccess` | `string` | Local access |
| `LoloSwift` | `localCase` | `string` | Local case |
| `LoloSwift` | `mapClose` | `string` | Map close |
| `LoloSwift` | `mapEmpty` | `string` | Empty map |
| `LoloSwift` | `mapForm` | `[string]` | Listen mapping |
| `LoloSwift` | `mapName` | `string` | Mapping name |
| `LoloSwift` | `mapOpen` | `string` | Map open |
| `LoloSwift` | `mapPair` | `string` | Map pair |
| `LoloSwift` | `mapRef` | `string` | Mapping reference |
| `LoloSwift` | `mapSep` | `string` | Map separator |
| `LoloSwift` | `methodCase` | `string` | Method case |
| `LoloSwift` | `methodClose` | `string` | Method close |
| `LoloSwift` | `methodName` | `string` | Method name |
| `LoloSwift` | `methodOpen` | `string` | Method open |
| `LoloSwift` | `methodOpenPlain` | `string` | Method open (no payload) |
| `LoloSwift` | `modelAlias` | `string` | Model alias |
| `LoloSwift` | `modelAnnotation` | `string` | Model annotation |
| `LoloSwift` | `modelClassClose` | `string` | Model close |
| `LoloSwift` | `modelClassOpen` | `string` | Model open |
| `LoloSwift` | `modelDefault` | `string` | Model default |
| `LoloSwift` | `modelEmpty` | `string` | Model empty |
| `LoloSwift` | `modelFactory` | `string` | Model collection default |
| `LoloSwift` | `modelField` | `string` | Model field |
| `LoloSwift` | `modelImportEach` | `boolean` | One import per name |
| `LoloSwift` | `modelImportSep` | `string` | Model import separator |
| `LoloSwift` | `modelImports` | `Map<string,string>` | Model imports |
| `LoloSwift` | `narrowUnwrap` | `string` | Narrowed read unwrap |
| `LoloSwift` | `nullEqForm` | `string` | Null equality form |
| `LoloSwift` | `nullLit` | `string` | null |
| `LoloSwift` | `nullNeForm` | `string` | Null inequality form |
| `LoloSwift` | `nullTyped` | `string` | Typed null |
| `LoloSwift` | `nullUnknown` | `string` | Untyped null |
| `LoloSwift` | `numberForm` | `string` | Number form |
| `LoloSwift` | `numberIntForm` | `string` | Integer form |
| `LoloSwift` | `operators` | `Map<string,string>` | Operator templates |
| `LoloSwift` | `pageArgForm` | `string` | Page argument form |
| `LoloSwift` | `payloadCtor` | `string` | Payload constructor |
| `LoloSwift` | `payloadDecode` | `string` | Payload decode |
| `LoloSwift` | `payloadField` | `string` | Payload field |
| `LoloSwift` | `payloadFieldOrder` | `string` | Payload field order |
| `LoloSwift` | `payloadSep` | `string` | Payload separator |
| `LoloSwift` | `payloadType` | `string` | Payload type name |
| `LoloSwift` | `portCall` | `string` | Port call |
| `LoloSwift` | `portCase` | `string` | Port name case |
| `LoloSwift` | `portEffects` | `[string]` | Port effects |
| `LoloSwift` | `portWarn` | `string` | Port warning |
| `LoloSwift` | `programBinds` | `Map<string,string>` | Program binds |
| `LoloSwift` | `programClose` | `[string]` | Program close |
| `LoloSwift` | `programEntity` | `string` | Program entity |
| `LoloSwift` | `programEntitySep` | `string` | Program entity separator |
| `LoloSwift` | `programHandles` | `string` | Program handles |
| `LoloSwift` | `programOpen` | `[string]` | Program open |
| `LoloSwift` | `programRow` | `string` | Program row |
| `LoloSwift` | `programStoreParam` | `string` | Program store parameter |
| `LoloSwift` | `programTrait` | `string` | Program trait |
| `LoloSwift` | `programTraitStore` | `string` | Program store trait |
| `LoloSwift` | `programViewerParam` | `string` | Program viewer parameter |
| `LoloSwift` | `recordField` | `string` | Record field |
| `LoloSwift` | `recordForm` | `string` | Record form |
| `LoloSwift` | `recordSep` | `string` | Record separator |
| `LoloSwift` | `renderModels` | `boolean` | Render models |
| `LoloSwift` | `requiresTypes` | `boolean` | Needs checker types |
| `LoloSwift` | `routeForm` | `string` | Route form |
| `LoloSwift` | `routedEffects` | `Map<string,string>` | Routed effects |
| `LoloSwift` | `rowLocal` | `string` | Fetch row local |
| `LoloSwift` | `sectionGap` | `string` | Section gap |
| `LoloSwift` | `setAssign` | `string` | Set assign |
| `LoloSwift` | `setCopy` | `string` | Set copy |
| `LoloSwift` | `setStyle` | `string` | Set style |
| `LoloSwift` | `stateAssign` | `string` | State assignment |
| `LoloSwift` | `stateTest` | `string` | State test |
| `LoloSwift` | `stringEscapes` | `Map<string,string>` | String escapes |
| `LoloSwift` | `stringForm` | `string` | String form |
| `LoloSwift` | `terminator` | `string` | Terminator |
| `LoloSwift` | `trueLit` | `string` | true |
| `LoloSwift` | `typeAny` | `string` | Any type |
| `LoloSwift` | `typeDict` | `string` | Map type |
| `LoloSwift` | `typeDictBare` | `string` | Bare map type |
| `LoloSwift` | `typeList` | `string` | List type |
| `LoloSwift` | `typeListBare` | `string` | Bare list type |
| `LoloSwift` | `typeLiteral` | `string` | Literal type |
| `LoloSwift` | `typeMap` | `Map<string,string>` | Type map |
| `LoloSwift` | `typeNames` | `Map<string,string>` | Type names |
| `LoloSwift` | `typeNullable` | `string` | Nullable type |
| `LoloSwift` | `typeUnknown` | `string` | Unknown type |
| `LoloSwift` | `unary` | `Map<string,string>` | Unary templates |
| `LoloSwift` | `unionArmCase` | `string` | Union arm case |
| `LoloSwift` | `unionArmForm` | `string` | Union arm |
| `LoloSwift` | `unsupportedForm` | `string` | Unsupported form |
| `LoloSwift` | `unsupportedWarn` | `string` | Unsupported warning |
| `LoloSwift` | `voidPayload` | `string` | Void payload |

### `std-lolo-typescript`

renders .lolo source as TypeScript text, so a learner who reads an exercise written in .lolo can see the same program as strict TypeScript that type-checks and gives the kernel's answers. It is std-lolo-source with the TypeScript vocabulary in config and nothing else: LOLO_TO_TYPESCRIPT { source, path } answers TYPESCRIPT_RENDERED { text, warnings }, or TYPESCRIPT_RENDER_FAILED { error } when the source cannot be read or the request carries no absolute path (the types come from the kernel checker). Each trait becomes an exported class holding state, entity, ports and config, with one on<Event> method per event: an if / else if branch per transition (the from-state and the guard), the effects, then the new state; an emit records { event, payload } in emitted with the payload checked against the shell's generated payload type. The entity and payload types are imported from ../types/entities and ../types/events, the modules of the TypeScript shell's generated @app/shared package, so the file belongs in packages/shared/src/traits/. Kernel answers that are null (a division by zero, nth past the end, a missing key) come from small helper functions written once, and only the ones the output uses. Strings are measured and sliced by Unicode code points. object/get and json/parse are cast to the checker's type of the call (typeNames). An operator with no TypeScript template is a named warning and a stub that throws when run. persist, fetch, notify, navigate and call-service go through callPort on the injected ports object and each is listed in warnings; render-ui is a comment. See std-lolo-source for the config knobs and the type placeholders.

```clojure
uses LoloTypescript from "std/behaviors/std-lolo-typescript"
```

Entity: `LoloTypescriptRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoloTypescript` | `LOLO_TO_TYPESCRIPT`, `SRC_TABLE_FAILED`, `SRC_STD`, `SRC_OPERATORS`, `LOLO_READ_FAILED`, `LOLO_READ`, `LOLO_RESOLVED`, `LOLO_INSPECTED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` | `TYPESCRIPT_RENDERED`, `TYPESCRIPT_RENDER_FAILED`, `SRC_PREPARE`, `SRC_RENDER`, `SRC_ASSEMBLE`, `SRC_FINISH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoloTypescript` | `attrAccess` | `string` | Attribute access |
| `LoloTypescript` | `attributeRoots` | `Map<string,string>` | Attribute roots |
| `LoloTypescript` | `blockClose` | `string` | Block close |
| `LoloTypescript` | `bodyPrefix` | `string` | Body prefix |
| `LoloTypescript` | `boxForm` | `string` | Boxed field write |
| `LoloTypescript` | `branchClose` | `string` | Branch close |
| `LoloTypescript` | `branchFirst` | `string` | First branch |
| `LoloTypescript` | `branchNext` | `string` | Next branch |
| `LoloTypescript` | `branchTest` | `string` | Branch test |
| `LoloTypescript` | `branchTestPlain` | `string` | Branch test (no guard) |
| `LoloTypescript` | `calleeForm` | `string` | Callee form |
| `LoloTypescript` | `callees` | `Map<string,string>` | Callees |
| `LoloTypescript` | `classCase` | `string` | Class case |
| `LoloTypescript` | `classClose` | `string` | Class close |
| `LoloTypescript` | `classEmpty` | `string` | Class empty |
| `LoloTypescript` | `classOpen` | `string` | Class open |
| `LoloTypescript` | `commentForm` | `string` | Comment |
| `LoloTypescript` | `completeMethod` | `[string]` | Complete method |
| `LoloTypescript` | `condExpr` | `string` | Conditional expression |
| `LoloTypescript` | `configType` | `string` | Config type name |
| `LoloTypescript` | `constructor` | `[string]` | Constructor |
| `LoloTypescript` | `deliverCase` | `string` | Deliver case |
| `LoloTypescript` | `deliverCasePlain` | `string` | Deliver case (no payload) |
| `LoloTypescript` | `deliverClose` | `[string]` | Deliver close |
| `LoloTypescript` | `deliverOpen` | `[string]` | Deliver open |
| `LoloTypescript` | `elseOpen` | `string` | Else open |
| `LoloTypescript` | `emitForm` | `string` | Emit |
| `LoloTypescript` | `emitMethod` | `[string]` | Emit method |
| `LoloTypescript` | `emptyBody` | `string` | Empty body |
| `LoloTypescript` | `entityNames` | `Map<string,string>` | Entity names |
| `LoloTypescript` | `entityReadDefault` | `string` | Entity read default |
| `LoloTypescript` | `enumForm` | `string` | Enum member |
| `LoloTypescript` | `enumMemberCase` | `string` | Enum member case |
| `LoloTypescript` | `falseLit` | `string` | false |
| `LoloTypescript` | `fetchAll` | `string` | Fetch all |
| `LoloTypescript` | `fieldCase` | `string` | Field case |
| `LoloTypescript` | `fieldNames` | `Map<string,string>` | Field names |
| `LoloTypescript` | `fileHeader` | `string` | File header |
| `LoloTypescript` | `filterForm` | `string` | Filter form |
| `LoloTypescript` | `guardForm` | `[string]` | Listen guard |
| `LoloTypescript` | `guardName` | `string` | Guard name |
| `LoloTypescript` | `guardRef` | `string` | Guard reference |
| `LoloTypescript` | `helperGap` | `string` | Helper gap |
| `LoloTypescript` | `helpers` | `Map<string,[string]>` | Helpers |
| `LoloTypescript` | `ifOpen` | `string` | If open |
| `LoloTypescript` | `imports` | `Map<string,string>` | Imports |
| `LoloTypescript` | `indent` | `string` | Indent |
| `LoloTypescript` | `indexAccess` | `string` | Index access |
| `LoloTypescript` | `indexedSource` | `string` | Indexed source |
| `LoloTypescript` | `indexedVars` | `string` | Indexed loop target |
| `LoloTypescript` | `infix` | `Map<string,string>` | Infix operators |
| `LoloTypescript` | `infixForm` | `string` | Infix form |
| `LoloTypescript` | `itemAccess` | `string` | Item access |
| `LoloTypescript` | `itemRoots` | `Map<string,string>` | Item roots |
| `LoloTypescript` | `lambdaForm` | `string` | Lambda form |
| `LoloTypescript` | `lambdaOperators` | `Map<string,string>` | Lambda operators |
| `LoloTypescript` | `language` | `string` | Language name |
| `LoloTypescript` | `letExpr` | `string` | Let expression |
| `LoloTypescript` | `letStmt` | `string` | Let statement |
| `LoloTypescript` | `listForm` | `string` | List literal |
| `LoloTypescript` | `localAccess` | `string` | Local access |
| `LoloTypescript` | `localCase` | `string` | Local case |
| `LoloTypescript` | `mapClose` | `string` | Map close |
| `LoloTypescript` | `mapEmpty` | `string` | Empty map |
| `LoloTypescript` | `mapForm` | `[string]` | Listen mapping |
| `LoloTypescript` | `mapName` | `string` | Mapping name |
| `LoloTypescript` | `mapOpen` | `string` | Map open |
| `LoloTypescript` | `mapPair` | `string` | Map pair |
| `LoloTypescript` | `mapRef` | `string` | Mapping reference |
| `LoloTypescript` | `mapSep` | `string` | Map separator |
| `LoloTypescript` | `methodCase` | `string` | Method case |
| `LoloTypescript` | `methodClose` | `string` | Method close |
| `LoloTypescript` | `methodName` | `string` | Method name |
| `LoloTypescript` | `methodOpen` | `string` | Method open |
| `LoloTypescript` | `methodOpenPlain` | `string` | Method open (no payload) |
| `LoloTypescript` | `modelAlias` | `string` | Model alias |
| `LoloTypescript` | `modelAnnotation` | `string` | Model annotation |
| `LoloTypescript` | `modelClassClose` | `string` | Model close |
| `LoloTypescript` | `modelClassOpen` | `string` | Model open |
| `LoloTypescript` | `modelDefault` | `string` | Model default |
| `LoloTypescript` | `modelEmpty` | `string` | Model empty |
| `LoloTypescript` | `modelFactory` | `string` | Model collection default |
| `LoloTypescript` | `modelField` | `string` | Model field |
| `LoloTypescript` | `modelImportEach` | `boolean` | One import per name |
| `LoloTypescript` | `modelImportSep` | `string` | Model import separator |
| `LoloTypescript` | `modelImports` | `Map<string,string>` | Model imports |
| `LoloTypescript` | `narrowUnwrap` | `string` | Narrowed read unwrap |
| `LoloTypescript` | `nullEqForm` | `string` | Null equality form |
| `LoloTypescript` | `nullLit` | `string` | null |
| `LoloTypescript` | `nullNeForm` | `string` | Null inequality form |
| `LoloTypescript` | `nullTyped` | `string` | Typed null |
| `LoloTypescript` | `nullUnknown` | `string` | Untyped null |
| `LoloTypescript` | `numberForm` | `string` | Number form |
| `LoloTypescript` | `numberIntForm` | `string` | Integer form |
| `LoloTypescript` | `operators` | `Map<string,string>` | Operator templates |
| `LoloTypescript` | `pageArgForm` | `string` | Page argument form |
| `LoloTypescript` | `payloadCtor` | `string` | Payload constructor |
| `LoloTypescript` | `payloadDecode` | `string` | Payload decode |
| `LoloTypescript` | `payloadField` | `string` | Payload field |
| `LoloTypescript` | `payloadFieldOrder` | `string` | Payload field order |
| `LoloTypescript` | `payloadSep` | `string` | Payload separator |
| `LoloTypescript` | `payloadType` | `string` | Payload type name |
| `LoloTypescript` | `portCall` | `string` | Port call |
| `LoloTypescript` | `portCase` | `string` | Port name case |
| `LoloTypescript` | `portEffects` | `[string]` | Port effects |
| `LoloTypescript` | `portWarn` | `string` | Port warning |
| `LoloTypescript` | `programBinds` | `Map<string,string>` | Program binds |
| `LoloTypescript` | `programClose` | `[string]` | Program close |
| `LoloTypescript` | `programEntity` | `string` | Program entity |
| `LoloTypescript` | `programEntitySep` | `string` | Program entity separator |
| `LoloTypescript` | `programHandles` | `string` | Program handles |
| `LoloTypescript` | `programOpen` | `[string]` | Program open |
| `LoloTypescript` | `programRow` | `string` | Program row |
| `LoloTypescript` | `programStoreParam` | `string` | Program store parameter |
| `LoloTypescript` | `programTrait` | `string` | Program trait |
| `LoloTypescript` | `programTraitStore` | `string` | Program store trait |
| `LoloTypescript` | `programViewerParam` | `string` | Program viewer parameter |
| `LoloTypescript` | `recordField` | `string` | Record field |
| `LoloTypescript` | `recordForm` | `string` | Record form |
| `LoloTypescript` | `recordSep` | `string` | Record separator |
| `LoloTypescript` | `renderModels` | `boolean` | Render models |
| `LoloTypescript` | `requiresTypes` | `boolean` | Needs checker types |
| `LoloTypescript` | `routeForm` | `string` | Route form |
| `LoloTypescript` | `routedEffects` | `Map<string,string>` | Routed effects |
| `LoloTypescript` | `rowLocal` | `string` | Fetch row local |
| `LoloTypescript` | `sectionGap` | `string` | Section gap |
| `LoloTypescript` | `setAssign` | `string` | Set assign |
| `LoloTypescript` | `setCopy` | `string` | Set copy |
| `LoloTypescript` | `setStyle` | `string` | Set style |
| `LoloTypescript` | `stateAssign` | `string` | State assignment |
| `LoloTypescript` | `stateTest` | `string` | State test |
| `LoloTypescript` | `stringEscapes` | `Map<string,string>` | String escapes |
| `LoloTypescript` | `stringForm` | `string` | String form |
| `LoloTypescript` | `terminator` | `string` | Terminator |
| `LoloTypescript` | `trueLit` | `string` | true |
| `LoloTypescript` | `typeAny` | `string` | Any type |
| `LoloTypescript` | `typeDict` | `string` | Map type |
| `LoloTypescript` | `typeDictBare` | `string` | Bare map type |
| `LoloTypescript` | `typeList` | `string` | List type |
| `LoloTypescript` | `typeListBare` | `string` | Bare list type |
| `LoloTypescript` | `typeLiteral` | `string` | Literal type |
| `LoloTypescript` | `typeMap` | `Map<string,string>` | Type map |
| `LoloTypescript` | `typeNames` | `Map<string,string>` | Type names |
| `LoloTypescript` | `typeNullable` | `string` | Nullable type |
| `LoloTypescript` | `typeUnknown` | `string` | Unknown type |
| `LoloTypescript` | `unary` | `Map<string,string>` | Unary templates |
| `LoloTypescript` | `unionArmCase` | `string` | Union arm case |
| `LoloTypescript` | `unionArmForm` | `string` | Union arm |
| `LoloTypescript` | `unsupportedForm` | `string` | Unsupported form |
| `LoloTypescript` | `unsupportedWarn` | `string` | Unsupported warning |
| `LoloTypescript` | `voidPayload` | `string` | Void payload |

### `std-mermaid`

reads a Mermaid diagram written as text into boxes and labelled arrows. MERMAID_PARSE { key, text } answers MERMAID_GRAPH { key, kind, nodes, edges }: every box once ({ id, name }, the id made of letters, digits and underscores, the name as the diagram writes it or the id when it gives none) and every arrow in text order ({ id, source, target, name }, name being the arrow's label, empty when it has none). The first line names the kind: graph or flowchart (flow: A --> B, A -->|label| B, A -- label --> B, chains, and boxes written A[Name], A(Name), A{Name} and their variants), stateDiagram (state: A --> B : label, [*] for the start and end, state "Name" as A), sequenceDiagram (sequence: A->>B: message and the other message arrows, each label numbered in order, participant A as Name) and classDiagram (class: A <|-- B drawn from B to A, and the other relations with their : label). Lines that draw nothing (subgraph, end, direction, style, classDef, notes, comments, class members) are skipped. A kind it does not read, or a text with no box, answers MERMAID_REFUSED { key, error }, never an empty graph. The direction a diagram asks for is not carried: the drawing side lays the graph out.

```clojure
uses Mermaid from "std/behaviors/std-mermaid"
```

Entity: `MermaidRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Mermaid` | `MERMAID_PARSE` | `MERMAID_GRAPH`, `MERMAID_REFUSED` |

### `std-mp4`

reads the video track of an MP4 (ISO base media) file, in .lolo, so a program can hand its samples to a video decoder (os/video-decode, os/video-feed). MP4_DEMUX { data } walks the boxes to moov, takes the first track whose handler is vide, and answers MP4_TRACK { codec, description, width, height, timescale, samples }: codec is the WebCodecs string (avc1.PPCCLL from the avcC record), description is the avcC record itself, width and height come from the avc1 sample entry, and each sample is { offset, size, timestamp, key } with its absolute byte offset in the file (stsc, stco or co64, stsz), its presentation time in microseconds (stts plus ctts) and whether it is a sync sample (stss; every sample when there is none). A file with no moov, no video track or a video track that is not H.264 (avc1) answers MP4_FAILED { message }. Box sizes of 1 (64-bit) and 0 (to the end) are read; at most 64 boxes are read at each level. Mp4JpegWriter writes a QuickTime movie (ftyp qt, one jpeg Photo-JPEG video track, millisecond timescale) one frame at a time without holding the frames: MP4_WRITE_OPEN { name, width, height } writes ftyp and a 64-bit mdat header into the dir knob folder, each MP4_WRITE_FRAME { jpeg, atMs } appends the JPEG as one sample (answers MP4_FRAME_WRITTEN; one frame at a time, so the sender waits for it), and MP4_WRITE_CLOSE { lastMs } appends moov (each frame lasts until the next frame's stamp, both rounded to the millisecond, at least 1 ms; the last lasts lastMs; all samples in one chunk) and patches the mdat size, answering MP4_WRITTEN { name, frames, durationMs }; refusals answer MP4_WRITE_FAILED { code }. The composer grants the dir folder read, write and create.

```clojure
uses Mp4 from "std/behaviors/std-mp4"
```

Entity: `Mp4Run` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Mp4Demuxer` | `MP4_DEMUX` | `MP4_TRACK`, `MP4_FAILED` |
| `Mp4JpegWriter` | `MP4_WRITE_OPEN`, `MP4_WRITE_FRAME`, `MP4_WRITE_CLOSE`, `MP4_DIR_MADE`, `MP4_IO_FAILED`, `MP4_HEAD_WRITTEN`, `MP4_FRAME_APPENDED`, `MP4_MOOV_BUILT`, `MP4_MOOV_APPENDED`, `MP4_PATCH_OPENED`, `MP4_PATCH_SOUGHT`, `MP4_PATCH_WRITTEN`, `MP4_PATCH_CLOSED` | `MP4_WRITE_OPENED`, `MP4_FRAME_WRITTEN`, `MP4_WRITTEN`, `MP4_WRITE_FAILED`, `MP4_MOOV_BUILT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Mp4JpegWriter` | `dir` | `string` | Output folder |

### `std-ocr`

reads the text of a scanned document or an image by optical character recognition, page by page, through the poppler pdftoppm and the tesseract commands, each run by its own std-cli runner, since a runner's commands are fallbacks for one program. OCR_READ { key, path } answers OCR_TEXT { key, pages } with one { page, text } per page, numbered from 1 in document order and split at the form feed tesseract writes between pages, nothing truncated. A path whose extension (compared case-insensitively) is in the pdfExtensions knob is rendered by `pdftoppm -r <dpi> -png <path> <workDir>/<key>`; the produced <key>-<n>.png files are ordered by the page number n parsed from their names, written one per line to <workDir>/<key>.list and read by `tesseract <list> - -l <languages>`; a path whose extension is in imageExtensions is read directly by `tesseract <path> - -l <languages>` as one page. The page images and the list file are removed afterwards, on failure too. With the mode knob set to render, a PDF is only rendered: the ordered page image paths are answered as OCR_PAGES { key, pages : [{ page, name, path }] } with the files kept on disk, and OCR_RELEASE { key } removes them and answers OCR_RELEASED { key }; render failures still answer OCR_FAILED after the cleanup, and an image path is ocr_unsupported in that mode. Pages that carry no text at all answer OCR_NO_TEXT { key, pageCount }. A path that starts with a dash, a missing file or a document the commands refuse answers OCR_FAILED { key, error, code } with code ocr_unreadable; a command that could not be run or a work directory that could not be prepared answers ocr_command_failed; an extension in neither list answers ocr_unsupported; a read while another is in flight answers ocr_busy. The key must be a name the caller makes unique per document: every character outside letters, digits, underscore and dash becomes an underscore in the file names. The work directory and the pdftoppm and tesseract exec grants are this atom's own; the path is opened by the child, so the composer decides which files it can name.

```clojure
uses Ocr from "std/behaviors/std-ocr"
```

Entity: `OcrRead` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `OcrRenderCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `OcrCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `OcrReader` | `OCR_RELEASE`, `OCR_READ`, `OCR_DIR_MADE`, `OCR_DIR_REAL`, `OCR_HOST_FAILED`, `OCR_RENDER_RAN`, `OCR_RENDER_CLI_FAILED`, `OCR_LISTED`, `OCR_LISTED_NEXT`, `OCR_LIST_WRITTEN`, `OCR_RAN`, `OCR_CLI_FAILED`, `OCR_CLEAN_NEXT`, `OCR_REMOVED` | `OCR_TEXT`, `OCR_NO_TEXT`, `OCR_PAGES`, `OCR_RELEASED`, `OCR_FAILED`, `OCR_RENDER_EXEC`, `OCR_EXEC`, `OCR_LISTED_NEXT`, `OCR_CLEAN_NEXT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `OcrRenderCli` | `binaryOutput` | `boolean` | Binary output |
| `OcrRenderCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `OcrRenderCli` | `cwd` | `string` | Working directory |
| `OcrRenderCli` | `env` | `Map<string,string>` | Environment |
| `OcrRenderCli` | `lines` | `boolean` | Line events |
| `OcrRenderCli` | `passEnv` | `[string]` | Host variables passed through |
| `OcrRenderCli` | `priority` | `string` | Scheduling priority |
| `OcrRenderCli` | `stdio` | `string` | Standard streams |
| `OcrRenderCli` | `stepOwner` | `string` |  |
| `OcrCli` | `binaryOutput` | `boolean` | Binary output |
| `OcrCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `OcrCli` | `cwd` | `string` | Working directory |
| `OcrCli` | `env` | `Map<string,string>` | Environment |
| `OcrCli` | `lines` | `boolean` | Line events |
| `OcrCli` | `passEnv` | `[string]` | Host variables passed through |
| `OcrCli` | `priority` | `string` | Scheduling priority |
| `OcrCli` | `stdio` | `string` | Standard streams |
| `OcrCli` | `stepOwner` | `string` |  |
| `OcrReader` | `dpi` | `number` | Render resolution |
| `OcrReader` | `imageExtensions` | `[string]` | Image extensions |
| `OcrReader` | `languages` | `string` | Recognition languages |
| `OcrReader` | `mode` | `string` | Mode |
| `OcrReader` | `pdfExtensions` | `[string]` | PDF extensions |
| `OcrReader` | `workDir` | `string` | Work directory |

### `std-pdf-text`

reads the text of a PDF file page by page through the poppler pdftotext command, run by std-cli as `pdftotext -layout <path> -`. PDF_READ { key, path } answers PDF_TEXT { key, pages } with one { page, text } per page, numbered from 1 in document order and split at the form feed pdftotext writes after each page, layout preserved and nothing truncated. A PDF whose pages carry no text at all answers PDF_NO_TEXT { key, pageCount } (a scanned document). A missing file, an unreadable PDF or a path that starts with a dash answers PDF_FAILED { key, error, code } with code pdf_unreadable; a command that could not be run answers pdf_command_failed; a read while another is in flight answers pdf_busy. The path is opened by the pdftotext child, so the composer decides which files it can name; the pdftotext exec grant is this atom's own.

```clojure
uses PdfText from "std/behaviors/std-pdf-text"
```

Entity: `PdfRead` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PdfCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `PdfText` | `PDF_READ`, `PDF_RAN`, `PDF_CLI_FAILED` | `PDF_TEXT`, `PDF_NO_TEXT`, `PDF_FAILED`, `PDF_EXEC` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PdfCli` | `binaryOutput` | `boolean` | Binary output |
| `PdfCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `PdfCli` | `cwd` | `string` | Working directory |
| `PdfCli` | `env` | `Map<string,string>` | Environment |
| `PdfCli` | `lines` | `boolean` | Line events |
| `PdfCli` | `passEnv` | `[string]` | Host variables passed through |
| `PdfCli` | `priority` | `string` | Scheduling priority |
| `PdfCli` | `stdio` | `string` | Standard streams |
| `PdfCli` | `stepOwner` | `string` |  |

### `std-pptx`

writes a PowerPoint presentation (.pptx, the file Google Slides, Keynote and PowerPoint all open) from pictures. PPTX { key, slides: [{ image, notes }] } answers PPTX_ANSWERED { key, data, slides } with the file as bytes, or PPTX_REFUSED { key, reason }. Each slide is one PNG stretched over the whole slide, in the order given, with its notes as the slide's speaker notes (one paragraph per line; the characters &, < and > are escaped), and its `links` ({ url, x, y, w, h }, the rect in fractions of the slide) as clickable areas over the picture: each is an invisible rectangle carrying a hyperlink to its URL (an external relationship, the URL escaped for XML), so a link drawn in the picture opens when it is clicked in the slideshow. The slide is `width` by `height` in EMU (914400 per inch), 16:9 by default; give pictures of that proportion. The file is the minimal Office Open XML package: one blank master and layout, a plain theme, a notes master, and per slide the slide, its picture and its notes page; the composed std-zip writes the archive, so this atom holds no archive writer of its own. Refusals: empty (no slides), and std-zip's own (busy, encoder, size, count, name).

```clojure
uses Pptx from "std/behaviors/std-pptx"
```

Entity: `PptxRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Archive` | `ZIP`, `ZIP_STEP`, `ENTRY_PACKED`, `ENTRY_REFUSED` | `ZIP_STEP`, `ZIP_ENTRY`, `ZIP_ANSWERED`, `ZIP_REFUSED` |
| `Deflate` | `GZIP`, `GZIP_CHECKED`, `GUNZIP`, `GUNZIP_CHECKED` | `GZIP_CHECKED`, `GUNZIP_CHECKED`, `GUNZIP_ANSWERED`, `GZIP_ANSWERED`, `GZIP_REFUSED` |
| `Pptx` | `PPTX`, `PACKED`, `PACK_REFUSED` | `PPTX_PACK`, `PPTX_ANSWERED`, `PPTX_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Deflate` | `level` | `number` | Compression level |
| `Deflate` | `maxBytes` | `number` | Decompression output cap |
| `Pptx` | `height` | `number` | Slide height |
| `Pptx` | `width` | `number` | Slide width |

### `std-semver`

Semantic Versioning 2.0.0 over str/*, array/* and math/*. SEMVER_PARSE { version } answers SEMVER_PARSED { valid, major, minor, patch, prerelease, build } (valid false with zeros when the text is not strict MAJOR.MINOR.PATCH[-pre][+build]: no leading v, no leading zeros). SEMVER_COMPARE { a, b } answers SEMVER_COMPARED { value } -1, 0 or 1 by semver precedence (build ignored; a prerelease sorts below its release; prerelease identifiers compare numerically when both numeric, numeric below alphanumeric, alphanumerics by byte order, a shorter list below a longer one with equal prefix). SEMVER_BUMP { version, kind, identifier? } answers SEMVER_BUMPED { version } for kind major, minor, patch or prerelease with the node-semver inc rules (a prerelease major/minor/patch graduates to its release, prerelease increments the rightmost numeric identifier or appends 0, identifier restarts the counter at identifier.0 unless the list already starts with it followed by a number); the build is dropped. SEMVER_SATISFIES { version, range } answers SEMVER_SATISFIED { value } for the single-comparator forms exact, =, ^, ~, >=, >, <=, < and *, with the node-semver rule that a prerelease satisfies only a comparator with a prerelease on the same MAJOR.MINOR.PATCH. SEMVER_MIN { range } answers SEMVER_MINIMUM { version } (the lowest version the range admits; refused for < and <=). SEMVER_REFUSED { operation, reason }; every request takes an optional requestId that every answer and internal stage event echoes, so identical requests with different ids both complete inside one cascade with reason invalid (a version that does not parse), range (an unsupported or unparseable range: partials like ^1, x-ranges, compound ranges), workspace (a workspace:, link: or file: pin, never a version range), kind or identifier.

```clojure
uses Semver from "std/behaviors/std-semver"
```

Entity: `SemverRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Semver` | `SEMVER_PARSE`, `SEMVER_COMPARE`, `SEMVER_BUMP`, `SEMVER_SATISFIES`, `SEMVER_MIN`, `SEMVER_DESUGAR`, `SEMVER_STAGE`, `SEMVER_STAGED`, `SEMVER_PICKED` | `SEMVER_DESUGAR`, `SEMVER_PICKED`, `SEMVER_STAGE`, `SEMVER_STAGED`, `SEMVER_PARSED`, `SEMVER_COMPARED`, `SEMVER_BUMPED`, `SEMVER_SATISFIED`, `SEMVER_MINIMUM`, `SEMVER_REFUSED` |

### `std-sha256`

SHA-256 as an event: a thin wrapper over the one hash/sha 256 operator. SHA256_DIGEST { data, encoding, requestId? } answers SHA256_DIGESTED { requestId, digest } (lowercase hex or standard base64) or SHA256_REFUSED { requestId, reason: encoding } for any other encoding. The input is bytes, hashed through hash/sha 256's bytes reading.

```clojure
uses Sha256 from "std/behaviors/std-sha256"
```

Entity: `Sha256Run` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Sha256` | `SHA256_DIGEST` | `SHA256_DIGESTED`, `SHA256_REFUSED` |

### `std-sig6`

round positive binary32 scales to 6 significant digits and back to binary32 exactly as Rust does it (format {:.5e}, parse as f64, cast to f32), over the whole binary32 range. SIG6 { scales } answers SIG6_DONE { bits, rounded } with, per scale, the bit pattern and value of f32(f64(round-half-even to 6 significant decimal digits of the scale)). Every decision is an exact comparison of scaled integers through std-bigcmp: the decimal exponent, the integer N nearest to scale * 10^k with ties to even, then the binary32 neighbour nearest to N * 10^-k, where the double rounding Rust's f64 step introduces is reproduced exactly (a value within half a double ulp of a binary32 midpoint takes the even neighbour). The decimal's double (nearest, ties to even) comes out too, as doubles; the last step encodes the binary32 through std-f32. SIG6_REFUSED { reason } when std-f32 refuses.

```clojure
uses Sig6 from "std/behaviors/std-sig6"
```

Entity: `Sig6Run` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Sig6BigCmp` | `BIGCMP_BATCH`, `BIGCMP_DONE` | `BIGCMP_DONE`, `BIGCMP_ANSWERED` |
| `Sig6F32` | `F32_ENCODE`, `F32_DONE` | `F32_DONE`, `F32_ENCODED`, `F32_REFUSED` |
| `Sig6` | `SIG6`, `BIGCMP_ANSWERED`, `F32_ENCODED`, `F32_REFUSED` | `BIGCMP_BATCH`, `F32_ENCODE`, `SIG6_DONE`, `SIG6_REFUSED` |

### `std-sql-select-guard`

whether a SQL text is a single read-only SELECT, the port of the kernel's assert_read_only_select (the postgres effect's guard, the twin of the TS assertReadOnlySelect). SQL_GUARD_CHECK { requestId, statements } answers SQL_GUARD_CHECKED { requestId, results }, one { ok, reason } per statement in order (reason is empty when ok). Comments (nested block comments included) are dropped and the contents of single-quoted, E-prefixed, double-quoted and dollar-quoted text are blanked before anything is read, so a denied word inside a literal never counts and a comment or quote can never hide a second statement. What remains is split on semicolons (JavaScript white space trims, the byte order mark included, U+0085 excluded): none is Empty statement, more than one is Only a single statement is allowed. The first word must be SELECT or WITH (Only SELECT statements are allowed), and no word may be INSERT, UPDATE, DELETE, MERGE, INTO or FOR (Keyword not allowed in a read-only query: <WORD>). Words are the ASCII runs of letters, digits and underscores that do not start with a digit.

```clojure
uses SqlSelectGuard from "std/behaviors/std-sql-select-guard"
```

Entity: `SqlSelectGuardRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SqlSelectGuard` | `SQL_GUARD_CHECK` | `SQL_GUARD_CHECKED` |

### `std-tar`

unpack a decompressed tar archive (ustar + PAX path records) into file rows over bytes/*, array/*, object literals, math/* and str/*. TAR_UNPACK { data } answers TAR_ANSWERED { files } with { path, kind, mode, size, data } per regular file and directory (kind file or directory), and TAR_REFUSED { reason, entry } otherwise: truncated, octal, checksum, end-marker, pax, pax-key, unsafe-path, symlink, hardlink, device, gnu-long-name, pax-global, typeflag. One array/reduce over a bounded range walks the headers (each entry consumes at least one 512-byte block); the first zero block must be followed by a second. Name + prefix are joined, a PAX path and size override the next entry only; PAX keys atime mtime ctime uid gid uname gname charset hdrcharset comment linkpath are metadata and ignored, any other key is refused as pax-key (entry = the key).

```clojure
uses Tar from "std/behaviors/std-tar"
```

Entity: `TarRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Untar` | `TAR_UNPACK`, `TAR_PARSED` | `TAR_PARSED`, `TAR_ANSWERED`, `TAR_REFUSED` |

### `std-toml`

TOML 1.0 text to a value over str/*, array/*, object/*, json/parse and math/*, no new operators. TOML_PARSE { requestId?, text } answers TOML_PARSED { requestId, value } (the document as a Map) or TOML_REFUSED { requestId, code, line, detail }, staged as lex (one array/reduce over the characters), decode (basic-string escapes through json/parse), structure (one array/reduce over the tokens into path-keyed rows that enforce duplicate-key and table-redefinition rules) and collapse (rows folded bottom-up by depth). Covers tables, dotted tables, arrays of tables, bare, quoted and dotted keys, basic, literal and multi-line strings, decimal, hex, octal and binary integers with underscores, floats, booleans, arrays and inline tables. Offset date-times, local date-times, local dates and local times are returned as the string as written, because the value type has no date and a string loses nothing; integers and floats are both numbers, so 1 and 1.0 read the same. Left out and refused by code: integers beyond 2^53-1 (integer-range), inf and nan (special-float); a date is checked for its month and for the days of that month, leap years included; a date and time separated by one space is read as one date-time. Every request takes an optional requestId that every answer and internal stage event echoes. Refusal codes are closed: unexpected-char, unterminated-string, unterminated-array, inline-newline, control-char, bad-escape, syntax, bad-value, integer-range, special-float, duplicate-key, table-conflict, reserved-key.

```clojure
uses Toml from "std/behaviors/std-toml"
```

Entity: `TomlRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Toml` | `TOML_PARSE`, `TOML_LEXED`, `TOML_DECODED`, `TOML_STRUCTURED` | `TOML_LEXED`, `TOML_DECODED`, `TOML_STRUCTURED`, `TOML_PARSED`, `TOML_REFUSED` |

### `std-wav`

packs raw PCM into a WAV file, in .lolo. WAV_START { rate, channels } begins a recording at that sample rate and channel count (16-bit samples), WAV_APPEND { data } adds the next frames of 16-bit signed little-endian PCM (what os/audio-in streams), and WAV_FINISH answers WAV_ENCODED { data, durationMs, bytes } with the 44-byte RIFF header (PCM format 1) in front of every frame appended since the start, in order. WAV_PEEK answers WAV_PEEKED with the same file for what was appended so far and keeps recording, so a take can be heard before it goes on, and WAV_CANCEL drops the recording without a file. A finish or a peek with nothing started answers WAV_FAILED { message }; frames are kept as a list and joined once, at the finish.

```clojure
uses Wav from "std/behaviors/std-wav"
```

Entity: `WavRecording` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WavEncoder` | `WAV_START`, `WAV_APPEND`, `WAV_FINISH`, `WAV_CANCEL`, `WAV_PEEK`, `WAV_PACK` | `WAV_ENCODED`, `WAV_PEEKED`, `WAV_FAILED`, `WAV_PACK` |

### `std-x509`

the RSA public key of a PEM X.509 certificate. X509_PARSE { pem } strips the armour, decodes the DER and walks it tag by tag: Certificate, tbsCertificate, optional version, five skipped fields, subjectPublicKeyInfo (algorithm must be rsaEncryption), BIT STRING, RSAPublicKey { modulus, exponent }. Answers X509_PARSED { n, e } as big-endian bytes without the sign-padding zero, or X509_REFUSED { reason: pem | invalid | der | key-type }. Lengths are short form or long form of one or two bytes.

```clojure
uses X509 from "std/behaviors/std-x509"
```

Entity: `X509Run` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `X509Parse` | `X509_PARSE`, `X509_STEP`, `X509_ACT` | `X509_PARSED`, `X509_REFUSED`, `X509_STEP`, `X509_ACT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `X509Parse` | `base64Pattern` | `string` | Canonical padded base64 |
| `X509Parse` | `rsaOid` | `bytes` | rsaEncryption OID |

### `std-zip`

writes a zip archive. ZIP { key, entries: [{ name, data }] } answers ZIP_ANSWERED { key, data, count } with the archive as bytes, the entries in the order given, or ZIP_REFUSED { key, reason } and no archive. Every entry is deflated by the composed std-gzip, one after another: an entry's bytes are the body of its gzip member (the member without its 10-byte header and its 8-byte trailer) and its CRC32 is the one std-gzip answers, so this atom holds no compressor and no checksum of its own. Names are UTF-8 (general-purpose bit 11) and stamped 1980-01-01 00:00, so the same entries always give the same archive. One archive is written at a time: a ZIP that arrives while one is being written is refused busy. Refusals: empty (no entries), name (an empty name, or one longer than 65535 bytes), count (more than 65535 entries), encoder (std-gzip refused an entry, or answered a member whose header is not the plain 10 bytes), size (the archive is past the 4 GiB a zip without the zip64 extension holds), busy. This atom writes; reading an archive is another atom's job.

```clojure
uses Zip from "std/behaviors/std-zip"
```

Entity: `ZipRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Deflate` | `GZIP`, `GZIP_CHECKED`, `GUNZIP`, `GUNZIP_CHECKED` | `GZIP_CHECKED`, `GUNZIP_CHECKED`, `GUNZIP_ANSWERED`, `GZIP_ANSWERED`, `GZIP_REFUSED` |
| `Zip` | `ZIP`, `ZIP_STEP`, `ENTRY_PACKED`, `ENTRY_REFUSED` | `ZIP_STEP`, `ZIP_ENTRY`, `ZIP_ANSWERED`, `ZIP_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Deflate` | `level` | `number` | Compression level |
| `Deflate` | `maxBytes` | `number` | Decompression output cap |

---

← [Authentication](../../reference/behaviors/auth.md) · [Storage](../../reference/behaviors/store.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/codec)
