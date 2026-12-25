<!-- Generated from the Orb site docs (/docs/reference/behaviors/agent) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Agents

28 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-agent-abilities`

what one assistant may do, as a list read from its own tool loop and never written by hand. The trait emits ABILITIES_ASKED when it starts and whenever it hears ASK_AGAIN; the composer binds that to a std-agent-tool-loop's LIST_TOOLS and binds the loop's TOOLS_LISTED and TOOLS_LIST_FAILED back here. The loop answers with the tools a request made now by this viewer would be offered (its configured tools under a turn's role filter and scope narrowing), so the list is the assistant's real tools for the person reading it. Each line is `title · label: description` for a tool `labels` names by its address, and `title · description` for one it does not; the description is the one the program declares on the input. An empty answer shows `empty`; a failed listing shows the error.

```clojure
uses AgentAbilities from "std/behaviors/std-agent-abilities"
```

Entity: `AgentAbilityList` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentAbilities` | `ASK_AGAIN`, `TOOLS_LISTED`, `TOOLS_LIST_FAILED` | `ABILITIES_ASKED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentAbilities` | `empty` | `string` | Shown when the list is empty |
| `AgentAbilities` | `labels` | `[AgentToolLabel]` | Short names for its tools |
| `AgentAbilities` | `title` | `string` | Whose abilities are these? |
| `AgentAbilities` | `waiting` | `string` | Shown until the list arrives |

### `std-agent-completion`

Takes a prompt, returns generated text through std-llm (LLM_GENERATE).

```clojure
uses AgentCompletion from "std/behaviors/std-agent-completion"
```

Entity: `Completion` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CompletionLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `CompletionChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `CompletionChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CompletionChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CompletionChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `CompletionChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CompletionGeneration` | `GENERATE`, `GENERATED`, `GENERATION_FAILED`, `RESET` | `COMPLETED`, `LLM_GENERATE` |
| `CompletionReady` | `COMPLETED`, `RESET` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CompletionLlm` | `basePath` | `string` | Chat base path |
| `CompletionLlm` | `cache` | `boolean` | Response cache |
| `CompletionLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `CompletionLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `CompletionLlm` | `contextReserve` | `number` | Room for the next call |
| `CompletionLlm` | `contextTokens` | `number` | Context size |
| `CompletionLlm` | `embedBasePath` | `string` | Embeddings base path |
| `CompletionLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `CompletionLlm` | `embedModel` | `string` | Embedding model |
| `CompletionLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `CompletionLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `CompletionLlm` | `firstToolChoice` | `string` | First tool call |
| `CompletionLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `CompletionLlm` | `model` | `string` | Default chat model |
| `CompletionLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `CompletionLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `CompletionLlm` | `providerOrder` | `[string]` | Provider order |
| `CompletionLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `CompletionLlm` | `providerSort` | `string` | Provider sort |
| `CompletionLlm` | `reasoning` | `string` | Reasoning switch |
| `CompletionLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `CompletionLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `CompletionLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `CompletionLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `CompletionChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `CompletionChatRequest` | `bytesType` | `string` | Bytes content type |
| `CompletionChatRequest` | `formEncoding` | `string` | Form encoding |
| `CompletionChatRequest` | `formType` | `string` | Form content type |
| `CompletionChatRequest` | `hostEnv` | `string` | Host variable |
| `CompletionChatRequest` | `jsonType` | `string` | JSON content type |
| `CompletionChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `CompletionChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `CompletionChatRequest` | `paginations` | `[string]` | Paginations |
| `CompletionChatRequest` | `portEnv` | `string` | Port variable |
| `CompletionChatRequest` | `queryEncoding` | `string` | Query encoding |
| `CompletionChatRequest` | `textType` | `string` | Text content type |
| `CompletionChatRequest` | `timeoutMs` | `number` | Request timeout |
| `CompletionChatRequest` | `tlsEnv` | `string` | TLS variable |
| `CompletionChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `CompletionChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `CompletionChatHttp` | `alpn` | `[string]` | ALPN |
| `CompletionChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `CompletionChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CompletionChatHttp` | `credential` | `secret` | Credential |
| `CompletionChatHttp` | `credentialEncode` | `string` | Credential encode |
| `CompletionChatHttp` | `credentialHeader` | `string` | Credential header |
| `CompletionChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CompletionChatHttp` | `credentialIn` | `string` | Credential placement |
| `CompletionChatHttp` | `credentialName` | `string` | Credential name |
| `CompletionChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CompletionChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CompletionChatHttp` | `credentialScope` | `string` | Credential scope |
| `CompletionChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CompletionChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CompletionChatHttp` | `hexDigits` | `string` | Hex digits |
| `CompletionChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CompletionChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CompletionChatHttp` | `lengthPattern` | `string` | Content length |
| `CompletionChatHttp` | `maxBody` | `number` | Largest body |
| `CompletionChatHttp` | `maxHead` | `number` | Largest head |
| `CompletionChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CompletionChatHttp` | `pool` | `string` | Connection pool |
| `CompletionChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CompletionChatHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CompletionChatHttp` | `recvBytes` | `number` | Read size |
| `CompletionChatHttp` | `serverName` | `string` | Server name |
| `CompletionChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CompletionChatHttp` | `statusLinePattern` | `string` | Status line |
| `CompletionChatHttp` | `stepOwner` | `string` |  |
| `CompletionChatHttp` | `streams` | `[string]` | Streams |
| `CompletionChatHttp` | `targetPattern` | `string` | Target |
| `CompletionChatHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CompletionChatHttp` | `tokenPattern` | `string` | Token |
| `CompletionChatHttp` | `valuePattern` | `string` | Header value |

### `std-agent-context`

keeps what an in-app assistant sends the model bounded. COMPACT { messages } passes a conversation of at most `keepMessages` turns straight through as COMPACTED; a longer one has its older turns summarized with std-llm (LLM_SUMMARIZE) into one leading note (sent in the user's role: a chat template may refuse a conversation whose first turn is the assistant's) and keeps the last `keepMessages` turns verbatim. If summarizing fails, the older turns are dropped and the recent ones still go through, and CONTEXT_NOTICE { message, variant } reports it — a summarizer outage never blocks the assistant. AgentContextCompactor is a headless data trait (server by default, so a boot-mounted composer runs it with no UI); AgentContextView renders CONTEXT_NOTICE as a toast, so a composer that wants the warning composes it. Headless data. Nothing is persisted: the conversation itself lives in std-agent-session.

```clojure
uses AgentContext from "std/behaviors/std-agent-context"
```

Entity: `AgentContextWindow` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ContextSummarizerLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `CtxChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `CtxChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CtxChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CtxChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `CtxChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `AgentContextCompactor` | `UsageReported`, `COMPACT`, `ContextSummarized`, `ContextSummarizeFailed` | `COMPACTED`, `LLM_SUMMARIZE`, `CONTEXT_NOTICE` |
| `AgentContextView` | `CONTEXT_NOTICE` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ContextSummarizerLlm` | `basePath` | `string` | Chat base path |
| `ContextSummarizerLlm` | `cache` | `boolean` | Response cache |
| `ContextSummarizerLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `ContextSummarizerLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ContextSummarizerLlm` | `contextReserve` | `number` | Room for the next call |
| `ContextSummarizerLlm` | `contextTokens` | `number` | Context size |
| `ContextSummarizerLlm` | `embedBasePath` | `string` | Embeddings base path |
| `ContextSummarizerLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `ContextSummarizerLlm` | `embedModel` | `string` | Embedding model |
| `ContextSummarizerLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `ContextSummarizerLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ContextSummarizerLlm` | `firstToolChoice` | `string` | First tool call |
| `ContextSummarizerLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `ContextSummarizerLlm` | `model` | `string` | Default chat model |
| `ContextSummarizerLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ContextSummarizerLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `ContextSummarizerLlm` | `providerOrder` | `[string]` | Provider order |
| `ContextSummarizerLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ContextSummarizerLlm` | `providerSort` | `string` | Provider sort |
| `ContextSummarizerLlm` | `reasoning` | `string` | Reasoning switch |
| `ContextSummarizerLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `ContextSummarizerLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `ContextSummarizerLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `ContextSummarizerLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `CtxChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `CtxChatRequest` | `bytesType` | `string` | Bytes content type |
| `CtxChatRequest` | `formEncoding` | `string` | Form encoding |
| `CtxChatRequest` | `formType` | `string` | Form content type |
| `CtxChatRequest` | `hostEnv` | `string` | Host variable |
| `CtxChatRequest` | `jsonType` | `string` | JSON content type |
| `CtxChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `CtxChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `CtxChatRequest` | `paginations` | `[string]` | Paginations |
| `CtxChatRequest` | `portEnv` | `string` | Port variable |
| `CtxChatRequest` | `queryEncoding` | `string` | Query encoding |
| `CtxChatRequest` | `textType` | `string` | Text content type |
| `CtxChatRequest` | `timeoutMs` | `number` | Request timeout |
| `CtxChatRequest` | `tlsEnv` | `string` | TLS variable |
| `CtxChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `CtxChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `CtxChatHttp` | `alpn` | `[string]` | ALPN |
| `CtxChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `CtxChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CtxChatHttp` | `credential` | `secret` | Credential |
| `CtxChatHttp` | `credentialEncode` | `string` | Credential encode |
| `CtxChatHttp` | `credentialHeader` | `string` | Credential header |
| `CtxChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CtxChatHttp` | `credentialIn` | `string` | Credential placement |
| `CtxChatHttp` | `credentialName` | `string` | Credential name |
| `CtxChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CtxChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CtxChatHttp` | `credentialScope` | `string` | Credential scope |
| `CtxChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CtxChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CtxChatHttp` | `hexDigits` | `string` | Hex digits |
| `CtxChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CtxChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CtxChatHttp` | `lengthPattern` | `string` | Content length |
| `CtxChatHttp` | `maxBody` | `number` | Largest body |
| `CtxChatHttp` | `maxHead` | `number` | Largest head |
| `CtxChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CtxChatHttp` | `pool` | `string` | Connection pool |
| `CtxChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CtxChatHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CtxChatHttp` | `recvBytes` | `number` | Read size |
| `CtxChatHttp` | `serverName` | `string` | Server name |
| `CtxChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CtxChatHttp` | `statusLinePattern` | `string` | Status line |
| `CtxChatHttp` | `stepOwner` | `string` |  |
| `CtxChatHttp` | `streams` | `[string]` | Streams |
| `CtxChatHttp` | `targetPattern` | `string` | Target |
| `CtxChatHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CtxChatHttp` | `tokenPattern` | `string` | Token |
| `CtxChatHttp` | `valuePattern` | `string` | Header value |
| `AgentContextCompactor` | `keepMessages` | `number` | Turns kept verbatim |
| `AgentContextCompactor` | `keepMessagesOverLimit` | `number` | Turns kept over the limit |
| `AgentContextCompactor` | `tokenLimit` | `number` | Token limit |
| `AgentContextCompactor` | `usageActions` | `[string]` | Replies that count |

### `std-agent-coordinator`

runs a long assistant task on a model with a small context window, crash-safely. TASK_START { taskId, task } plans the task with std-llm (LLM_EXTRACT, answer { steps: [string] }, at most `maxSteps`; a longer plan is refused, never cut), persists one AgentTaskStep row per step, then runs each step as a fresh conversation through std-agent-tool-loop (quiet, ephemeral: no earlier transcript). A step sees only the task, `stepInstructions` and the stored results of the finished steps, bounded by std-agent-context (COMPACT keeps the last `keepMessages` turns and summarizes older ones) so the prompt fits `contextTokens`. Each step's reply is stored whole on its row. A last std-llm LLM_GENERATE over the task and the step results is the answer. TASK_START is idempotent: when step rows already exist for the taskId the run resumes at the first step that is not done (a crashed job resumes this way after its runner retries it); finished steps are never run again. Outputs: TASK_PROGRESS { taskId, index, total, status }, TASK_DONE { taskId, answer, steps }, TASK_FAILED { taskId, index, error }; index is -1 when the failure is not a step (planning, storage, the final answer). A failed step marks its row failed and fails the task; a retry resumes at that step. One task at a time: a TASK_START while another runs is answered with TASK_FAILED for the new taskId. A caller may declare the plan: TASK_START { taskId, task, steps } with steps [{ instruction, hold, limited, tools }] stores exactly those steps for a new task and asks no model to plan (the same checks apply: no empty step, at most maxSteps). A step marked `hold` stops the run before it: TASK_HELD { taskId, index, total, result } carries the result of the step before, the coordinator returns to idle, and TASK_RELEASE { taskId, index } clears the mark (TASK_RELEASED { stepId }) so the next TASK_START with that taskId runs it. A step marked `limited` is offered only the configured tools its `tools` names (event addresses and entity names); a step that is not limited is offered every configured tool. Headless; the rows are written as the program, so a background job needs no signed-in user.

```clojure
uses AgentCoordinator from "std/behaviors/std-agent-coordinator"
```

Entity: `AgentCoordinatorRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CoordLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `CoordChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `CoordChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CoordChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CoordChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `CoordChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CoordContext` | `UsageReported`, `COMPACT`, `ContextSummarized`, `ContextSummarizeFailed` | `COMPACTED`, `LLM_SUMMARIZE`, `CONTEXT_NOTICE` |
| `CoordLoop` | `TOOL_POLICY_SET`, `GuestAttached`, `GuestDetached`, `LIST_TOOLS`, `LIST_INPUTS_KNOWN`, `LIST_INPUTS_FAILED`, `CONVERSE`, `CANCEL`, `AgentIdentityReady`, `AgentIdentityRefused`, `INPUTS_KNOWN`, `INPUTS_FAILED`, `ToolsCancelled`, `GUEST_INPUTS_KNOWN`, `GUEST_INPUTS_FAILED`, `ToolsStep`, `ToolsRequested`, `ToolsReplied`, `ToolsFailed`, `RUN_NEXT`, `CALL_REPEATED`, `CALL_BEGIN`, `AgentActed`, `AgentActFailed`, `AgentLooked`, `AgentLookFailed`, `DISPATCHED`, `GUEST_ASK_REFUSED`, `GUEST_ASK_REFUSE_FAILED`, `GUEST_ANSWERED`, `DISPATCH_FAILED`, `READ_DONE`, `READ_FAILED`, `TOOL_CONFIRMED`, `TOOL_DECLINED`, `AWAIT_DISPATCHED`, `AWAIT_DISPATCH_FAILED`, `TOOL_RESULT`, `TOOL_FAILED` | `ASSISTANT_CONFIRM_REQUESTED`, `ASSISTANT_STEP`, `ASSISTANT_REPLIED`, `ASSISTANT_REPLY_FAILED`, `DELEGATE_REPLIED`, `DELEGATE_REPLY_FAILED`, `TOOLS_LISTED`, `TOOLS_LIST_FAILED`, `LLM_CALL_TOOLS`, `LLM_TOOLS_ANSWERED`, `LLM_CANCEL`, `AGENT_IDENTITY_REQUESTED`, `AGENT_ACT`, `AGENT_LOOK`, `AWAIT_DISPATCHED`, `AWAIT_DISPATCH_FAILED`, `INPUTS_KNOWN`, `INPUTS_FAILED`, `LIST_INPUTS_KNOWN`, `LIST_INPUTS_FAILED`, `GUEST_INPUTS_KNOWN`, `GUEST_INPUTS_FAILED`, `RUN_NEXT`, `CALL_BEGIN`, `CALL_REPEATED`, `DISPATCHED`, `GUEST_ANSWERED`, `DISPATCH_FAILED`, `GUEST_ASK_REFUSED`, `GUEST_ASK_REFUSE_FAILED`, `READ_DONE`, `READ_FAILED` |
| `AgentCoordinator` | `TASK_CANCEL`, `TASK_RELEASE`, `StepReleased`, `StepReleaseFailed`, `TASK_START`, `StepsLoadFailed`, `StepsLoaded`, `TaskCreateFailed`, `TaskMarkFailed`, `TaskCreated`, `LlmFailed`, `PlanExtracted`, `PLAN_READ`, `StepSaveFailed`, `StepSaved`, `TaskMarked`, `STEP_NEXT`, `StepReplied`, `CONTEXT_NOTICE`, `StepReplyFailed`, `StepStoreFailed`, `StepStored`, `AnswerGenerated`, `AnswerStored`, `AnswerStoreFailed`, `TASK_FAIL`, `StepRowFlagged`, `TaskRowFlagged`, `StepFlagFailed`, `TaskFlagFailed` | `TASK_PROGRESS`, `TASK_RELEASED`, `TASK_HELD`, `TASK_DONE`, `TASK_FAILED`, `LLM_EXTRACT`, `LLM_GENERATE`, `COMPACT`, `STEP_CANCEL`, `STEP_NEXT`, `PLAN_READ`, `TASK_FAIL` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CoordLlm` | `basePath` | `string` | Chat base path |
| `CoordLlm` | `cache` | `boolean` | Response cache |
| `CoordLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `CoordLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `CoordLlm` | `contextReserve` | `number` | Room for the next call |
| `CoordLlm` | `contextTokens` | `number` | Context size |
| `CoordLlm` | `embedBasePath` | `string` | Embeddings base path |
| `CoordLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `CoordLlm` | `embedModel` | `string` | Embedding model |
| `CoordLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `CoordLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `CoordLlm` | `firstToolChoice` | `string` | First tool call |
| `CoordLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `CoordLlm` | `model` | `string` | Default chat model |
| `CoordLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `CoordLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `CoordLlm` | `providerOrder` | `[string]` | Provider order |
| `CoordLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `CoordLlm` | `providerSort` | `string` | Provider sort |
| `CoordLlm` | `reasoning` | `string` | Reasoning switch |
| `CoordLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `CoordLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `CoordLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `CoordLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `CoordChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `CoordChatRequest` | `bytesType` | `string` | Bytes content type |
| `CoordChatRequest` | `formEncoding` | `string` | Form encoding |
| `CoordChatRequest` | `formType` | `string` | Form content type |
| `CoordChatRequest` | `hostEnv` | `string` | Host variable |
| `CoordChatRequest` | `jsonType` | `string` | JSON content type |
| `CoordChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `CoordChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `CoordChatRequest` | `paginations` | `[string]` | Paginations |
| `CoordChatRequest` | `portEnv` | `string` | Port variable |
| `CoordChatRequest` | `queryEncoding` | `string` | Query encoding |
| `CoordChatRequest` | `textType` | `string` | Text content type |
| `CoordChatRequest` | `timeoutMs` | `number` | Request timeout |
| `CoordChatRequest` | `tlsEnv` | `string` | TLS variable |
| `CoordChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `CoordChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `CoordChatHttp` | `alpn` | `[string]` | ALPN |
| `CoordChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `CoordChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CoordChatHttp` | `credential` | `secret` | Credential |
| `CoordChatHttp` | `credentialEncode` | `string` | Credential encode |
| `CoordChatHttp` | `credentialHeader` | `string` | Credential header |
| `CoordChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CoordChatHttp` | `credentialIn` | `string` | Credential placement |
| `CoordChatHttp` | `credentialName` | `string` | Credential name |
| `CoordChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CoordChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CoordChatHttp` | `credentialScope` | `string` | Credential scope |
| `CoordChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CoordChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CoordChatHttp` | `hexDigits` | `string` | Hex digits |
| `CoordChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CoordChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CoordChatHttp` | `lengthPattern` | `string` | Content length |
| `CoordChatHttp` | `maxBody` | `number` | Largest body |
| `CoordChatHttp` | `maxHead` | `number` | Largest head |
| `CoordChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CoordChatHttp` | `pool` | `string` | Connection pool |
| `CoordChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CoordChatHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CoordChatHttp` | `recvBytes` | `number` | Read size |
| `CoordChatHttp` | `serverName` | `string` | Server name |
| `CoordChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CoordChatHttp` | `statusLinePattern` | `string` | Status line |
| `CoordChatHttp` | `stepOwner` | `string` |  |
| `CoordChatHttp` | `streams` | `[string]` | Streams |
| `CoordChatHttp` | `targetPattern` | `string` | Target |
| `CoordChatHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CoordChatHttp` | `tokenPattern` | `string` | Token |
| `CoordChatHttp` | `valuePattern` | `string` | Header value |
| `CoordContext` | `keepMessages` | `number` | Turns kept verbatim |
| `CoordContext` | `keepMessagesOverLimit` | `number` | Turns kept over the limit |
| `CoordContext` | `tokenLimit` | `number` | Token limit |
| `CoordContext` | `usageActions` | `[string]` | Replies that count |
| `CoordLoop` | `announces` | `string` | Who hears its answer? |
| `CoordLoop` | `attachGuests` | `boolean` | Operate an open guest program? |
| `CoordLoop` | `caller` | `string` | Whose tools are these? |
| `CoordLoop` | `guestAnswers` | `[std-agent-tool-loop::AgentGuestAnswer]` | Which guest inputs answer later? |
| `CoordLoop` | `instructions` | `string` | How should the assistant behave? |
| `CoordLoop` | `maxSteps` | `number` | Model round-trips per request |
| `CoordLoop` | `quiet` | `boolean` | Run in the background? |
| `CoordLoop` | `repeatCalls` | `string` | Run a repeated call again? |
| `CoordLoop` | `repeatNote` | `string` | What a repeated call is told |
| `CoordLoop` | `replyWithinMs` | `number` | How long to wait for a module's later answer |
| `CoordLoop` | `resendOnCutoff` | `boolean` | Resend a cut-off first call |
| `CoordLoop` | `tools` | `[std-agent-tool-loop::AgentTool]` | What may the assistant do? |
| `AgentCoordinator` | `contextTokens` | `number` | The local model's context window, in tokens |
| `AgentCoordinator` | `maxSteps` | `number` | Most steps one plan may have |
| `AgentCoordinator` | `planInstructions` | `string` | How should the task be planned? |
| `AgentCoordinator` | `stepInstructions` | `string` | How should each step behave? |
| `AgentCoordinator` | `stepOwner` | `string` |  |
| `AgentCoordinator` | `synthesisInstructions` | `string` | How should the final answer be written? |
| `AgentCoordinator` | `tools` | `[AgentTool]` | What may a step do? |

### `std-agent-delegate`

one assistant a coordinating assistant delegates to: a desk and a tool loop of its own, in one orbital. The coordinator is offered this orbital's ASK { request } as a tool that waits (declared without fireAndForget; a coordinator whose tool is { scope: declared, events: ["ASK"] } is offered every delegate the program composes, with no list of its own), so its std-agent-tool-loop stops until the result arrives. The desk hands the request to its own loop as a one-turn conversation, so the delegate sees only what the coordinator wrote; the loop works under this orbital's `instructions` and `tools` (narrow a { scope: declared } tool with `traits`, `orbitals` and `entities` to offer it one module's declared inputs) and announces as a delegate, so no conversation shows or stores its answer; the desk answers the coordinator's call with ANSWERED { callId, result } or ANSWER_FAILED { callId, error }. Compose one orbital per delegate: remap its page to a route of its own, bind ANSWERED and ANSWER_FAILED to the coordinator loop's TOOL_RESULT and TOOL_FAILED. The page is a route, not boot, so each viewer's session has its own desk and loop and a delegate acts as the viewer who asked (a trait mounted only on boot is program-wide and has no viewer, EXEC-DIST-9). A coordinator's tool loop runs one waiting call at a time, so the desk keeps the call id its latest ASK carries in the dispatch key (a CallKey field the loop fills with `tool-call:` and the call id, the callKeyPrefix knob); a desk that was not asked stays idle and answers nothing.

```clojure
uses AgentDelegate from "std/behaviors/std-agent-delegate"
```

Entity: `AgentDelegateCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DelegateLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `DelegateChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `DelegateChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `DelegateChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `DelegateChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `DelegateChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `DelegateLoop` | `TOOL_POLICY_SET`, `GuestAttached`, `GuestDetached`, `LIST_TOOLS`, `LIST_INPUTS_KNOWN`, `LIST_INPUTS_FAILED`, `CONVERSE`, `CANCEL`, `AgentIdentityReady`, `AgentIdentityRefused`, `INPUTS_KNOWN`, `INPUTS_FAILED`, `ToolsCancelled`, `GUEST_INPUTS_KNOWN`, `GUEST_INPUTS_FAILED`, `ToolsStep`, `ToolsRequested`, `ToolsReplied`, `ToolsFailed`, `RUN_NEXT`, `CALL_REPEATED`, `CALL_BEGIN`, `AgentActed`, `AgentActFailed`, `AgentLooked`, `AgentLookFailed`, `DISPATCHED`, `GUEST_ASK_REFUSED`, `GUEST_ASK_REFUSE_FAILED`, `GUEST_ANSWERED`, `DISPATCH_FAILED`, `READ_DONE`, `READ_FAILED`, `TOOL_CONFIRMED`, `TOOL_DECLINED`, `AWAIT_DISPATCHED`, `AWAIT_DISPATCH_FAILED`, `TOOL_RESULT`, `TOOL_FAILED` | `ASSISTANT_CONFIRM_REQUESTED`, `ASSISTANT_STEP`, `ASSISTANT_REPLIED`, `ASSISTANT_REPLY_FAILED`, `DELEGATE_REPLIED`, `DELEGATE_REPLY_FAILED`, `TOOLS_LISTED`, `TOOLS_LIST_FAILED`, `LLM_CALL_TOOLS`, `LLM_TOOLS_ANSWERED`, `LLM_CANCEL`, `AGENT_IDENTITY_REQUESTED`, `AGENT_ACT`, `AGENT_LOOK`, `AWAIT_DISPATCHED`, `AWAIT_DISPATCH_FAILED`, `INPUTS_KNOWN`, `INPUTS_FAILED`, `LIST_INPUTS_KNOWN`, `LIST_INPUTS_FAILED`, `GUEST_INPUTS_KNOWN`, `GUEST_INPUTS_FAILED`, `RUN_NEXT`, `CALL_BEGIN`, `CALL_REPEATED`, `DISPATCHED`, `GUEST_ANSWERED`, `DISPATCH_FAILED`, `GUEST_ASK_REFUSED`, `GUEST_ASK_REFUSE_FAILED`, `READ_DONE`, `READ_FAILED` |
| `AgentDelegate` | `ASK`, `DELEGATE_REPLIED`, `DELEGATE_FAILED` | `DELEGATED`, `ANSWERED`, `ANSWER_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DelegateLlm` | `basePath` | `string` | Chat base path |
| `DelegateLlm` | `cache` | `boolean` | Response cache |
| `DelegateLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `DelegateLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `DelegateLlm` | `contextReserve` | `number` | Room for the next call |
| `DelegateLlm` | `contextTokens` | `number` | Context size |
| `DelegateLlm` | `embedBasePath` | `string` | Embeddings base path |
| `DelegateLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `DelegateLlm` | `embedModel` | `string` | Embedding model |
| `DelegateLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `DelegateLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `DelegateLlm` | `firstToolChoice` | `string` | First tool call |
| `DelegateLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `DelegateLlm` | `model` | `string` | Default chat model |
| `DelegateLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `DelegateLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `DelegateLlm` | `providerOrder` | `[string]` | Provider order |
| `DelegateLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `DelegateLlm` | `providerSort` | `string` | Provider sort |
| `DelegateLlm` | `reasoning` | `string` | Reasoning switch |
| `DelegateLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `DelegateLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `DelegateLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `DelegateLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `DelegateChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `DelegateChatRequest` | `bytesType` | `string` | Bytes content type |
| `DelegateChatRequest` | `formEncoding` | `string` | Form encoding |
| `DelegateChatRequest` | `formType` | `string` | Form content type |
| `DelegateChatRequest` | `hostEnv` | `string` | Host variable |
| `DelegateChatRequest` | `jsonType` | `string` | JSON content type |
| `DelegateChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `DelegateChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `DelegateChatRequest` | `paginations` | `[string]` | Paginations |
| `DelegateChatRequest` | `portEnv` | `string` | Port variable |
| `DelegateChatRequest` | `queryEncoding` | `string` | Query encoding |
| `DelegateChatRequest` | `textType` | `string` | Text content type |
| `DelegateChatRequest` | `timeoutMs` | `number` | Request timeout |
| `DelegateChatRequest` | `tlsEnv` | `string` | TLS variable |
| `DelegateChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `DelegateChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `DelegateChatHttp` | `alpn` | `[string]` | ALPN |
| `DelegateChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `DelegateChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `DelegateChatHttp` | `credential` | `secret` | Credential |
| `DelegateChatHttp` | `credentialEncode` | `string` | Credential encode |
| `DelegateChatHttp` | `credentialHeader` | `string` | Credential header |
| `DelegateChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `DelegateChatHttp` | `credentialIn` | `string` | Credential placement |
| `DelegateChatHttp` | `credentialName` | `string` | Credential name |
| `DelegateChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `DelegateChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `DelegateChatHttp` | `credentialScope` | `string` | Credential scope |
| `DelegateChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `DelegateChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `DelegateChatHttp` | `hexDigits` | `string` | Hex digits |
| `DelegateChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `DelegateChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `DelegateChatHttp` | `lengthPattern` | `string` | Content length |
| `DelegateChatHttp` | `maxBody` | `number` | Largest body |
| `DelegateChatHttp` | `maxHead` | `number` | Largest head |
| `DelegateChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `DelegateChatHttp` | `pool` | `string` | Connection pool |
| `DelegateChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `DelegateChatHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `DelegateChatHttp` | `recvBytes` | `number` | Read size |
| `DelegateChatHttp` | `serverName` | `string` | Server name |
| `DelegateChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `DelegateChatHttp` | `statusLinePattern` | `string` | Status line |
| `DelegateChatHttp` | `stepOwner` | `string` |  |
| `DelegateChatHttp` | `streams` | `[string]` | Streams |
| `DelegateChatHttp` | `targetPattern` | `string` | Target |
| `DelegateChatHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `DelegateChatHttp` | `tokenPattern` | `string` | Token |
| `DelegateChatHttp` | `valuePattern` | `string` | Header value |
| `DelegateLoop` | `announces` | `string` | Who hears its answer? |
| `DelegateLoop` | `attachGuests` | `boolean` | Operate an open guest program? |
| `DelegateLoop` | `caller` | `string` | Whose tools are these? |
| `DelegateLoop` | `guestAnswers` | `[std-agent-tool-loop::AgentGuestAnswer]` | Which guest inputs answer later? |
| `DelegateLoop` | `instructions` | `string` | How should the assistant behave? |
| `DelegateLoop` | `maxSteps` | `number` | Model round-trips per request |
| `DelegateLoop` | `quiet` | `boolean` | Run in the background? |
| `DelegateLoop` | `repeatCalls` | `string` | Run a repeated call again? |
| `DelegateLoop` | `repeatNote` | `string` | What a repeated call is told |
| `DelegateLoop` | `replyWithinMs` | `number` | How long to wait for a module's later answer |
| `DelegateLoop` | `resendOnCutoff` | `boolean` | Resend a cut-off first call |
| `DelegateLoop` | `tools` | `[std-agent-tool-loop::AgentTool]` | What may the assistant do? |
| `AgentDelegate` | `callKeyPrefix` | `string` | Call key prefix |
| `AgentDelegate` | `note` | `string` | What its page says |

### `std-agent-draft`

an assistant stages a change and the person saves it on the page. The assistant's tool DRAFT_CHANGE { target, kind, title, value, items } keeps one draft row per person, target and kind (a newer draft of the same target and kind replaces the older one) and answers the tool call once the row is kept; it never changes the app's data. A page states what it shows with DRAFT_TARGETS { targets } and AgentDraftBar, embedded in that page's view, draws the drafts of those targets with Save and Discard. Save emits DRAFT_ACCEPTED { id, target, kind, value, items } for the app to commit with its own save; the app answers DRAFT_COMMITTED { id } (the draft row is then deleted) or DRAFT_COMMIT_FAILED { id, error } (the draft stays). Discard deletes the row and emits DRAFT_DISCARDED. Targets and kinds are the app's vocabulary: the `kinds` knob lists the kinds the tool accepts, and the app's assistant instructions say what each target and kind mean.

```clojure
uses AgentDraft from "std/behaviors/std-agent-draft"
```

Entity: `AgentDraftCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentDraftTool` | `DRAFT_CHANGE`, `DraftsOfTarget`, `DraftKept`, `DraftWriteFailed` | `TOOL_RESULT`, `TOOL_FAILED`, `DRAFT_STAGED` |
| `AgentDraftBarModel` | `DRAFT_TARGETS`, `DRAFT_STAGED`, `DraftsReload`, `DraftsLoaded`, `DraftsLoadFailed`, `SAVE_DRAFT`, `DRAFT_COMMITTED`, `DRAFT_COMMIT_FAILED`, `DraftSaved`, `DISCARD_DRAFT`, `DraftDiscarded`, `DraftDeleteFailed` | `DRAFT_ACCEPTED`, `DRAFT_DISCARDED`, `AGENT_DRAFT_SCENE`, `DraftsReload` |
| `AgentDraftBar` | `AGENT_DRAFT_SCENE`, `SAVE_DRAFT`, `DISCARD_DRAFT` | `SAVE_PRESSED`, `DISCARD_PRESSED` |
| `AgentDraftRasm` | `AGENT_DRAFT_SCENE`, `AGENT_DRAFT_PARSE_AT`, `DRAFT_BLOCKS`, `DRAFT_LINK`, `RASM_RESIZE` | `AGENT_DRAFT_PARSE_AT`, `RASM_PLACE`, `RASM_MARKDOWN`, `MARKDOWN_PARSE`, `SAVE_PRESSED`, `DISCARD_PRESSED` |
| `AgentDraftDoc` | `RASM_THEME`, `RASM_DIRECTION`, `RASM_PLACE`, `RASM_MARKDOWN`, `RASM_MEASURED`, `RASM_POINTER`, `RASM_ACTIVATE`, `MARKDOWN_PAINT` | `MARKDOWN_PAINT`, `RASM_PAINT`, `RASM_EXTENT`, `MARKDOWN_SELECTED`, `MARKDOWN_SELECTION_CLEARED`, `MARKDOWN_LINK_PRESSED` |
| `AgentDraftParse` | `MARKDOWN_PARSE` | `MARKDOWN_BLOCKS` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentDraftTool` | `callKeyPrefix` | `string` | Call key prefix |
| `AgentDraftTool` | `kinds` | `[string]` | Draft kinds |
| `AgentDraftTool` | `maxDrafts` | `number` | Most drafts read |
| `AgentDraftBarModel` | `maxDrafts` | `number` | Most drafts shown |
| `AgentDraftBar` | `draftsView` | `render-ui` | Drafts |
| `AgentDraftRasm` | `captionKey` | `MessageKey` | Caption key |
| `AgentDraftRasm` | `discardLabel` | `MessageKey` | Discard label |
| `AgentDraftRasm` | `docId` | `string` | Document id |
| `AgentDraftRasm` | `id` | `string` | Id |
| `AgentDraftRasm` | `margin` | `number` | Margin |
| `AgentDraftRasm` | `saveLabel` | `MessageKey` | Save label |
| `AgentDraftRasm` | `top` | `number` | Top |
| `AgentDraftDoc` | `barW` | `number` | Quote bar |
| `AgentDraftDoc` | `buttonPadY` | `number` | Button padding |
| `AgentDraftDoc` | `cardPad` | `number` | Card padding |
| `AgentDraftDoc` | `codePad` | `number` | Code padding |
| `AgentDraftDoc` | `gap` | `number` | Block gap |
| `AgentDraftDoc` | `id` | `string` | Id |
| `AgentDraftDoc` | `indent` | `number` | Indent |
| `AgentDraftDoc` | `lineH` | `number` | Line height |
| `AgentDraftDoc` | `lookSet` | `string` | Look set |
| `AgentDraftDoc` | `markerW` | `number` | Marker width |
| `AgentDraftDoc` | `quotePad` | `number` | Quote padding |
| `AgentDraftDoc` | `ruleH` | `number` | Rule height |
| `AgentDraftDoc` | `z` | `number` | Z |

### `std-agent-file-tools`

the file tools an agent loop offers over one workspace directory. Each tool is a declared input the loop dispatches; the atom reads the call id from the key the loop dispatches the input with and answers that call with TOOL_RESULT or TOOL_FAILED. READ_FILE { path } answers the file's text; a path ending in .pdf (any case) goes through std-pdf-text and answers the pages in order, each under a `--- page N ---` marker line and joined by a blank line, and a PDF with no text answers TOOL_FAILED. A file that is not valid UTF-8 text and is not a PDF answers TOOL_FAILED `binary file`. WRITE_FILE { path, content } writes text and answers `written`. SEARCH_FILE { path, text } answers every line holding the text as `N: line` (line numbers from 1), or that no line holds it. READ_LINES { path, from, to } answers lines from..to the same way, stopping at the last line. EDIT_FILE { path, oldText, newText } replaces oldText when it is found exactly once and answers `edited <path>`; missing or found more than once answers TOOL_FAILED with the count and writes nothing, so a large file changes by one exact text instead of being rewritten whole. SCOPE_SET { paths } (from the composer, not a tool) limits WRITE_FILE and EDIT_FILE to those files: a path outside answers TOOL_FAILED before any file is touched; reads, searches and listings stay open, and an empty list lifts the limit. LIST_FILES { path } answers a JSON array of { name, kind, size } for the directory's entries. GLOB { pattern } answers a JSON array of the matching paths relative to the root. Every path is relative to the rootDir knob, a directory under the working directory ending with /; an absolute path, or one that climbs out of the root with .., answers TOOL_FAILED before any file is touched. The fs grant for the root and the exec grant for pdftotext on a PDF path are the composer's to declare; nothing is truncated.

```clojure
uses AgentFileTools from "std/behaviors/std-agent-file-tools"
```

Entity: `AgentFileCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PdfCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `PdfText` | `PDF_READ`, `PDF_RAN`, `PDF_CLI_FAILED` | `PDF_TEXT`, `PDF_NO_TEXT`, `PDF_FAILED`, `PDF_EXEC` |
| `AgentFileTools` | `SCOPE_SET`, `READ_FILE`, `FILE_READ`, `PDF_PATH`, `PDF_TEXT`, `PDF_NO_TEXT`, `PDF_FAILED`, `WRITE_FILE`, `FILE_WROTE`, `SEARCH_FILE`, `READ_LINES`, `EDIT_FILE`, `LIST_FILES`, `DIR_LISTED`, `LIST_NEXT`, `ENTRY_STAT`, `GLOB`, `GLOBBED`, `FILE_FAILED` | `TOOL_RESULT`, `TOOL_FAILED`, `PDF_REQUEST`, `FILE_READ`, `FILE_WROTE`, `PDF_PATH`, `DIR_LISTED`, `LIST_NEXT`, `ENTRY_STAT`, `GLOBBED`, `FILE_FAILED` |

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
| `AgentFileTools` | `callKeyPrefix` | `string` | Call key prefix |
| `AgentFileTools` | `maxReadChars` | `number` | Largest file read_file returns |
| `AgentFileTools` | `readsInScope` | `boolean` | Reads stay in the scope's folder |
| `AgentFileTools` | `rootDir` | `string` | Workspace root |

### `std-agent-fix-loop`

Agent fix loop — evaluate a program and, when it does not validate, ask the model for a repair. VALIDATE_PROGRAM { program } (from idle or any settled state, so every repair turn is a new round) runs `program/validate` (the 0-error / 0-warning gate; nothing is written): a valid program emits PROGRAM_VALID; one with errors or warnings, or one that cannot be checked, hands the validator's issues to the model (std-llm LLM_GENERATE) and emits FIX_PROPOSED { issues, fix } with the model's repair instructions, or FIX_FAILED { message } when the model gives none. Headless apart from a status line.

```clojure
uses AgentFixLoop from "std/behaviors/std-agent-fix-loop"
```

Entity: `FixLoop` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FixLoopLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `FixLoopChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `FixLoopChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `FixLoopChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `FixLoopChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `FixLoopChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `FixLoopExecution` | `VALIDATE_PROGRAM`, `PROGRAM_CHECKED`, `PROGRAM_INVALID`, `LLM_GENERATE_RESULT`, `LLM_FAILED`, `RESET` | `PROGRAM_VALID`, `FIX_PROPOSED`, `FIX_FAILED`, `PROGRAM_CHECKED`, `PROGRAM_INVALID`, `LLM_GENERATE`, `LLM_GENERATE_RESULT`, `LLM_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FixLoopLlm` | `basePath` | `string` | Chat base path |
| `FixLoopLlm` | `cache` | `boolean` | Response cache |
| `FixLoopLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `FixLoopLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `FixLoopLlm` | `contextReserve` | `number` | Room for the next call |
| `FixLoopLlm` | `contextTokens` | `number` | Context size |
| `FixLoopLlm` | `embedBasePath` | `string` | Embeddings base path |
| `FixLoopLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `FixLoopLlm` | `embedModel` | `string` | Embedding model |
| `FixLoopLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `FixLoopLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `FixLoopLlm` | `firstToolChoice` | `string` | First tool call |
| `FixLoopLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `FixLoopLlm` | `model` | `string` | Default chat model |
| `FixLoopLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `FixLoopLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `FixLoopLlm` | `providerOrder` | `[string]` | Provider order |
| `FixLoopLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `FixLoopLlm` | `providerSort` | `string` | Provider sort |
| `FixLoopLlm` | `reasoning` | `string` | Reasoning switch |
| `FixLoopLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `FixLoopLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `FixLoopLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `FixLoopLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `FixLoopChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `FixLoopChatRequest` | `bytesType` | `string` | Bytes content type |
| `FixLoopChatRequest` | `formEncoding` | `string` | Form encoding |
| `FixLoopChatRequest` | `formType` | `string` | Form content type |
| `FixLoopChatRequest` | `hostEnv` | `string` | Host variable |
| `FixLoopChatRequest` | `jsonType` | `string` | JSON content type |
| `FixLoopChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `FixLoopChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `FixLoopChatRequest` | `paginations` | `[string]` | Paginations |
| `FixLoopChatRequest` | `portEnv` | `string` | Port variable |
| `FixLoopChatRequest` | `queryEncoding` | `string` | Query encoding |
| `FixLoopChatRequest` | `textType` | `string` | Text content type |
| `FixLoopChatRequest` | `timeoutMs` | `number` | Request timeout |
| `FixLoopChatRequest` | `tlsEnv` | `string` | TLS variable |
| `FixLoopChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `FixLoopChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `FixLoopChatHttp` | `alpn` | `[string]` | ALPN |
| `FixLoopChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `FixLoopChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `FixLoopChatHttp` | `credential` | `secret` | Credential |
| `FixLoopChatHttp` | `credentialEncode` | `string` | Credential encode |
| `FixLoopChatHttp` | `credentialHeader` | `string` | Credential header |
| `FixLoopChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `FixLoopChatHttp` | `credentialIn` | `string` | Credential placement |
| `FixLoopChatHttp` | `credentialName` | `string` | Credential name |
| `FixLoopChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `FixLoopChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `FixLoopChatHttp` | `credentialScope` | `string` | Credential scope |
| `FixLoopChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `FixLoopChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `FixLoopChatHttp` | `hexDigits` | `string` | Hex digits |
| `FixLoopChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `FixLoopChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `FixLoopChatHttp` | `lengthPattern` | `string` | Content length |
| `FixLoopChatHttp` | `maxBody` | `number` | Largest body |
| `FixLoopChatHttp` | `maxHead` | `number` | Largest head |
| `FixLoopChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `FixLoopChatHttp` | `pool` | `string` | Connection pool |
| `FixLoopChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `FixLoopChatHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `FixLoopChatHttp` | `recvBytes` | `number` | Read size |
| `FixLoopChatHttp` | `serverName` | `string` | Server name |
| `FixLoopChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `FixLoopChatHttp` | `statusLinePattern` | `string` | Status line |
| `FixLoopChatHttp` | `stepOwner` | `string` |  |
| `FixLoopChatHttp` | `streams` | `[string]` | Streams |
| `FixLoopChatHttp` | `targetPattern` | `string` | Target |
| `FixLoopChatHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `FixLoopChatHttp` | `tokenPattern` | `string` | Token |
| `FixLoopChatHttp` | `valuePattern` | `string` | Header value |

### `std-agent-google-tools`

the Google tools an agent loop offers over a composed std-gmail and std-drive: search mail, read one mail, draft a mail or a reply, find files in Drive and read a Drive file as text. Each tool is a declared input std-agent-tool-loop dispatches; the atom reads the call id from the key the loop dispatches the input with, asks the connector under the tag `agent:` plus that id, and ends the call with TOOL_RESULT or TOOL_FAILED when the answer with that tag arrives. The connectors never send mail, so no tool sends; a draft stays in the mailbox for the person to read and send. An answer with another tag, or one that arrives when no request is in flight, is ignored.

```clojure
uses AgentGoogleTools from "std/behaviors/std-agent-google-tools"
```

Entity: `AgentGoogleCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentGoogleTools` | `GMAIL_SEARCH`, `GMAIL_READ`, `GMAIL_DRAFT`, `DRIVE_FIND`, `DRIVE_READ`, `INBOX_LISTED`, `DRAFT_CREATED`, `GMAIL_FAILED`, `DRIVE_FILES_LISTED`, `DRIVE_FILE_FETCHED`, `DRIVE_FAILED` | `TOOL_RESULT`, `TOOL_FAILED`, `LIST_INBOX`, `CREATE_DRAFT`, `DRIVE_LIST_FILES`, `DRIVE_GET_FILE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentGoogleTools` | `callKeyPrefix` | `string` | Call key prefix |

### `std-agent-identity`

lets an assistant act as its own row of the app's [identity] entity instead of as the person asking. The app adds the agent to its identity entity like any other user (id `subject`, the role it should hold) and holds a P-256 private key as the credential `signingKey` names, with the matching public key in AgentSignIn's `publicKeyX` and `publicKeyY`. AGENT_IDENTITY_REQUESTED signs a short-lived ES256 token for `subject` (the kernel signs; the program never sees the key) and asks AgentSignIn, a boot trait, with one program/dispatch naming a session only this program can name (its id is a signature made with the same key). AgentSignIn runs in the program session: it hands the token to the composed std-identity-binding trait AgentBinding, the one owner of a sign-in (docs/Almadar_Orbital_Core.md §11), answers its verify ask (jws/verify against the public key and the issuer, and the subject), and the binder binds the named session with the kernel's named `identity/sign-in`; the asking session's identity never changes. The asker then reads the agent's role in the agent's session and answers AGENT_IDENTITY_READY { subject, role } or AGENT_IDENTITY_REFUSED { reason } (no-subject, signing-key, credential-dispatch, token-<kind>, subject, identity-<kind>, identity-who). AGENT_ACT { callId, address, arguments, contract, contracted } then dispatches a declared external input in the agent's session through the ordinary input channel (its guards, grants and entity policies apply to the agent's role) and answers AGENT_ACTED { callId, ok, error, content } or AGENT_ACT_FAILED { callId, error }; AGENT_LOOK { callId, entity } reads a persisted entity there with persist/read-named, so only the rows the agent's identity may read come back, and answers AGENT_LOOKED { callId, entity, count, content } or AGENT_LOOK_FAILED { callId, error, unknown }. The token and the session id are never set on an entity or carried by an emit. A tool that answers later through an event is not awaited: an act is answered with what its dispatch emitted. Compose AgentIdentity on the page the tool loop is on (std-agent-tool-loop, `caller: identity`), with ownOrbital and ownTrait naming where it is composed, and AgentSignIn and AgentBinding under those names on a boot page of the same orbital. The sign-in ask to AgentBinding is its own keyed row (bind-<requestId>, std-identity-binding), routed by the listens of AgentBinding with per.

```clojure
uses AgentIdentity from "std/behaviors/std-agent-identity"
```

Entity: `AgentIdentityRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentIdentity` | `AGENT_IDENTITY_REQUESTED`, `AGENT_IDENTITY_SIGNING`, `AGENT_CREDENTIAL_ANSWERED`, `AGENT_SESSION_MOUNTED`, `AGENT_CREDENTIAL_FAILED`, `AGENT_WHO_ANSWERED`, `AGENT_WHO`, `AGENT_ACT`, `AGENT_ACT_ANSWERED`, `AGENT_ACT_REFUSED`, `AGENT_LOOK`, `AGENT_LOOK_ANSWERED`, `AGENT_LOOK_REFUSED`, `AGENT_READ`, `AGENT_READ_DONE`, `AGENT_READ_FAILED` | `AGENT_IDENTITY_READY`, `AGENT_IDENTITY_REFUSED`, `AGENT_ACTED`, `AGENT_ACT_FAILED`, `AGENT_LOOKED`, `AGENT_LOOK_FAILED`, `AGENT_WHO_IS`, `AGENT_WHO_REFUSED`, `AGENT_ROWS_READ`, `AGENT_READ_REFUSED`, `AGENT_IDENTITY_SIGNING`, `AGENT_CREDENTIAL_ANSWERED`, `AGENT_CREDENTIAL_FAILED`, `AGENT_SESSION_MOUNTED`, `AGENT_WHO_ANSWERED`, `AGENT_ACT_ANSWERED`, `AGENT_ACT_REFUSED`, `AGENT_LOOK_ANSWERED`, `AGENT_LOOK_REFUSED`, `AGENT_READ_DONE`, `AGENT_READ_FAILED` |
| `AgentSignIn` | `AGENT_SIGN_IN`, `AGENT_VERIFY`, `AGENT_TOKEN_VERIFIED` | `AGENT_BEARER`, `AGENT_VERIFIED`, `AGENT_REFUSED`, `AGENT_TOKEN_VERIFIED` |
| `AgentBinding` | `AGENT_BEARER_PRESENT`, `BEARER_VERIFIED`, `ANONYMOUS_SEEN`, `REFUSED_SEEN`, `KEY_SEEN`, `SIGN_OUT_ASKED`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `CLAIM_LOOKUP`, `INVITE_LOOKED_UP`, `INVITE_LOOKUP_FAILED`, `INVITE_CLAIMED`, `INVITE_RETIRE_FAILED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` | `IDENTITY_BOUND`, `IDENTITY_ANONYMOUS`, `IDENTITY_REFUSED`, `BEARER_VERIFY`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `SIGN_OUT_ASKED`, `INVITE_LEFT_BEHIND`, `CLAIM_LOOKUP`, `INVITE_LOOKED_UP`, `INVITE_LOOKUP_FAILED`, `INVITE_CLAIMED`, `INVITE_RETIRE_FAILED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentIdentity` | `epoch` | `instant` | Epoch |
| `AgentIdentity` | `issuer` | `string` | Token issuer |
| `AgentIdentity` | `ownOrbital` | `string` | Own orbital |
| `AgentIdentity` | `ownTrait` | `string` | Own trait |
| `AgentIdentity` | `signInTrait` | `string` | Sign-in trait |
| `AgentIdentity` | `signingKey` | `secret` | Agent signing key credential |
| `AgentIdentity` | `subject` | `string` | Which identity is the assistant? |
| `AgentIdentity` | `tokenSeconds` | `number` | Token lifetime, seconds |
| `AgentSignIn` | `issuer` | `string` | Token issuer |
| `AgentSignIn` | `publicKeyX` | `string` | Agent public key, x |
| `AgentSignIn` | `publicKeyY` | `string` | Agent public key, y |
| `AgentSignIn` | `subject` | `string` | Which identity is the assistant? |
| `AgentBinding` | `claimInvites` | `boolean` | Sign in by invitation |
| `AgentBinding` | `createIdentity` | `boolean` | Create the first identity row |
| `AgentBinding` | `createRole` | `string` | Role of a first identity row |
| `AgentBinding` | `createRoles` | `[std-identity-binding::CreateRoleRule]` | Roles of a first identity row by email domain |
| `AgentBinding` | `identityEntity` | `entity` | Identity entity |
| `AgentBinding` | `publicDomainWaiver` | `string` | Public-domain admin waiver |

### `std-agent-kb-tools`

the knowledge-base tools an agent loop offers over a composed std-knowledge-base. Each tool is a declared input std-agent-tool-loop dispatches; the atom reads the call id from the key the loop dispatches the input with and ends that call with TOOL_RESULT or TOOL_FAILED. Every knowledge-base and document request of a call carries the key `agent:` followed by the call id, and an answer with another key is ignored. KB_ADD_FILE { path } reads a file under the rootDir knob, hashes it with SHA-256, has std-document-text read it into pages (DOC_TEXT_READ, answered DOC_TEXT or DOC_TEXT_FAILED) and adds it to the knowledge base under the hash (KB_ADD), with the kind its reader names (the textKind, pdfKind and ocrKind knobs), answering how many chunks were added and how it was read. SEARCH_KB { query, k } forwards to KB_SEARCH and answers each passage under its source and page. ASK_KB { question } forwards to KB_ASK and answers the grounded answer followed by each citation with its source, page and quote; an answer the documents cannot give says so. The words that introduce a source and a page are the sourceWord and pageWord knobs. An empty query or question, a path outside the workspace, a file that cannot be read or hashed, or a failed request answers TOOL_FAILED with the reason. Headless: the composer wires KB_ADD, KB_SEARCH and KB_ASK to its knowledge base and the answers back (KB_ADDED, KB_HITS, KB_ANSWERED, KB_FAILED), DOC_TEXT_READ to std-document-text and DOC_TEXT, DOC_TEXT_FAILED back, and grants the fs read its rootDir names.

```clojure
uses AgentKbTools from "std/behaviors/std-agent-kb-tools"
```

```clojure
uses AgentMemory from "std/behaviors/std-agent-memory"
```

Entity: `AgentMemory` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentMemoryLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `MemEmbedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `MEM_EMBED_WAITED`, `TIMER_DUE`, `KEYED_DUE` |
| `MemEmbedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `MemEmbedRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `MemEmbedRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `MemEmbedHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `MemEmbedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `AgentMemoryRecall` | `LIST`, `MemoriesForList`, `MemoryListFailed`, `RECALL`, `MemoryEmbedded`, `MemoriesForRecall`, `MemoryEmbedFailed`, `AgentMemoriesLoadFailed` | `RECALLED`, `ASSISTANT_MEMORIES_LOADED`, `MemoriesForList`, `MemoryListFailed`, `MEMORY_RECALL_NOTICE`, `AgentMemoriesLoadFailed`, `MemoriesForRecall`, `LLM_EMBED` |
| `AgentMemoryStore` | `MEMORY_STORED`, `MEMORY_WRITE_FAILED`, `ExchangeRecalled`, `REMEMBER`, `MemoryEmbedded`, `MemoryEmbedFailed` | `MEMORY_STORED`, `LLM_EMBED`, `MEMORY_STORE_NOTICE`, `MEMORY_WRITE_FAILED` |
| `AgentMemoryView` | `MEMORY_RECALL_NOTICE`, `MEMORY_STORE_NOTICE` | none |
| `AgentMemoryBrowse` | `AgentMemoriesLoaded`, `AgentMemoriesLoadFailed`, `MEMORY_STORED`, `REFETCH_PAGE` | `AGENT_MEMORY_OPENED`, `AgentMemoriesLoaded`, `AgentMemoriesLoadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentMemoryLlm` | `basePath` | `string` | Chat base path |
| `AgentMemoryLlm` | `cache` | `boolean` | Response cache |
| `AgentMemoryLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `AgentMemoryLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `AgentMemoryLlm` | `contextReserve` | `number` | Room for the next call |
| `AgentMemoryLlm` | `contextTokens` | `number` | Context size |
| `AgentMemoryLlm` | `embedBasePath` | `string` | Embeddings base path |
| `AgentMemoryLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `AgentMemoryLlm` | `embedModel` | `string` | Embedding model |
| `AgentMemoryLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `AgentMemoryLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `AgentMemoryLlm` | `firstToolChoice` | `string` | First tool call |
| `AgentMemoryLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `AgentMemoryLlm` | `model` | `string` | Default chat model |
| `AgentMemoryLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `AgentMemoryLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `AgentMemoryLlm` | `providerOrder` | `[string]` | Provider order |
| `AgentMemoryLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `AgentMemoryLlm` | `providerSort` | `string` | Provider sort |
| `AgentMemoryLlm` | `reasoning` | `string` | Reasoning switch |
| `AgentMemoryLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `AgentMemoryLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `AgentMemoryLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `AgentMemoryLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `MemEmbedWait` | `delayMs` | `number` | Delay (ms) |
| `MemEmbedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `MemEmbedRequest` | `bytesType` | `string` | Bytes content type |
| `MemEmbedRequest` | `formEncoding` | `string` | Form encoding |
| `MemEmbedRequest` | `formType` | `string` | Form content type |
| `MemEmbedRequest` | `hostEnv` | `string` | Host variable |
| `MemEmbedRequest` | `jsonType` | `string` | JSON content type |
| `MemEmbedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `MemEmbedRequest` | `nextMarkers` | `[string]` | Next markers |
| `MemEmbedRequest` | `paginations` | `[string]` | Paginations |
| `MemEmbedRequest` | `portEnv` | `string` | Port variable |
| `MemEmbedRequest` | `queryEncoding` | `string` | Query encoding |
| `MemEmbedRequest` | `textType` | `string` | Text content type |
| `MemEmbedRequest` | `timeoutMs` | `number` | Request timeout |
| `MemEmbedRequest` | `tlsEnv` | `string` | TLS variable |
| `MemEmbedRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `MemEmbedRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `MemEmbedHttp` | `alpn` | `[string]` | ALPN |
| `MemEmbedHttp` | `bodyMethods` | `[string]` | Body methods |
| `MemEmbedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `MemEmbedHttp` | `credential` | `secret` | Credential |
| `MemEmbedHttp` | `credentialEncode` | `string` | Credential encode |
| `MemEmbedHttp` | `credentialHeader` | `string` | Credential header |
| `MemEmbedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `MemEmbedHttp` | `credentialIn` | `string` | Credential placement |
| `MemEmbedHttp` | `credentialName` | `string` | Credential name |
| `MemEmbedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `MemEmbedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `MemEmbedHttp` | `credentialScope` | `string` | Credential scope |
| `MemEmbedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `MemEmbedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `MemEmbedHttp` | `hexDigits` | `string` | Hex digits |
| `MemEmbedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `MemEmbedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `MemEmbedHttp` | `lengthPattern` | `string` | Content length |
| `MemEmbedHttp` | `maxBody` | `number` | Largest body |
| `MemEmbedHttp` | `maxHead` | `number` | Largest head |
| `MemEmbedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `MemEmbedHttp` | `pool` | `string` | Connection pool |
| `MemEmbedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `MemEmbedHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `MemEmbedHttp` | `recvBytes` | `number` | Read size |
| `MemEmbedHttp` | `serverName` | `string` | Server name |
| `MemEmbedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `MemEmbedHttp` | `statusLinePattern` | `string` | Status line |
| `MemEmbedHttp` | `stepOwner` | `string` |  |
| `MemEmbedHttp` | `streams` | `[string]` | Streams |
| `MemEmbedHttp` | `targetPattern` | `string` | Target |
| `MemEmbedHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `MemEmbedHttp` | `tokenPattern` | `string` | Token |
| `MemEmbedHttp` | `valuePattern` | `string` | Header value |
| `AgentMemoryRecall` | `maxRows` | `number` | Memories ranked per recall |
| `AgentMemoryRecall` | `minSimilarity` | `number` | Lowest similarity recalled |
| `AgentMemoryRecall` | `pageSize` | `number` | Memories listed per request |
| `AgentMemoryRecall` | `recallLimit` | `number` | Memories recalled per request |
| `AgentMemoryStore` | `keeps` | `string` | What a memory keeps |
| `AgentMemoryBrowse` | `pageSize` | `number` | How many memories to fetch per page? |
| `AgentMemoryBrowse` | `rowOpenEvent` | `event` | On row click |

### `std-agent-microsoft-tools`

the Microsoft 365 tools an agent loop offers over a composed std-microsoft-graph: read and search mail, draft a mail or a reply, send a draft, read the calendar, add an event, and find files in OneDrive and SharePoint. Each tool is a declared input std-agent-tool-loop dispatches; the atom reads the call id from the key the loop dispatches the input with, asks the connector under the tag `agent:` plus that id, and ends the call with TOOL_RESULT or TOOL_FAILED when the answer with that tag arrives. Sending is refused unless the composer turns it on.

```clojure
uses AgentMicrosoftTools from "std/behaviors/std-agent-microsoft-tools"
```

Entity: `AgentMicrosoftCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentMicrosoftTools` | `MAIL_READ`, `MAIL_DRAFT`, `MAIL_SEND`, `CALENDAR_READ`, `CALENDAR_ADD`, `FILES_FIND`, `MAIL_LISTED`, `DRAFT_CREATED`, `MAIL_SENT`, `EVENTS_LISTED`, `EVENT_CREATED`, `FILES_LISTED`, `GRAPH_FAILED` | `TOOL_RESULT`, `TOOL_FAILED`, `LIST_MAIL`, `CREATE_DRAFT`, `SEND_DRAFT`, `LIST_EVENTS`, `CREATE_EVENT`, `LIST_FILES` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentMicrosoftTools` | `allowSend` | `boolean` | The assistant may send mail |
| `AgentMicrosoftTools` | `callKeyPrefix` | `string` | Call key prefix |

### `std-agent-navigate`

the navigate tool an agent loop offers: NAVIGATE_TO opens one of this app's own pages for the person the agent works for. Only an in-app path is opened (it starts with one slash and names no scheme or host), under the page's language prefix and inside the declared page prefixes; anything else is refused with the reason, so an agent can never send the person off the app.

```clojure
uses AgentNavigate from "std/behaviors/std-agent-navigate"
```

Entity: `AgentNavigateView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentNavigate` | `NAVIGATE_TO` | `NAVIGATED`, `NAVIGATE_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentNavigate` | `pages` | `[string]` | Pages the agent may open |
| `AgentNavigate` | `prefix` | `string` | Language path prefix |

### `std-agent-orb-tools`

the Orb language's read-only lookups as tools an agent loop offers, for an assistant that teaches or checks the language. Each tool is a declared input std-agent-tool-loop dispatches; the atom reads the call id from the key the loop dispatches the input with, asks std-orb-lookup under that call id (ORB_LOOKUP { key, tool, args, cwd }, cwd the one ORB_TOOLS_CWD { cwd } set, empty until then) and ends the call with TOOL_RESULT (the lookup's answer as JSON text) or TOOL_FAILED (its reason). ORB_REFERENCE { topic } reads the language reference; ORB_OPERATORS and ORB_PATTERNS { name, category } list the operators or UI patterns, or give one entry; ORB_BEHAVIORS { scopes } lists the installed behaviors (scopes narrow it to registry folders); ORB_DESCRIBE_BEHAVIOR { spec } gives one behavior's contract; ORB_READ_BEHAVIOR { spec, from?, to? } gives its source, a worked example (a documentation page is a behavior too), as JSON, or with from and to the file path, its line count and those lines numbered like read_lines; ORB_VALIDATE { source } checks .lolo program text and answers its errors and warnings. Nothing is written: validate reads only the text it is given. An answer under another key is ignored. Headless: the composer composes std-orb-lookup and wires ORB_LOOKUP to it and ORB_LOOKUP_FOUND, ORB_LOOKUP_FAILED back.

```clojure
uses AgentOrbTools from "std/behaviors/std-agent-orb-tools"
```

Entity: `AgentOrbCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentOrbTools` | `ORB_TOOLS_CWD`, `ORB_REFERENCE`, `ORB_OPERATORS`, `ORB_PATTERNS`, `ORB_BEHAVIORS`, `ORB_DESCRIBE_BEHAVIOR`, `ORB_READ_BEHAVIOR`, `ORB_VALIDATE`, `OrbLookupFound`, `OrbLookupFailed` | `TOOL_RESULT`, `TOOL_FAILED`, `ORB_LOOKUP` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentOrbTools` | `callKeyPrefix` | `string` | Call key prefix |

### `std-agent-planner`

Agent planner molecule — recall memories, then generate a plan from the prompt + recalled context through std-llm (LLM_GENERATE).

```clojure
uses AgentPlanner from "std/behaviors/std-agent-planner"
```

Entity: `AgentMemory` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PlannerLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `PlannerEmbedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `PLANNER_EMBED_WAITED`, `TIMER_DUE`, `KEYED_DUE` |
| `PlannerEmbedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `PlannerEmbedRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `PlannerEmbedRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `PlannerEmbedHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PlannerEmbedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PlannerMemory` | `LIST`, `MemoriesForList`, `MemoryListFailed`, `RECALL`, `MemoryEmbedded`, `MemoriesForRecall`, `MemoryEmbedFailed`, `AgentMemoriesLoadFailed` | `RECALLED`, `ASSISTANT_MEMORIES_LOADED`, `MemoriesForList`, `MemoryListFailed`, `MEMORY_RECALL_NOTICE`, `AgentMemoriesLoadFailed`, `MemoriesForRecall`, `LLM_EMBED` |
| `PlannerChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `PlannerChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `PlannerChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `PlannerChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PlannerChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PlannerExecution` | `PLAN`, `RECALLED`, `PLAN_GENERATED`, `PLAN_GENERATION_FAILED`, `RESET` | `PLANNED`, `RECALL`, `LLM_GENERATE` |
| `PlannerListener` | `PLANNED`, `RESET` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PlannerLlm` | `basePath` | `string` | Chat base path |
| `PlannerLlm` | `cache` | `boolean` | Response cache |
| `PlannerLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `PlannerLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `PlannerLlm` | `contextReserve` | `number` | Room for the next call |
| `PlannerLlm` | `contextTokens` | `number` | Context size |
| `PlannerLlm` | `embedBasePath` | `string` | Embeddings base path |
| `PlannerLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `PlannerLlm` | `embedModel` | `string` | Embedding model |
| `PlannerLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `PlannerLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `PlannerLlm` | `firstToolChoice` | `string` | First tool call |
| `PlannerLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `PlannerLlm` | `model` | `string` | Default chat model |
| `PlannerLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `PlannerLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `PlannerLlm` | `providerOrder` | `[string]` | Provider order |
| `PlannerLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `PlannerLlm` | `providerSort` | `string` | Provider sort |
| `PlannerLlm` | `reasoning` | `string` | Reasoning switch |
| `PlannerLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `PlannerLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `PlannerLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `PlannerLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `PlannerEmbedWait` | `delayMs` | `number` | Delay (ms) |
| `PlannerEmbedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `PlannerEmbedRequest` | `bytesType` | `string` | Bytes content type |
| `PlannerEmbedRequest` | `formEncoding` | `string` | Form encoding |
| `PlannerEmbedRequest` | `formType` | `string` | Form content type |
| `PlannerEmbedRequest` | `hostEnv` | `string` | Host variable |
| `PlannerEmbedRequest` | `jsonType` | `string` | JSON content type |
| `PlannerEmbedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `PlannerEmbedRequest` | `nextMarkers` | `[string]` | Next markers |
| `PlannerEmbedRequest` | `paginations` | `[string]` | Paginations |
| `PlannerEmbedRequest` | `portEnv` | `string` | Port variable |
| `PlannerEmbedRequest` | `queryEncoding` | `string` | Query encoding |
| `PlannerEmbedRequest` | `textType` | `string` | Text content type |
| `PlannerEmbedRequest` | `timeoutMs` | `number` | Request timeout |
| `PlannerEmbedRequest` | `tlsEnv` | `string` | TLS variable |
| `PlannerEmbedRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `PlannerEmbedRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `PlannerEmbedHttp` | `alpn` | `[string]` | ALPN |
| `PlannerEmbedHttp` | `bodyMethods` | `[string]` | Body methods |
| `PlannerEmbedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `PlannerEmbedHttp` | `credential` | `secret` | Credential |
| `PlannerEmbedHttp` | `credentialEncode` | `string` | Credential encode |
| `PlannerEmbedHttp` | `credentialHeader` | `string` | Credential header |
| `PlannerEmbedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `PlannerEmbedHttp` | `credentialIn` | `string` | Credential placement |
| `PlannerEmbedHttp` | `credentialName` | `string` | Credential name |
| `PlannerEmbedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `PlannerEmbedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `PlannerEmbedHttp` | `credentialScope` | `string` | Credential scope |
| `PlannerEmbedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `PlannerEmbedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `PlannerEmbedHttp` | `hexDigits` | `string` | Hex digits |
| `PlannerEmbedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `PlannerEmbedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `PlannerEmbedHttp` | `lengthPattern` | `string` | Content length |
| `PlannerEmbedHttp` | `maxBody` | `number` | Largest body |
| `PlannerEmbedHttp` | `maxHead` | `number` | Largest head |
| `PlannerEmbedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PlannerEmbedHttp` | `pool` | `string` | Connection pool |
| `PlannerEmbedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `PlannerEmbedHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `PlannerEmbedHttp` | `recvBytes` | `number` | Read size |
| `PlannerEmbedHttp` | `serverName` | `string` | Server name |
| `PlannerEmbedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PlannerEmbedHttp` | `statusLinePattern` | `string` | Status line |
| `PlannerEmbedHttp` | `stepOwner` | `string` |  |
| `PlannerEmbedHttp` | `streams` | `[string]` | Streams |
| `PlannerEmbedHttp` | `targetPattern` | `string` | Target |
| `PlannerEmbedHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PlannerEmbedHttp` | `tokenPattern` | `string` | Token |
| `PlannerEmbedHttp` | `valuePattern` | `string` | Header value |
| `PlannerMemory` | `maxRows` | `number` | Memories ranked per recall |
| `PlannerMemory` | `minSimilarity` | `number` | Lowest similarity recalled |
| `PlannerMemory` | `pageSize` | `number` | Memories listed per request |
| `PlannerMemory` | `recallLimit` | `number` | Memories recalled per request |
| `PlannerChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `PlannerChatRequest` | `bytesType` | `string` | Bytes content type |
| `PlannerChatRequest` | `formEncoding` | `string` | Form encoding |
| `PlannerChatRequest` | `formType` | `string` | Form content type |
| `PlannerChatRequest` | `hostEnv` | `string` | Host variable |
| `PlannerChatRequest` | `jsonType` | `string` | JSON content type |
| `PlannerChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `PlannerChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `PlannerChatRequest` | `paginations` | `[string]` | Paginations |
| `PlannerChatRequest` | `portEnv` | `string` | Port variable |
| `PlannerChatRequest` | `queryEncoding` | `string` | Query encoding |
| `PlannerChatRequest` | `textType` | `string` | Text content type |
| `PlannerChatRequest` | `timeoutMs` | `number` | Request timeout |
| `PlannerChatRequest` | `tlsEnv` | `string` | TLS variable |
| `PlannerChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `PlannerChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `PlannerChatHttp` | `alpn` | `[string]` | ALPN |
| `PlannerChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `PlannerChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `PlannerChatHttp` | `credential` | `secret` | Credential |
| `PlannerChatHttp` | `credentialEncode` | `string` | Credential encode |
| `PlannerChatHttp` | `credentialHeader` | `string` | Credential header |
| `PlannerChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `PlannerChatHttp` | `credentialIn` | `string` | Credential placement |
| `PlannerChatHttp` | `credentialName` | `string` | Credential name |
| `PlannerChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `PlannerChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `PlannerChatHttp` | `credentialScope` | `string` | Credential scope |
| `PlannerChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `PlannerChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `PlannerChatHttp` | `hexDigits` | `string` | Hex digits |
| `PlannerChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `PlannerChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `PlannerChatHttp` | `lengthPattern` | `string` | Content length |
| `PlannerChatHttp` | `maxBody` | `number` | Largest body |
| `PlannerChatHttp` | `maxHead` | `number` | Largest head |
| `PlannerChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PlannerChatHttp` | `pool` | `string` | Connection pool |
| `PlannerChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `PlannerChatHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `PlannerChatHttp` | `recvBytes` | `number` | Read size |
| `PlannerChatHttp` | `serverName` | `string` | Server name |
| `PlannerChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PlannerChatHttp` | `statusLinePattern` | `string` | Status line |
| `PlannerChatHttp` | `stepOwner` | `string` |  |
| `PlannerChatHttp` | `streams` | `[string]` | Streams |
| `PlannerChatHttp` | `targetPattern` | `string` | Target |
| `PlannerChatHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PlannerChatHttp` | `tokenPattern` | `string` | Token |
| `PlannerChatHttp` | `valuePattern` | `string` | Header value |

### `std-agent-pool`

a shared pool of generated behaviors that every user of the app draws from. WRITE { value, name, kind, topic, fields, description } takes a behavior already built and validated (a `program/eval` result), keeps its source durably (`behavior/source` → `program/print` → the `storage` service; the provider is the deployment's), embeds its description (`llm embed`) and records a PoolEntry; any failure on the way leaves no entry (WRITE_FAILED). SEARCH { vector, kinds, exclude, take } ranks the live entries of this pool by cosine similarity to the vector, nudged by their quality, and answers POOL_FOUND with the best ones, no model call. SIGNAL { id, signal } counts a play, like, hide, right or wrong answer on an entry and retires it once it has been played enough and most of its outcomes are hides or wrong answers. The pool name, kinds, bucket and key prefix and the quality knobs are config, so the same mechanism serves any app that pools generated behaviors.

```clojure
uses AgentPool from "std/behaviors/std-agent-pool"
```

```clojure
uses AgentProposal from "std/behaviors/std-agent-proposal"
```

```clojure
uses AgentSession from "std/behaviors/std-agent-session"
```

```clojure
uses AgentSuggestions from "std/behaviors/std-agent-suggestions"
```

```clojure
uses AgentToolLoop from "std/behaviors/std-agent-tool-loop"
```

```clojure
uses AgentTrace from "std/behaviors/std-agent-trace"
```

Entity: `AgentRun` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentTraceRecorder` | `REPLIED`, `REPLY_FAILED`, `RUN_RECORDED`, `RUN_STEPS_RECORDED`, `RUN_RECORD_FAILED` | `RUN_RECORDED`, `RUN_STEPS_RECORDED`, `RUN_RECORD_FAILED` |
| `AgentRunBrowse` | `AgentRunsLoaded`, `AgentRunsLoadFailed`, `RUN_RECORDED`, `RUN_OPENED`, `AgentRunStepsLoaded`, `REFETCH_PAGE` | `AgentRunsLoaded`, `AgentRunsLoadFailed`, `AgentRunStepsLoaded` |
| `AgentRunModel` | `AgentRunsLoaded`, `AgentRunsLoadFailed`, `RUN_RECORDED`, `REFETCH_PAGE` | `BROWSE_SCENE`, `AgentRunsLoaded`, `AgentRunsLoadFailed` |
| `AgentRunRasm` | `BROWSE_SCENE`, `RUN_PICKED`, `PREVIOUS_TAPPED`, `NEXT_TAPPED` | `RASM_LIST_ROWS`, `RASM_STATE_SET`, `RASM_PRESS_SET`, `RASM_TEXT_SET`, `RUN_OPENED`, `REFETCH_PAGE_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentRunBrowse` | `breadcrumbs` | `[AgentCrumb]` | Breadcrumb |
| `AgentRunBrowse` | `contentClass` | `string` | Content width |
| `AgentRunBrowse` | `heading` | `string` | Page heading |
| `AgentRunBrowse` | `pageSize` | `number` | How many runs per page? |
| `AgentRunBrowse` | `subheading` | `string` | Page subheading |
| `AgentRunModel` | `pageSize` | `number` | How many runs per page? |
| `AgentRunRasm` | `emptyKey` | `MessageKey` | Empty title key |
| `AgentRunRasm` | `failedKey` | `MessageKey` | Load failed key |
| `AgentRunRasm` | `listId` | `string` | List id |
| `AgentRunRasm` | `nextId` | `string` | Next id |
| `AgentRunRasm` | `pagerId` | `string` | Page counter id |
| `AgentRunRasm` | `prevId` | `string` | Previous id |
| `AgentRunRasm` | `stateId` | `string` | State id |
| `AgentRunRasm` | `summaryKey` | `MessageKey` | Summary key |

### `std-agent-web-search-api`

the web search tool of an agent loop over a keyed JSON search API instead of a browser tab, for engines that challenge an automated browser. WEB_SEARCH { key, query } is a declared input std-agent-tool-loop dispatches; the atom reads the call id from the key (callKeyPrefix followed by the id), sends one GET of path with the query in queryParam over the composed std-http-client (the API key rides in the credential header the host fills at the boundary, so the program and the journal never hold it), reads the JSON answer, walks resultsPath to the list of results and answers TOOL_RESULT with the search phrase and each result's title, address and snippet (titleField, urlField, snippetField), so a result can be opened with std-agent-web-tools' OPEN_PAGE. No results answers that plainly. An empty query, a second search while one is in flight, a status other than 200, an answer that is not JSON or whose resultsPath is not a list, a timeout, an unreachable API and an answer over maxToolResultChars end the call with TOOL_FAILED naming the reason; nothing is truncated. The defaults speak the Brave Search API (api.search.brave.com, /res/v1/web/search, X-Subscription-Token from BRAVE_SEARCH_API_KEY, web.results with title, url and description); another engine is a composer's config: SearchApiHttp's host, serverName and credential knobs, the net grant of its host, and this trait's path and field knobs. A composer offers this WEB_SEARCH to the loop in place of std-agent-web-tools' one.

```clojure
uses AgentWebSearchApi from "std/behaviors/std-agent-web-search-api"
```

Entity: `AgentWebSearchApiCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SearchApiHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `SearchApiHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `SearchApiTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `AgentWebSearchApi` | `WEB_SEARCH`, `SEARCH_API_ANSWERED`, `SEARCH_API_UNREACHABLE` | `TOOL_RESULT`, `TOOL_FAILED`, `SEARCH_API_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SearchApiHttp` | `alpn` | `[string]` | ALPN |
| `SearchApiHttp` | `bodyMethods` | `[string]` | Body methods |
| `SearchApiHttp` | `chunkSizePattern` | `string` | Chunk size |
| `SearchApiHttp` | `credential` | `secret` | Credential |
| `SearchApiHttp` | `credentialEncode` | `string` | Credential encode |
| `SearchApiHttp` | `credentialHeader` | `string` | Credential header |
| `SearchApiHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `SearchApiHttp` | `credentialIn` | `string` | Credential placement |
| `SearchApiHttp` | `credentialName` | `string` | Credential name |
| `SearchApiHttp` | `credentialOptional` | `boolean` | Credential optional |
| `SearchApiHttp` | `credentialPrefix` | `string` | Credential prefix |
| `SearchApiHttp` | `credentialScope` | `string` | Credential scope |
| `SearchApiHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `SearchApiHttp` | `framingHeaders` | `[string]` | Framing headers |
| `SearchApiHttp` | `hexDigits` | `string` | Hex digits |
| `SearchApiHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `SearchApiHttp` | `keepAlive` | `boolean` | Keep the connection |
| `SearchApiHttp` | `lengthPattern` | `string` | Content length |
| `SearchApiHttp` | `maxBody` | `number` | Largest body |
| `SearchApiHttp` | `maxHead` | `number` | Largest head |
| `SearchApiHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `SearchApiHttp` | `pool` | `string` | Connection pool |
| `SearchApiHttp` | `poolUses` | `number` | Calls per pooled socket |
| `SearchApiHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `SearchApiHttp` | `recvBytes` | `number` | Read size |
| `SearchApiHttp` | `serverName` | `string` | Server name |
| `SearchApiHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `SearchApiHttp` | `statusLinePattern` | `string` | Status line |
| `SearchApiHttp` | `stepOwner` | `string` |  |
| `SearchApiHttp` | `streams` | `[string]` | Streams |
| `SearchApiHttp` | `targetPattern` | `string` | Target |
| `SearchApiHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `SearchApiHttp` | `tokenPattern` | `string` | Token |
| `SearchApiHttp` | `valuePattern` | `string` | Header value |
| `SearchApiTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `SearchApiTimeout` | `stepOwner` | `string` |  |
| `SearchApiTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `AgentWebSearchApi` | `callKeyPrefix` | `string` | Call key prefix |
| `AgentWebSearchApi` | `maxToolResultChars` | `number` | Longest answer |
| `AgentWebSearchApi` | `noResultsText` | `string` | No results |
| `AgentWebSearchApi` | `path` | `string` | Search path |
| `AgentWebSearchApi` | `queryParam` | `string` | Query parameter |
| `AgentWebSearchApi` | `resultsPath` | `[string]` | Results path |
| `AgentWebSearchApi` | `searchLabel` | `string` | Word for the search phrase |
| `AgentWebSearchApi` | `snippetField` | `string` | Snippet field |
| `AgentWebSearchApi` | `titleField` | `string` | Title field |
| `AgentWebSearchApi` | `urlField` | `string` | Address field |

### `std-agent-web-tools`

the web-browsing tools an agent loop offers over a composed std-chrome tab. Each tool is a declared input std-agent-tool-loop dispatches; the atom reads the call id from the key the loop dispatches the input with and ends that call with TOOL_RESULT or TOOL_FAILED. Every page request of a call carries the key `agent:` followed by the call id, and an answer with another key is ignored. OPEN_PAGE { url } navigates the tab to an address whose start is one of the allowedSchemes knob, reads the page and answers its address, title, language and full text; the address is the one the page ended at, so a step can cite it, and the page stays open for FIND_IN_PAGE even when its text is over the limit. WEB_SEARCH { query } navigates to the searchUrl knob with the query as the queryParam parameter, reads the results page and answers the page address, its text and the page's links as `text → address` lines, so the model can open a result with OPEN_PAGE. FIND_IN_PAGE { query } answers the numbered lines of the open page that contain the query, ignoring case. LIST_LINKS answers the open page's links and buttons as `[index] text → address`, marking each one whose text or address matches a stopPatterns pattern as blocked. CLICK_LINK { index } and DOWNLOAD { index } act only on an index the last LIST_LINKS answered for the current page and refuse a blocked one; a new page clears the list. CLICK_LINK answers the address and title it led to. DOWNLOAD saves the file behind the link, refuses one saved outside the rootDir workspace, hashes it with SHA-256 and answers its workspace path, address, size and hash; with recordDownloads on it first asks the composer to record it (WEB_DOWNLOAD_RECORD) and answers only once the composer confirms (WEB_DOWNLOAD_RECORDED) or reports the record failed (WEB_DOWNLOAD_RECORD_FAILED). An address that is not allowed, an empty query, a failed navigation or read, and an answer longer than maxToolResultChars end the call with TOOL_FAILED naming the reason; nothing is truncated. No tool types into a field or submits a form. A composing app wires the page events to a std-chrome instance and declares its exec and net grants; the atom reads the workspace (fs) only for DOWNLOAD.

```clojure
uses AgentWebTools from "std/behaviors/std-agent-web-tools"
```

Entity: `AgentWebCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentWebTools` | `OPEN_PAGE`, `WEB_SEARCH`, `FIND_IN_PAGE`, `LIST_LINKS`, `CLICK_LINK`, `DOWNLOAD`, `PAGE_LOADED`, `PAGE_FAILED`, `PAGE_CLICKED`, `PAGE_TEXT_READ`, `PAGE_LINKS_READ`, `PAGE_DOWNLOADED`, `DL_ROOT`, `DL_FAILED`, `DL_READ`, `WEB_DOWNLOAD_RECORDED`, `WEB_DOWNLOAD_RECORD_FAILED` | `TOOL_RESULT`, `TOOL_FAILED`, `PAGE_NAVIGATE`, `PAGE_TEXT`, `PAGE_LINKS`, `PAGE_CLICK`, `PAGE_DOWNLOAD`, `WEB_DOWNLOAD_RECORD`, `DL_ROOT`, `DL_READ`, `DL_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentWebTools` | `allowedSchemes` | `[string]` | Allowed address starts |
| `AgentWebTools` | `callKeyPrefix` | `string` | Call key prefix |
| `AgentWebTools` | `languageLabel` | `string` | Word for the language |
| `AgentWebTools` | `linksLabel` | `string` | Word for the links |
| `AgentWebTools` | `maxToolResultChars` | `number` | Longest answer |
| `AgentWebTools` | `queryParam` | `string` | Query parameter |
| `AgentWebTools` | `recordDownloads` | `boolean` | Record downloads |
| `AgentWebTools` | `rootDir` | `string` | Workspace root |
| `AgentWebTools` | `searchLabel` | `string` | Word for the search phrase |
| `AgentWebTools` | `searchUrl` | `string` | Search page |
| `AgentWebTools` | `stopPatterns` | `[string]` | Stop list |
| `AgentWebTools` | `titleLabel` | `string` | Word for the title |
| `AgentWebTools` | `urlLabel` | `string` | Word for the address |

### `std-agent-workflow`

one business process as declared data, run step by step by an agent through a composed std-agent-coordinator. The knobs name the process (name, instructions), the fields a run asks for (inputFields, each with a name, a label and whether it is required) and the ordered steps: each step has a title, its instructions, the configured tools it may use (event addresses and entity names of the coordinator's tools; an empty list is a step that only reasons and writes its result), and whether a person must approve its result before the run goes on. WORKFLOW_RUN { runId, input } refuses a workflow with no steps and a run whose required field is missing (WORKFLOW_FAILED, index -1, naming the fields), otherwise stores a WorkflowRun row and emits TASK_START { taskId = runId, task, steps } for the coordinator: the task is the name, the instructions and the input, and the steps are the declared ones, each limited to its tools, the step after an approval step held. The plan is never a model's. A run may carry the workflow itself, WORKFLOW_RUN { runId, input, workflow: { id, name, instructions, steps } }: a composer that keeps workflows as rows runs the carried one in place of the configured one, under the same checks, and the run row keeps its id (workflowId). A step that runs after an approval is told so: the approvedNote knob is put before its instruction. The coordinator's TASK_PROGRESS is reported as WORKFLOW_STEP { runId, index, total, title, status started | done }. When the coordinator stops before a held step (TASK_HELD), the run waits in awaitingApproval and emits WORKFLOW_APPROVAL_NEEDED { runId, index, title, result } for the step before; WORKFLOW_APPROVED { runId } releases the held step (TASK_RELEASE, then TASK_START again once TASK_RELEASED answers) and WORKFLOW_DENIED { runId, reason } ends the run denied (WORKFLOW_FAILED with the step's index and `denied:` and the reason). A last step marked approval waits the same way on the coordinator's answer before the run is done. TASK_DONE ends the run with WORKFLOW_DONE { runId, answer }; TASK_FAILED with WORKFLOW_FAILED { runId, index, error }. WORKFLOW_CANCEL { runId } ends the run cancelled; the coordinator finishes the step it is on and its later answers are ignored. One run at a time: a WORKFLOW_RUN while another runs or waits is refused by name, never queued. The WorkflowRun row keeps the run's status, input, step, answer and error. Headless: the composer wires TASK_START and TASK_RELEASE to its coordinator and the coordinator's TASK_PROGRESS, TASK_HELD, TASK_RELEASED, TASK_DONE and TASK_FAILED back (TaskProgress, TaskHeld, TaskReleased, TaskDone, TaskFailed), gives the coordinator the tools the steps name, and decides who may approve (std-approval-gate); a workflow is composed into the program whose records it works on, so its tools are that program's own declared inputs.

```clojure
uses AgentWorkflow from "std/behaviors/std-agent-workflow"
```

Entity: `WorkflowView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AgentWorkflow` | `WORKFLOW_RUN`, `WORKFLOW_APPROVED`, `WORKFLOW_DENIED`, `WORKFLOW_CANCEL`, `RunCancelled`, `RunSaved`, `RunSaveFailed`, `TaskProgress`, `TaskHeld`, `TaskReleased`, `TaskDone`, `TaskFailed` | `TASK_START`, `TASK_RELEASE`, `WORKFLOW_STEP`, `WORKFLOW_APPROVAL_NEEDED`, `WORKFLOW_DONE`, `WORKFLOW_FAILED`, `TASK_CANCEL`, `WORKFLOW_CANCELLED`, `WORKFLOW_ROW_FAILED`, `RunSaved`, `RunCancelled`, `RunSaveFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AgentWorkflow` | `approvedNote` | `string` | What is a step told after an approval? |
| `AgentWorkflow` | `inputFields` | `[WorkflowField]` | What does a run need to be told? |
| `AgentWorkflow` | `instructions` | `string` | What is the process? |
| `AgentWorkflow` | `name` | `string` | What is this workflow called? |
| `AgentWorkflow` | `stepOwner` | `string` |  |
| `AgentWorkflow` | `steps` | `[WorkflowStep]` | The steps, in order |

### `std-agent-workflow-desk`

the page a person runs a std-agent-workflow on. It lists the workflow's steps in order, each marked done, working, waiting for the person or not yet reached, and under them the run band: a field to describe the case, then the step the agent is on with Stop, then the result a stop waits on with Approve and Do not approve, then the answer or why the run ended. The page sends RUN_START with what the person wrote, RUN_APPROVE, RUN_DENY and RUN_CANCEL, and DESK_OPENED when it opens; it follows the run from WORKFLOW_STEP, WORKFLOW_APPROVAL_NEEDED, WORKFLOW_DONE and WORKFLOW_FAILED. A gate between the page and the workflow may answer RUN_REFUSED (empty, busy or quota), RUNS_LEFT (shown when showLeft is on) and RUN_ACTIVITY (which of the declared agents a step asked, and when it answered).

```clojure
uses AgentWorkflowDesk from "std/behaviors/std-agent-workflow-desk"
```

Entity: `WorkflowDesk` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WorkflowDeskPage` | `RUN_ASKED`, `RUNS_LEFT`, `RUN_REFUSED`, `StepMoved`, `RUN_ACTIVITY`, `ApprovalNeeded`, `CANCEL_CLICKED`, `RunDone`, `RunFailed`, `APPROVE_CLICKED`, `DENY_CLICKED`, `AGAIN_CLICKED` | `RUN_START`, `RUN_APPROVE`, `RUN_DENY`, `RUN_CANCEL`, `DESK_OPENED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WorkflowDeskPage` | `agents` | `[WorkflowDeskAgent]` | The agents the steps ask |
| `WorkflowDeskPage` | `instructions` | `string` | What the work is |
| `WorkflowDeskPage` | `name` | `string` | Workflow name |
| `WorkflowDeskPage` | `placeholder` | `string` | Case field hint |
| `WorkflowDeskPage` | `showLeft` | `boolean` | Show the runs left today |
| `WorkflowDeskPage` | `steps` | `[WorkflowStep]` | The steps |
| `WorkflowDeskPage` | `view` | `render-ui` | Desk view |

### `std-behavior-cache`

the ready-made behaviors an agent may reuse instead of writing a program from scratch, declared by the composer and never by the agent. The cache is the `scope` registry folders (`<prefix>/<topic>[/<tier>]` of any installed package: std, a company's own behaviors, a third party's, or the app's own folder; a loose folder that no package declares with an `orb` field is not addressable), narrowed by `include` (when non-empty, only these behavior names) and `exclude`. CACHE_LIST { key } lists the cache with behavior/catalog and answers CACHE_LISTED { key, rows } (behavior, level as the catalog gives it — atom, molecule, organism —, description, capabilities), or CACHE_LIST_FAILED { key, error } when the folders cannot be listed or an `include` name is not in them. CACHE_DESCRIBE { key, behavior } reads one cached behavior's knobs with behavior/describe and answers CACHE_DESCRIBED { key, behavior, knobs, traits } (its app-level knobs and each trait's knobs); a behavior outside the cache is refused (CACHE_DESCRIBE_FAILED). CACHE_RECORD { key, rows } appends one JSON line per reuse outcome (behavior, role, request, file, outcome code and status, model and tool calls, tokens, time) to the `statsFile` log under the working directory and answers CACHE_RECORDED { key, rows } (0 rows when the log is off), or CACHE_RECORD_FAILED { key, error }. One ask runs at a time; one asked while another runs is refused under its own key.

```clojure
uses BehaviorCache from "std/behaviors/std-behavior-cache"
```

Entity: `BehaviorCacheAsk` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BehaviorCache` | `CACHE_LIST`, `CACHE_DESCRIBE`, `CACHE_RECORD`, `CACHE_UNCATALOGED`, `CACHE_CATALOGED`, `CACHE_APPENDED`, `CACHE_UNAPPENDED`, `CACHE_UNREAD`, `CACHE_READ` | `CACHE_LISTED`, `CACHE_LIST_FAILED`, `CACHE_DESCRIBED`, `CACHE_RECORDED`, `CACHE_RECORD_FAILED`, `CACHE_DESCRIBE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BehaviorCache` | `exclude` | `[string]` | Never these |
| `BehaviorCache` | `include` | `[string]` | Only these |
| `BehaviorCache` | `scope` | `[string]` | Where the cache looks |
| `BehaviorCache` | `statsFile` | `string` | Outcome log |

### `std-workflow-definition`

one workflow held as declared data and told to whoever asks. The knobs name the workflow (key, name), say in one sentence what it is for (summary) and how it is done (instructions), which roles it suits (audience; empty means everyone), the fields a run asks for (inputFields, each with a name, a label and whether it is required) and the ordered steps (each with a title, its instructions, the reach words it needs, whether a person approves its result, and a kind: agent or approval). In a definition a step's `tools` holds reach words (documents, mail, files, web) that the composer maps to its own tools; the composer's std-agent-workflow runs the steps, this atom only holds them. DEFINITION_ASK { requestId } is answered with WORKFLOW_DEFINED { requestId, key, name, summary, instructions, audience, inputFields, steps }, the whole definition as one flat payload, so a catalog, a picker or a runner can list the workflows it composes and start one with WORKFLOW_RUN. Headless: no page, no store, no state beyond answering.

```clojure
uses WorkflowDefinition from "std/behaviors/std-workflow-definition"
```

Entity: `WorkflowDefinitionView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WorkflowDefinition` | `DEFINITION_ASK` | `WORKFLOW_DEFINED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WorkflowDefinition` | `audience` | `[string]` | Which roles does it suit? |
| `WorkflowDefinition` | `inputFields` | `[WorkflowField]` | What does a run need to be told? |
| `WorkflowDefinition` | `instructions` | `string` | What is the process? |
| `WorkflowDefinition` | `key` | `string` | What is the workflow's stable id? |
| `WorkflowDefinition` | `name` | `string` | What is this workflow called? |
| `WorkflowDefinition` | `steps` | `[WorkflowStep]` | The steps, in order |
| `WorkflowDefinition` | `summary` | `string` | What is it for, in one sentence? |

---

← [AVL](../../reference/behaviors/ui-avl.md) · [Networking](../../reference/behaviors/net.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/agent)
