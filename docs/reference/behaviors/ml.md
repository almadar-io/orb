<!-- Generated from the Orb site docs (/docs/reference/behaviors/ml) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Machine learning

27 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-catalog-vectors`

the ONE std flow that owns catalog rows with vectors, whole in one orbital: the controller, the texts, the sources, the resolver with its stores and writers and its five embedding provider clients, so a composer aliases the orbital and wires one ask and two answers. Its page is a route, not boot, so each viewer's ask is answered in that viewer's own session (a boot-only trait is program-wide and would answer in the program session, where the asking viewer's traits do not hear it); CatalogVectorsStatus is the small page trait that says what was read. CATALOG_VECTORS_ASK { paths, exposure, traits } lists the installed behaviors under the registry folders with the facts their embedding texts read (`behavior/catalog` with texts: true), builds each row's organism and capability texts (std-behavior-texts), reads where the vectors live and which embedding provider is configured (std-vector-sources), and resolves every text package snapshot first, then the user store, then the configured provider for what no store holds (std-vector-resolve, which writes what it embeds back to the user store), then answers CATALOG_VECTORS_ROWS { rows, model }; CATALOG_VECTORS_SEARCH { paths, exposure, traits, query, take, minScore?, skipTopics? } runs the same flow over the listed rows whose topic is not in skipTopics with the query embedded beside the rows' texts and answers CATALOG_VECTORS_RANKED { rows, query, model }, the best `take` rows by cosine similarity of their description vector to the query, best first, each with its score, those under minScore dropped (the one ranking by meaning in std): each row with its `vectors` keyed `description` and, when the behavior declares capabilities, `capabilities`. A host never attaches vectors to a catalog row, so a consumer that ranks by meaning (a search, a retrieval ladder, a scope listing) asks this atom and never reads `vectors` off a plain `behavior/catalog` answer. Nothing is answered empty: a row whose description has no vector, a package that cannot be read, no vector in any store with no provider configured, or a provider failure answers CATALOG_VECTORS_REFUSED { code, detail }, and the consumer shows it. The provider call is std-llm over std-http-request and std-http-client; a keyed provider's key rides the HttpClient credential knobs, which the host fills into the os/send at the boundary. The composer declares the same fs, env, exec and net grants as this app.

```clojure
uses CatalogVectors from "std/behaviors/std-catalog-vectors"
```

Entity: `CatalogVectorsRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CvTexts` | `BUILD_ENTRY_TEXTS`, `BUILD_KNOB_TEXTS` | `ENTRY_TEXTS_BUILT`, `KNOB_TEXTS_BUILT`, `KNOB_TEXTS_REFUSED` |
| `CvSources` | `SOURCES`, `USER_STORE_NEEDED`, `SRC_USER_READ`, `SRC_USER_ABSENT`, `SRC_SECRET`, `SRC_FAILED`, `SRC_ENV`, `SRC_NEXT`, `SRC_PLACE`, `SRC_SNAPSHOT_READ`, `SRC_SNAPSHOT_ABSENT` | `SRC_ENV`, `SRC_NEXT`, `SRC_PLACE`, `SOURCES_READY`, `USER_STORE_READ`, `SOURCES_REFUSED` |
| `CvResolve` | `RESOLVE`, `FINISHED`, `USER_STORE_READ`, `VECTOR_RESOLVED`, `MISSES_COMPUTED`, `VECTOR_REFUSED`, `EMBED_BATCH`, `LLM_EMBED_RESULT`, `LLM_FAILED`, `VECTOR_WRITTEN`, `VECTOR_WRITE_REFUSED` | `USER_STORE_NEEDED`, `VECTOR_LOOKUP_MANY`, `EMBED_BATCH`, `LLM_EMBED_ORS`, `LLM_EMBED_ORO`, `LLM_EMBED_OAS`, `LLM_EMBED_OAO`, `LLM_EMBED_LM`, `LLM_EMBED_LMAT`, `VECTOR_WRITE`, `MISSES_COMPUTED`, `FINISHED`, `VECTORS_ANSWERED`, `VECTORS_EMBEDDED`, `VECTORS_REFUSED` |
| `CvStore` | `VECTOR_LOOKUP`, `VECTOR_LOOKUP_MANY`, `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6_DONE`, `SIG6_REFUSED` | `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6`, `VECTOR_FOUND`, `VECTOR_MISSED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED` |
| `CvWrite` | `VECTOR_WRITE`, `QUANTIZED`, `QUANTIZE_REFUSED`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `LOCK_FAILED`, `FD_CLOSED`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `KILL_SPAWNED`, `KILL_EXITED`, `KILL_SPAWN_FAILED`, `LOCK_STALE`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_RETRY`, `ELAPSED`, `STORE_READ`, `STORE_READ_FAILED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `TMP_WRITTEN`, `WRITE_FAILED`, `RENAMED`, `LOCK_REMOVED` | `QUANTIZE`, `VECTOR_LOOKUP_MANY`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `LOCK_RETRY`, `LOCK_STALE`, `KILL_SPAWNED`, `KILL_SPAWN_FAILED`, `KILL_EXITED`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_WAIT`, `LOCK_FAILED`, `FD_CLOSED`, `STORE_READ`, `STORE_READ_FAILED`, `TMP_WRITTEN`, `RENAMED`, `WRITE_FAILED`, `LOCK_REMOVED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `VECTOR_WRITTEN`, `VECTOR_WRITE_REFUSED` |
| `CvQuantize` | `QUANTIZE`, `F32_ENCODED`, `F32_REFUSED`, `SIG6_DONE`, `SIG6_REFUSED` | `F32_ENCODE`, `SIG6`, `QUANTIZED`, `QUANTIZE_REFUSED` |
| `CvF32` | `F32_ENCODE`, `F32_DONE` | `F32_DONE`, `F32_ENCODED`, `F32_REFUSED` |
| `CvSig6` | `SIG6`, `BIGCMP_ANSWERED`, `F32_ENCODED`, `F32_REFUSED` | `BIGCMP_BATCH`, `F32_ENCODE`, `SIG6_DONE`, `SIG6_REFUSED` |
| `CvBigCmp` | `BIGCMP_BATCH`, `BIGCMP_DONE` | `BIGCMP_DONE`, `BIGCMP_ANSWERED` |
| `CvDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLlmOrShared` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_ORS`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOrOwn` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_ORO`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOaShared` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_OAS`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOaOwn` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_OAO`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmLm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_LM`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmLmAt` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_LMAT`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveOrSharedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_ORS`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrSharedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOrSharedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOrOwnWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_ORO`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrOwnRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOrOwnHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOaSharedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_OAS`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaSharedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOaSharedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOaOwnWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_OAO`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaOwnRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOaOwnHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveLmWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_LM`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmAtWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_LMAT`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveLmAtRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveLmHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveLmAtHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CatalogVectors` | `CATALOG_VECTORS_AGAIN`, `CATALOG_VECTORS_ASK`, `CATALOG_VECTORS_SEARCH`, `CV_LISTED`, `CV_FAILED`, `ENTRY_TEXTS_BUILT`, `CV_PACKAGES`, `SOURCES_READY`, `SOURCES_REFUSED`, `VECTORS_REFUSED`, `VECTORS_ANSWERED` | `CV_ENTRY_TEXTS`, `CV_SOURCES`, `CV_RESOLVE`, `CATALOG_VECTORS_ROWS`, `CATALOG_VECTORS_RANKED`, `CATALOG_VECTORS_REFUSED` |
| `CatalogVectorsStatus` | `StatusRows`, `STATUS_AGAIN`, `StatusRefused` | `STATUS_READ_AGAIN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CvResolve` | `maxTextChars` | `number` | Longest text sent whole |
| `CvWrite` | `epoch` | `datetime` | Epoch |
| `CvDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveLlmOrShared` | `basePath` | `string` | Chat base path |
| `ResolveLlmOrShared` | `cache` | `boolean` | Response cache |
| `ResolveLlmOrShared` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOrShared` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOrShared` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOrShared` | `contextTokens` | `number` | Context size |
| `ResolveLlmOrShared` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOrShared` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOrShared` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOrShared` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOrShared` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOrShared` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOrShared` | `model` | `string` | Default chat model |
| `ResolveLlmOrShared` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOrShared` | `provider` | `string` | Chat provider |
| `ResolveLlmOrShared` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOrShared` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOrShared` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOrShared` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOrShared` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOrShared` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOrShared` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOrShared` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOrOwn` | `basePath` | `string` | Chat base path |
| `ResolveLlmOrOwn` | `cache` | `boolean` | Response cache |
| `ResolveLlmOrOwn` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOrOwn` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOrOwn` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOrOwn` | `contextTokens` | `number` | Context size |
| `ResolveLlmOrOwn` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOrOwn` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOrOwn` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOrOwn` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOrOwn` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOrOwn` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOrOwn` | `model` | `string` | Default chat model |
| `ResolveLlmOrOwn` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOrOwn` | `provider` | `string` | Chat provider |
| `ResolveLlmOrOwn` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOrOwn` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOrOwn` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOrOwn` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOrOwn` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOrOwn` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOrOwn` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOrOwn` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOaShared` | `basePath` | `string` | Chat base path |
| `ResolveLlmOaShared` | `cache` | `boolean` | Response cache |
| `ResolveLlmOaShared` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOaShared` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOaShared` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOaShared` | `contextTokens` | `number` | Context size |
| `ResolveLlmOaShared` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOaShared` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOaShared` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOaShared` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOaShared` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOaShared` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOaShared` | `model` | `string` | Default chat model |
| `ResolveLlmOaShared` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOaShared` | `provider` | `string` | Chat provider |
| `ResolveLlmOaShared` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOaShared` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOaShared` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOaShared` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOaShared` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOaShared` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOaShared` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOaShared` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOaOwn` | `basePath` | `string` | Chat base path |
| `ResolveLlmOaOwn` | `cache` | `boolean` | Response cache |
| `ResolveLlmOaOwn` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOaOwn` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOaOwn` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOaOwn` | `contextTokens` | `number` | Context size |
| `ResolveLlmOaOwn` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOaOwn` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOaOwn` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOaOwn` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOaOwn` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOaOwn` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOaOwn` | `model` | `string` | Default chat model |
| `ResolveLlmOaOwn` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOaOwn` | `provider` | `string` | Chat provider |
| `ResolveLlmOaOwn` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOaOwn` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOaOwn` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOaOwn` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOaOwn` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOaOwn` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOaOwn` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOaOwn` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmLm` | `basePath` | `string` | Chat base path |
| `ResolveLlmLm` | `cache` | `boolean` | Response cache |
| `ResolveLlmLm` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmLm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmLm` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmLm` | `contextTokens` | `number` | Context size |
| `ResolveLlmLm` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmLm` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmLm` | `embedModel` | `string` | Embedding model |
| `ResolveLlmLm` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmLm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmLm` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmLm` | `model` | `string` | Default chat model |
| `ResolveLlmLm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmLm` | `provider` | `string` | Chat provider |
| `ResolveLlmLm` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmLm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmLm` | `providerSort` | `string` | Provider sort |
| `ResolveLlmLm` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmLm` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmLm` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmLm` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmLm` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmLmAt` | `basePath` | `string` | Chat base path |
| `ResolveLlmLmAt` | `cache` | `boolean` | Response cache |
| `ResolveLlmLmAt` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmLmAt` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmLmAt` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmLmAt` | `contextTokens` | `number` | Context size |
| `ResolveLlmLmAt` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmLmAt` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmLmAt` | `embedModel` | `string` | Embedding model |
| `ResolveLlmLmAt` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmLmAt` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmLmAt` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmLmAt` | `model` | `string` | Default chat model |
| `ResolveLlmLmAt` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmLmAt` | `provider` | `string` | Chat provider |
| `ResolveLlmLmAt` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmLmAt` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmLmAt` | `providerSort` | `string` | Provider sort |
| `ResolveLlmLmAt` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmLmAt` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmLmAt` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmLmAt` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmLmAt` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveOrSharedWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrSharedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOrSharedRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOrSharedRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOrSharedRequest` | `formType` | `string` | Form content type |
| `ResolveOrSharedRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOrSharedRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOrSharedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOrSharedRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOrSharedRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOrSharedRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOrSharedRequest` | `textType` | `string` | Text content type |
| `ResolveOrSharedRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOrSharedHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOrSharedHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOrSharedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOrSharedHttp` | `credential` | `secret` | Credential |
| `ResolveOrSharedHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOrSharedHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOrSharedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOrSharedHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOrSharedHttp` | `credentialName` | `string` | Credential name |
| `ResolveOrSharedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOrSharedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOrSharedHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOrSharedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOrSharedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOrSharedHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOrSharedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOrSharedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOrSharedHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOrSharedHttp` | `maxBody` | `number` | Largest body |
| `ResolveOrSharedHttp` | `maxHead` | `number` | Largest head |
| `ResolveOrSharedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOrSharedHttp` | `pool` | `string` | Connection pool |
| `ResolveOrSharedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOrSharedHttp` | `port` | `number` | Port |
| `ResolveOrSharedHttp` | `recvBytes` | `number` | Read size |
| `ResolveOrSharedHttp` | `serverName` | `string` | Server name |
| `ResolveOrSharedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOrSharedHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOrSharedHttp` | `streams` | `[string]` | Streams |
| `ResolveOrSharedHttp` | `targetPattern` | `string` | Target |
| `ResolveOrSharedHttp` | `tls` | `boolean` | TLS |
| `ResolveOrSharedHttp` | `tokenPattern` | `string` | Token |
| `ResolveOrSharedHttp` | `valuePattern` | `string` | Header value |
| `ResolveOrOwnWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrOwnRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOrOwnRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOrOwnRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOrOwnRequest` | `formType` | `string` | Form content type |
| `ResolveOrOwnRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOrOwnRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOrOwnRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOrOwnRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOrOwnRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOrOwnRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOrOwnRequest` | `textType` | `string` | Text content type |
| `ResolveOrOwnRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOrOwnHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOrOwnHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOrOwnHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOrOwnHttp` | `credential` | `secret` | Credential |
| `ResolveOrOwnHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOrOwnHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOrOwnHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOrOwnHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOrOwnHttp` | `credentialName` | `string` | Credential name |
| `ResolveOrOwnHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOrOwnHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOrOwnHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOrOwnHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOrOwnHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOrOwnHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOrOwnHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOrOwnHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOrOwnHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOrOwnHttp` | `maxBody` | `number` | Largest body |
| `ResolveOrOwnHttp` | `maxHead` | `number` | Largest head |
| `ResolveOrOwnHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOrOwnHttp` | `pool` | `string` | Connection pool |
| `ResolveOrOwnHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOrOwnHttp` | `port` | `number` | Port |
| `ResolveOrOwnHttp` | `recvBytes` | `number` | Read size |
| `ResolveOrOwnHttp` | `serverName` | `string` | Server name |
| `ResolveOrOwnHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOrOwnHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOrOwnHttp` | `streams` | `[string]` | Streams |
| `ResolveOrOwnHttp` | `targetPattern` | `string` | Target |
| `ResolveOrOwnHttp` | `tls` | `boolean` | TLS |
| `ResolveOrOwnHttp` | `tokenPattern` | `string` | Token |
| `ResolveOrOwnHttp` | `valuePattern` | `string` | Header value |
| `ResolveOaSharedWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaSharedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOaSharedRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOaSharedRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOaSharedRequest` | `formType` | `string` | Form content type |
| `ResolveOaSharedRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOaSharedRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOaSharedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOaSharedRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOaSharedRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOaSharedRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOaSharedRequest` | `textType` | `string` | Text content type |
| `ResolveOaSharedRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOaSharedHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOaSharedHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOaSharedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOaSharedHttp` | `credential` | `secret` | Credential |
| `ResolveOaSharedHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOaSharedHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOaSharedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOaSharedHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOaSharedHttp` | `credentialName` | `string` | Credential name |
| `ResolveOaSharedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOaSharedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOaSharedHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOaSharedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOaSharedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOaSharedHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOaSharedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOaSharedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOaSharedHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOaSharedHttp` | `maxBody` | `number` | Largest body |
| `ResolveOaSharedHttp` | `maxHead` | `number` | Largest head |
| `ResolveOaSharedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOaSharedHttp` | `pool` | `string` | Connection pool |
| `ResolveOaSharedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOaSharedHttp` | `port` | `number` | Port |
| `ResolveOaSharedHttp` | `recvBytes` | `number` | Read size |
| `ResolveOaSharedHttp` | `serverName` | `string` | Server name |
| `ResolveOaSharedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOaSharedHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOaSharedHttp` | `streams` | `[string]` | Streams |
| `ResolveOaSharedHttp` | `targetPattern` | `string` | Target |
| `ResolveOaSharedHttp` | `tls` | `boolean` | TLS |
| `ResolveOaSharedHttp` | `tokenPattern` | `string` | Token |
| `ResolveOaSharedHttp` | `valuePattern` | `string` | Header value |
| `ResolveOaOwnWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaOwnRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOaOwnRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOaOwnRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOaOwnRequest` | `formType` | `string` | Form content type |
| `ResolveOaOwnRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOaOwnRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOaOwnRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOaOwnRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOaOwnRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOaOwnRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOaOwnRequest` | `textType` | `string` | Text content type |
| `ResolveOaOwnRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOaOwnHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOaOwnHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOaOwnHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOaOwnHttp` | `credential` | `secret` | Credential |
| `ResolveOaOwnHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOaOwnHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOaOwnHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOaOwnHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOaOwnHttp` | `credentialName` | `string` | Credential name |
| `ResolveOaOwnHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOaOwnHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOaOwnHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOaOwnHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOaOwnHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOaOwnHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOaOwnHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOaOwnHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOaOwnHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOaOwnHttp` | `maxBody` | `number` | Largest body |
| `ResolveOaOwnHttp` | `maxHead` | `number` | Largest head |
| `ResolveOaOwnHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOaOwnHttp` | `pool` | `string` | Connection pool |
| `ResolveOaOwnHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOaOwnHttp` | `port` | `number` | Port |
| `ResolveOaOwnHttp` | `recvBytes` | `number` | Read size |
| `ResolveOaOwnHttp` | `serverName` | `string` | Server name |
| `ResolveOaOwnHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOaOwnHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOaOwnHttp` | `streams` | `[string]` | Streams |
| `ResolveOaOwnHttp` | `targetPattern` | `string` | Target |
| `ResolveOaOwnHttp` | `tls` | `boolean` | TLS |
| `ResolveOaOwnHttp` | `tokenPattern` | `string` | Token |
| `ResolveOaOwnHttp` | `valuePattern` | `string` | Header value |
| `ResolveLmWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmAtWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveLmRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveLmRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveLmRequest` | `formType` | `string` | Form content type |
| `ResolveLmRequest` | `hostEnv` | `string` | Host variable |
| `ResolveLmRequest` | `jsonType` | `string` | JSON content type |
| `ResolveLmRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveLmRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveLmRequest` | `paginations` | `[string]` | Paginations |
| `ResolveLmRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveLmRequest` | `textType` | `string` | Text content type |
| `ResolveLmRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveLmAtRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveLmAtRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveLmAtRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveLmAtRequest` | `formType` | `string` | Form content type |
| `ResolveLmAtRequest` | `hostEnv` | `string` | Host variable |
| `ResolveLmAtRequest` | `jsonType` | `string` | JSON content type |
| `ResolveLmAtRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveLmAtRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveLmAtRequest` | `paginations` | `[string]` | Paginations |
| `ResolveLmAtRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveLmAtRequest` | `textType` | `string` | Text content type |
| `ResolveLmAtRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveLmHttp` | `alpn` | `[string]` | ALPN |
| `ResolveLmHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveLmHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveLmHttp` | `credential` | `secret` | Credential |
| `ResolveLmHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveLmHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveLmHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveLmHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveLmHttp` | `credentialName` | `string` | Credential name |
| `ResolveLmHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveLmHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveLmHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveLmHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveLmHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveLmHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveLmHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveLmHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveLmHttp` | `lengthPattern` | `string` | Content length |
| `ResolveLmHttp` | `maxBody` | `number` | Largest body |
| `ResolveLmHttp` | `maxHead` | `number` | Largest head |
| `ResolveLmHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveLmHttp` | `pool` | `string` | Connection pool |
| `ResolveLmHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveLmHttp` | `port` | `number` | Port |
| `ResolveLmHttp` | `recvBytes` | `number` | Read size |
| `ResolveLmHttp` | `serverName` | `string` | Server name |
| `ResolveLmHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveLmHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveLmHttp` | `streams` | `[string]` | Streams |
| `ResolveLmHttp` | `targetPattern` | `string` | Target |
| `ResolveLmHttp` | `tls` | `boolean` | TLS |
| `ResolveLmHttp` | `tokenPattern` | `string` | Token |
| `ResolveLmHttp` | `valuePattern` | `string` | Header value |
| `ResolveLmAtHttp` | `alpn` | `[string]` | ALPN |
| `ResolveLmAtHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveLmAtHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveLmAtHttp` | `credential` | `secret` | Credential |
| `ResolveLmAtHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveLmAtHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveLmAtHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveLmAtHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveLmAtHttp` | `credentialName` | `string` | Credential name |
| `ResolveLmAtHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveLmAtHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveLmAtHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveLmAtHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveLmAtHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveLmAtHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveLmAtHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveLmAtHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveLmAtHttp` | `lengthPattern` | `string` | Content length |
| `ResolveLmAtHttp` | `maxBody` | `number` | Largest body |
| `ResolveLmAtHttp` | `maxHead` | `number` | Largest head |
| `ResolveLmAtHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveLmAtHttp` | `pool` | `string` | Connection pool |
| `ResolveLmAtHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveLmAtHttp` | `port` | `number` | Port |
| `ResolveLmAtHttp` | `recvBytes` | `number` | Read size |
| `ResolveLmAtHttp` | `serverName` | `string` | Server name |
| `ResolveLmAtHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveLmAtHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveLmAtHttp` | `streams` | `[string]` | Streams |
| `ResolveLmAtHttp` | `targetPattern` | `string` | Target |
| `ResolveLmAtHttp` | `tls` | `boolean` | TLS |
| `ResolveLmAtHttp` | `tokenPattern` | `string` | Token |
| `ResolveLmAtHttp` | `valuePattern` | `string` | Header value |

### `std-data-collector`

pure buffer-accumulation atom, parameterized for any ML domain. Collects data points into a buffer and fires BUFFER_READY with the full accumulated buffer once it reaches config.bufferSize, then resets for the next cycle. No ML compute, no model call — state machine + array operators only. Use ahead of a training loop, a batch inference call, or any downstream rung that needs a fixed-size window of accumulated observations.

```clojure
uses DataCollector from "std/behaviors/std-data-collector"
```

Entity: `DataPoint` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DataCollectorRun` | `COLLECT` | `BUFFER_READY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DataCollectorRun` | `bufferSize` | `int` | Buffer size |
| `DataCollectorRun` | `rowEntity` | `entity` | Entity of the points |

### `std-eval-harness`

golden set in, metrics report out, for LLM and RAG systems. EVAL_RUN scores each prediction against its golden case: retrieval metrics (recall@k, precision@k, hit@k, MRR, per case and aggregated; a case with no relevantIds is reported as not scored for retrieval), optional normalized exact match of answer against reference, and LLM-as-judge verdicts (pass or fail with a reason) per configured criterion, one sequential std-llm call per case per criterion. Judge calibration compares one criterion's verdicts with the human labels, and every judge pass rate carries a Beta credible interval so a small golden set shows its uncertainty. Predictions whose caseId is not in the golden set are listed as unmatchedPredictions, never dropped. Vocabulary, criteria and judge instructions live in config.

```clojure
uses EvalHarness from "std/behaviors/std-eval-harness"
```

Entity: `EvalRunView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `EvalLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `EvalChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `EvalChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `EvalChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `EvalChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `EvalChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `EvalRun` | `EVAL_CASES_LOADED`, `EVAL_RUN`, `JUDGE_RESULT`, `JUDGE_FAILED`, `JUDGE_RECORD`, `EVAL_FINALIZE` | `LLM_CLASSIFY`, `EVAL_CASE_JUDGED`, `EVAL_REPORTED`, `EVAL_FAILED`, `JUDGE_RECORD`, `EVAL_FINALIZE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `EvalLlm` | `basePath` | `string` | Chat base path |
| `EvalLlm` | `cache` | `boolean` | Response cache |
| `EvalLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `EvalLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `EvalLlm` | `contextReserve` | `number` | Room for the next call |
| `EvalLlm` | `contextTokens` | `number` | Context size |
| `EvalLlm` | `embedBasePath` | `string` | Embeddings base path |
| `EvalLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `EvalLlm` | `embedModel` | `string` | Embedding model |
| `EvalLlm` | `embedProvider` | `string` | Embedding provider |
| `EvalLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `EvalLlm` | `firstToolChoice` | `string` | First tool call |
| `EvalLlm` | `model` | `string` | Default chat model |
| `EvalLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `EvalLlm` | `provider` | `string` | Chat provider |
| `EvalLlm` | `providerOrder` | `[string]` | Provider order |
| `EvalLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `EvalLlm` | `providerSort` | `string` | Provider sort |
| `EvalLlm` | `reasoning` | `string` | Reasoning switch |
| `EvalLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `EvalLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `EvalLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `EvalLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `EvalChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `EvalChatRequest` | `bytesType` | `string` | Bytes content type |
| `EvalChatRequest` | `formEncoding` | `string` | Form encoding |
| `EvalChatRequest` | `formType` | `string` | Form content type |
| `EvalChatRequest` | `hostEnv` | `string` | Host variable |
| `EvalChatRequest` | `jsonType` | `string` | JSON content type |
| `EvalChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `EvalChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `EvalChatRequest` | `paginations` | `[string]` | Paginations |
| `EvalChatRequest` | `queryEncoding` | `string` | Query encoding |
| `EvalChatRequest` | `textType` | `string` | Text content type |
| `EvalChatRequest` | `timeoutMs` | `number` | Request timeout |
| `EvalChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `EvalChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `EvalChatHttp` | `alpn` | `[string]` | ALPN |
| `EvalChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `EvalChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `EvalChatHttp` | `credential` | `secret` | Credential |
| `EvalChatHttp` | `credentialEncode` | `string` | Credential encode |
| `EvalChatHttp` | `credentialHeader` | `string` | Credential header |
| `EvalChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `EvalChatHttp` | `credentialIn` | `string` | Credential placement |
| `EvalChatHttp` | `credentialName` | `string` | Credential name |
| `EvalChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `EvalChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `EvalChatHttp` | `credentialScope` | `string` | Credential scope |
| `EvalChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `EvalChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `EvalChatHttp` | `hexDigits` | `string` | Hex digits |
| `EvalChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `EvalChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `EvalChatHttp` | `lengthPattern` | `string` | Content length |
| `EvalChatHttp` | `maxBody` | `number` | Largest body |
| `EvalChatHttp` | `maxHead` | `number` | Largest head |
| `EvalChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `EvalChatHttp` | `pool` | `string` | Connection pool |
| `EvalChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `EvalChatHttp` | `port` | `number` | Port |
| `EvalChatHttp` | `recvBytes` | `number` | Read size |
| `EvalChatHttp` | `serverName` | `string` | Server name |
| `EvalChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `EvalChatHttp` | `statusLinePattern` | `string` | Status line |
| `EvalChatHttp` | `streams` | `[string]` | Streams |
| `EvalChatHttp` | `targetPattern` | `string` | Target |
| `EvalChatHttp` | `tls` | `boolean` | TLS |
| `EvalChatHttp` | `tokenPattern` | `string` | Token |
| `EvalChatHttp` | `valuePattern` | `string` | Header value |
| `EvalRun` | `calibrationCriterion` | `string` | Calibration criterion |
| `EvalRun` | `caseSensitive` | `boolean` | Case sensitive |
| `EvalRun` | `cases` | `[GoldenCase]` | Golden cases |
| `EvalRun` | `credibleMass` | `float` | Credible mass |
| `EvalRun` | `exactMatch` | `boolean` | Exact match |
| `EvalRun` | `judgeCriteria` | `[JudgeCriterion]` | Judge criteria |
| `EvalRun` | `judgeModel` | `string` | Judge model |
| `EvalRun` | `ks` | `[number]` | Cutoffs k |
| `EvalRun` | `priorAlpha` | `float` | Prior alpha |
| `EvalRun` | `priorBeta` | `float` | Prior beta |
| `EvalRun` | `sampleCount` | `int` | Posterior sample count |
| `EvalRun` | `showReport` | `boolean` | Show report |
| `EvalRun` | `trimWhitespace` | `boolean` | Trim whitespace |

### `std-graph-builder`

Graph construction atom — builds node/edge structures from an entity collection for downstream GNN pipelines; pure array/object transform, no ML compute.

```clojure
uses GraphBuilder from "std/behaviors/std-graph-builder"
```

Entity: `GraphSource` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GraphBuilderRun` | `BUILD_GRAPH`, `RESET` | `GRAPH_READY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GraphBuilderRun` | `directed` | `boolean` | Directed |
| `GraphBuilderRun` | `edgeField` | `string` | Edge field |
| `GraphBuilderRun` | `nodeFeatures` | `[string]` | Node features |
| `GraphBuilderRun` | `rowEntity` | `entity` | Entity of the rows |

### `std-grounded-answer`

the generation step of RAG, with citations. Asks the model through std-llm (LLM_GENERATE) to answer a question only from the supplied passages, citing each claim as [id], then reads the reply deterministically: every bracketed token is a cited id; citations are the ids that match a supplied passage, unknownCitations are bracketed ids that were not supplied, uncitedPassages are supplied ids never cited, and refused is true when the reply equals or starts with config.refusalText. More passages than config.maxPassages are refused with GROUNDED_FAILED, never silently dropped. The instructions, refusal text and passage limit are config; the prompt vocabulary is the caller's.

```clojure
uses GroundedAnswer from "std/behaviors/std-grounded-answer"
```

Entity: `GroundedAnswer` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GroundedLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `GroundedChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `GroundedChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `GroundedChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `GroundedChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `GroundedChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `GroundedRun` | `GROUNDED_ASK`, `GROUNDED_REPLY`, `GROUNDED_CALL_FAILED`, `RESET` | `LLM_GENERATE`, `GROUNDED_ANSWERED`, `GROUNDED_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GroundedLlm` | `basePath` | `string` | Chat base path |
| `GroundedLlm` | `cache` | `boolean` | Response cache |
| `GroundedLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `GroundedLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `GroundedLlm` | `contextReserve` | `number` | Room for the next call |
| `GroundedLlm` | `contextTokens` | `number` | Context size |
| `GroundedLlm` | `embedBasePath` | `string` | Embeddings base path |
| `GroundedLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `GroundedLlm` | `embedModel` | `string` | Embedding model |
| `GroundedLlm` | `embedProvider` | `string` | Embedding provider |
| `GroundedLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `GroundedLlm` | `firstToolChoice` | `string` | First tool call |
| `GroundedLlm` | `model` | `string` | Default chat model |
| `GroundedLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `GroundedLlm` | `provider` | `string` | Chat provider |
| `GroundedLlm` | `providerOrder` | `[string]` | Provider order |
| `GroundedLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `GroundedLlm` | `providerSort` | `string` | Provider sort |
| `GroundedLlm` | `reasoning` | `string` | Reasoning switch |
| `GroundedLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `GroundedLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `GroundedLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `GroundedLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `GroundedChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `GroundedChatRequest` | `bytesType` | `string` | Bytes content type |
| `GroundedChatRequest` | `formEncoding` | `string` | Form encoding |
| `GroundedChatRequest` | `formType` | `string` | Form content type |
| `GroundedChatRequest` | `hostEnv` | `string` | Host variable |
| `GroundedChatRequest` | `jsonType` | `string` | JSON content type |
| `GroundedChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `GroundedChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `GroundedChatRequest` | `paginations` | `[string]` | Paginations |
| `GroundedChatRequest` | `queryEncoding` | `string` | Query encoding |
| `GroundedChatRequest` | `textType` | `string` | Text content type |
| `GroundedChatRequest` | `timeoutMs` | `number` | Request timeout |
| `GroundedChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `GroundedChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `GroundedChatHttp` | `alpn` | `[string]` | ALPN |
| `GroundedChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `GroundedChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `GroundedChatHttp` | `credential` | `secret` | Credential |
| `GroundedChatHttp` | `credentialEncode` | `string` | Credential encode |
| `GroundedChatHttp` | `credentialHeader` | `string` | Credential header |
| `GroundedChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `GroundedChatHttp` | `credentialIn` | `string` | Credential placement |
| `GroundedChatHttp` | `credentialName` | `string` | Credential name |
| `GroundedChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `GroundedChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `GroundedChatHttp` | `credentialScope` | `string` | Credential scope |
| `GroundedChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `GroundedChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `GroundedChatHttp` | `hexDigits` | `string` | Hex digits |
| `GroundedChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `GroundedChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `GroundedChatHttp` | `lengthPattern` | `string` | Content length |
| `GroundedChatHttp` | `maxBody` | `number` | Largest body |
| `GroundedChatHttp` | `maxHead` | `number` | Largest head |
| `GroundedChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `GroundedChatHttp` | `pool` | `string` | Connection pool |
| `GroundedChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `GroundedChatHttp` | `port` | `number` | Port |
| `GroundedChatHttp` | `recvBytes` | `number` | Read size |
| `GroundedChatHttp` | `serverName` | `string` | Server name |
| `GroundedChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `GroundedChatHttp` | `statusLinePattern` | `string` | Status line |
| `GroundedChatHttp` | `streams` | `[string]` | Streams |
| `GroundedChatHttp` | `targetPattern` | `string` | Target |
| `GroundedChatHttp` | `tls` | `boolean` | TLS |
| `GroundedChatHttp` | `tokenPattern` | `string` | Token |
| `GroundedChatHttp` | `valuePattern` | `string` | Header value |
| `GroundedRun` | `instructions` | `string` | Instructions |
| `GroundedRun` | `maxPassages` | `int` | Max passages |
| `GroundedRun` | `maxTokens` | `number` | Max tokens |
| `GroundedRun` | `model` | `string` | Model |
| `GroundedRun` | `refusalText` | `string` | Refusal text |
| `GroundedRun` | `temperature` | `number` | Temperature |

### `std-ml-classify`

Generative rung (R5) — structured LLM verdict from a closed category set, through std-llm (LLM_CLASSIFY). Bottom of the fall-through: always answers or fails, never abstains.

```clojure
uses MlClassify from "std/behaviors/std-ml-classify"
```

Entity: `ClassifierVerdict` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ClassifyLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ClassifyChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ClassifyChatRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ClassifyChatRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ClassifyChatHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ClassifyChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ClassifyRun` | `CLASSIFY`, `CLASSIFIED_RAW`, `CLASSIFY_CALL_FAILED`, `RESET` | `LLM_CLASSIFY`, `CLASSIFIED`, `CLASSIFY_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ClassifyLlm` | `basePath` | `string` | Chat base path |
| `ClassifyLlm` | `cache` | `boolean` | Response cache |
| `ClassifyLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `ClassifyLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ClassifyLlm` | `contextReserve` | `number` | Room for the next call |
| `ClassifyLlm` | `contextTokens` | `number` | Context size |
| `ClassifyLlm` | `embedBasePath` | `string` | Embeddings base path |
| `ClassifyLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `ClassifyLlm` | `embedModel` | `string` | Embedding model |
| `ClassifyLlm` | `embedProvider` | `string` | Embedding provider |
| `ClassifyLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ClassifyLlm` | `firstToolChoice` | `string` | First tool call |
| `ClassifyLlm` | `model` | `string` | Default chat model |
| `ClassifyLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ClassifyLlm` | `provider` | `string` | Chat provider |
| `ClassifyLlm` | `providerOrder` | `[string]` | Provider order |
| `ClassifyLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ClassifyLlm` | `providerSort` | `string` | Provider sort |
| `ClassifyLlm` | `reasoning` | `string` | Reasoning switch |
| `ClassifyLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `ClassifyLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `ClassifyLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `ClassifyLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `ClassifyChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ClassifyChatRequest` | `bytesType` | `string` | Bytes content type |
| `ClassifyChatRequest` | `formEncoding` | `string` | Form encoding |
| `ClassifyChatRequest` | `formType` | `string` | Form content type |
| `ClassifyChatRequest` | `hostEnv` | `string` | Host variable |
| `ClassifyChatRequest` | `jsonType` | `string` | JSON content type |
| `ClassifyChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ClassifyChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `ClassifyChatRequest` | `paginations` | `[string]` | Paginations |
| `ClassifyChatRequest` | `queryEncoding` | `string` | Query encoding |
| `ClassifyChatRequest` | `textType` | `string` | Text content type |
| `ClassifyChatRequest` | `timeoutMs` | `number` | Request timeout |
| `ClassifyChatRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `ClassifyChatRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `ClassifyChatHttp` | `alpn` | `[string]` | ALPN |
| `ClassifyChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `ClassifyChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ClassifyChatHttp` | `credential` | `secret` | Credential |
| `ClassifyChatHttp` | `credentialEncode` | `string` | Credential encode |
| `ClassifyChatHttp` | `credentialHeader` | `string` | Credential header |
| `ClassifyChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ClassifyChatHttp` | `credentialIn` | `string` | Credential placement |
| `ClassifyChatHttp` | `credentialName` | `string` | Credential name |
| `ClassifyChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ClassifyChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ClassifyChatHttp` | `credentialScope` | `string` | Credential scope |
| `ClassifyChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ClassifyChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ClassifyChatHttp` | `hexDigits` | `string` | Hex digits |
| `ClassifyChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ClassifyChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ClassifyChatHttp` | `lengthPattern` | `string` | Content length |
| `ClassifyChatHttp` | `maxBody` | `number` | Largest body |
| `ClassifyChatHttp` | `maxHead` | `number` | Largest head |
| `ClassifyChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ClassifyChatHttp` | `pool` | `string` | Connection pool |
| `ClassifyChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ClassifyChatHttp` | `port` | `number` | Port |
| `ClassifyChatHttp` | `recvBytes` | `number` | Read size |
| `ClassifyChatHttp` | `serverName` | `string` | Server name |
| `ClassifyChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ClassifyChatHttp` | `statusLinePattern` | `string` | Status line |
| `ClassifyChatHttp` | `streams` | `[string]` | Streams |
| `ClassifyChatHttp` | `targetPattern` | `string` | Target |
| `ClassifyChatHttp` | `tls` | `boolean` | TLS |
| `ClassifyChatHttp` | `tokenPattern` | `string` | Token |
| `ClassifyChatHttp` | `valuePattern` | `string` | Header value |
| `ClassifyRun` | `categories` | `[string]` | Categories |
| `ClassifyRun` | `model` | `string` | Model |

### `std-ml-exact-check`

Rung R0 of the intelligence ladder — normalizes and compares a candidate value against a key value; abstains on no match.

```clojure
uses MlExactCheck from "std/behaviors/std-ml-exact-check"
```

Entity: `ExactCheck` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ExactCheckRun` | `CHECK`, `RESET` | `EXACT_MATCHED`, `EXACT_UNMATCHED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ExactCheckRun` | `caseSensitive` | `boolean` | Case sensitive |
| `ExactCheckRun` | `numericTolerance` | `float` | Numeric tolerance |
| `ExactCheckRun` | `trimWhitespace` | `boolean` | Trim whitespace |

### `std-ml-infer`

the learned rung (R4) of the intelligence ladder, and the seam between a .lolo circuit and a trained model deployed on masar (or off-the-shelf HuggingFace weights) reached through std-ml. Sends the caller-supplied input straight to std-ml (ML_INFER), then guards the raw output before it ever becomes an effect: validates it against the declared outputContract, clamps it into range, and only then decides. Emits INFERRED when the output satisfies the contract and confidence clears confidenceFloor — carrying the clamped output, confidence, and an empty violations list. Otherwise abstains with INFER_ABSTAINED, whose reason is one of: low confidence (contract satisfied but below floor, violations empty), contract violation (violations populated for diagnosis: a shape_mismatch when the contract shape's product is not the output length, and a range_violation for each output index outside its range), or unavailable (the inference call itself failed — a masar cold start or a down endpoint, never surfaced as a user-visible error). Use when a numeric or tensor-shaped model answer needs a licensed guard before becoming a decision — classification scores, regressions, embedding-derived predictions — and the next rung (R5 generative) should take over on any abstain.

```clojure
uses MlInfer from "std/behaviors/std-ml-infer"
```

Entity: `Inference` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `InferMl` | `ML_INFER`, `ML_REPLIED`, `ML_CALL_FAILED` | `ML_INFERRED`, `ML_INFER_FAILED`, `ML_HTTP_SEND` |
| `InferMlFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `InferenceRun` | `INFER`, `INFERRED_RAW`, `INFER_CALL_FAILED`, `RESET` | `ML_INFER`, `INFERRED`, `INFER_ABSTAINED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `InferMl` | `traitName` | `string` | Serving trait |
| `InferMlFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `InferMlFetch` | `framingHeaders` | `[string]` | Framing headers |
| `InferMlFetch` | `maxBody` | `number` | Largest body |
| `InferMlFetch` | `origin` | `url` | Origin |
| `InferMlFetch` | `recvBytes` | `number` | Read size |
| `InferMlFetch` | `streams` | `[string]` | Streams |
| `InferMlFetch` | `targetPattern` | `string` | Target |
| `InferMlFetch` | `timeoutMs` | `number` | Timeout |
| `InferMlFetch` | `tokenPattern` | `string` | Token |
| `InferMlFetch` | `valuePattern` | `string` | Header value |
| `InferenceRun` | `confidenceFloor` | `float` | Confidence floor |
| `InferenceRun` | `model` | `string` | Model reference |
| `InferenceRun` | `outputContract` | `OutputContract` | Output contract |

### `std-ml-label-capture`

records a labeled example (input, verdict, source rung, observed outcome) so that expensive top-rung answers become training data for a cheaper rung later. Generic: it knows nothing about grading or students. sampleRate gates what fraction of examples are kept (1 = capture all); sink tags which named destination the example is attributed to.

```clojure
uses MlLabelCapture from "std/behaviors/std-ml-label-capture"
```

Entity: `LabeledExample` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LabelCaptureListener` | `CAPTURE`, `LABEL_WRITE_FAILED` | `LABEL_CAPTURED`, `LABEL_CAPTURE_REJECTED`, `LABEL_WRITE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LabelCaptureListener` | `sampleRate` | `float` | Sample rate |
| `LabelCaptureListener` | `sink` | `string` | Label sink |

### `std-ml-ladder`

The two ends of an escalating decision chain — LadderEntry takes DECIDE and starts the first rung, LadderVerdictSink turns whichever rung answered (or the generative floor failing) into the one public DECIDED or DECISION_FAILED.

```clojure
uses MlLadder from "std/behaviors/std-ml-ladder"
```

Entity: `LadderRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LadderEntry` | `DECIDE`, `RESET` | `RUNGS_RESET`, `RUN_EXACT` |
| `LadderVerdictSink` | `FROM_EXACT`, `FROM_LOOKUP`, `FROM_SIMILARITY`, `FROM_INFER`, `FROM_CLASSIFY`, `FROM_CLASSIFY_FAILURE`, `RESET` | `DECIDED`, `DECISION_FAILED` |

### `std-ml-lookup`

Rung R1 of the intelligence ladder — finds the candidate value in a list of accepted values; abstains when nothing matches.

```clojure
uses MlLookup from "std/behaviors/std-ml-lookup"
```

Entity: `KeyLookup` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LookupRun` | `LOOKUP`, `RESET` | `KEY_HIT`, `KEY_MISS` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LookupRun` | `matchField` | `string` | Match field |
| `LookupRun` | `normalize` | `boolean` | Normalize |

### `std-ml-posterior`

the statistical rung (R2) of the intelligence ladder. Holds a Beta(alpha, beta) belief over an unknown success rate and updates it from boolean observations (OBSERVE) or rebuilds it from success and failure counts (OBSERVE_COUNTS) (Bayesian updating, knowledge tracing, Thompson-sampling prior). After each observation it draws samples from the posterior, computes a credible interval, and decides: MASTERY_REACHED when the mean clears the floor with a tight interval, REMEDIATION_NEEDED when the mean sits at or below the ceiling with the same confidence, or EVIDENCE_INSUFFICIENT — the abstain — when the interval is still too wide to trust. Use when a hand-tuned score needs to become a belief that can say 'not enough evidence yet' (mastery, skill, risk, preference, difficulty).

```clojure
uses MlPosterior from "std/behaviors/std-ml-posterior"
```

Entity: `Posterior` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PosteriorBelief` | `OBSERVE`, `OBSERVE_COUNTS`, `POSTERIOR_DECIDE` | `MASTERY_REACHED`, `REMEDIATION_NEEDED`, `EVIDENCE_INSUFFICIENT`, `POSTERIOR_DECIDE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PosteriorBelief` | `intervalWidthMax` | `float` | Max credible-interval width |
| `PosteriorBelief` | `masteryFloor` | `float` | Mastery floor |
| `PosteriorBelief` | `priorAlpha` | `float` | Prior alpha |
| `PosteriorBelief` | `priorBeta` | `float` | Prior beta |
| `PosteriorBelief` | `remediationCeiling` | `float` | Remediation ceiling |
| `PosteriorBelief` | `sampleCount` | `int` | Posterior sample count |

### `std-ml-similarity`

Retrieval rung (R3) — embed a candidate against references through std-llm (LLM_EMBED) and gate on cosine floor + margin; abstains when not confident. The gate is SimilarityGate, which SimilarityRun asks once the embeddings arrive: COMPARE_VECTORS { query, references } gates vectors a caller already holds (resolved through std-vector-resolve, so query and references share one model) without an embed call; each reference is a { key, vector }, a key may carry several vectors and scores its best, and keys rank against each other, so its SIMILARITY_MATCHED carries the winning key and its index among the distinct keys in first-seen order. floor and margin are SimilarityGate knobs.

```clojure
uses MlSimilarity from "std/behaviors/std-ml-similarity"
```

Entity: `SimilarityComparison` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SimilarityLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `SimEmbedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `SIM_EMBED_WAITED`, `TIMER_DUE`, `KEYED_DUE` |
| `SimEmbedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `SimEmbedRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `SimEmbedRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `SimEmbedHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `SimEmbedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `SimilarityRun` | `COMPARE`, `EMBEDDED`, `EMBED_FAILED`, `GATE_MATCHED`, `GATE_ABSTAINED`, `RESET` | `LLM_EMBED`, `SIM_GATE`, `SIMILARITY_MATCHED`, `SIMILARITY_ABSTAINED` |
| `SimilarityGate` | `COMPARE_VECTORS` | `SIMILARITY_MATCHED`, `SIMILARITY_ABSTAINED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SimilarityLlm` | `basePath` | `string` | Chat base path |
| `SimilarityLlm` | `cache` | `boolean` | Response cache |
| `SimilarityLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `SimilarityLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `SimilarityLlm` | `contextReserve` | `number` | Room for the next call |
| `SimilarityLlm` | `contextTokens` | `number` | Context size |
| `SimilarityLlm` | `embedBasePath` | `string` | Embeddings base path |
| `SimilarityLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `SimilarityLlm` | `embedModel` | `string` | Embedding model |
| `SimilarityLlm` | `embedProvider` | `string` | Embedding provider |
| `SimilarityLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `SimilarityLlm` | `firstToolChoice` | `string` | First tool call |
| `SimilarityLlm` | `model` | `string` | Default chat model |
| `SimilarityLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `SimilarityLlm` | `provider` | `string` | Chat provider |
| `SimilarityLlm` | `providerOrder` | `[string]` | Provider order |
| `SimilarityLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `SimilarityLlm` | `providerSort` | `string` | Provider sort |
| `SimilarityLlm` | `reasoning` | `string` | Reasoning switch |
| `SimilarityLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `SimilarityLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `SimilarityLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `SimilarityLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `SimEmbedWait` | `delayMs` | `number` | Delay (ms) |
| `SimEmbedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `SimEmbedRequest` | `bytesType` | `string` | Bytes content type |
| `SimEmbedRequest` | `formEncoding` | `string` | Form encoding |
| `SimEmbedRequest` | `formType` | `string` | Form content type |
| `SimEmbedRequest` | `hostEnv` | `string` | Host variable |
| `SimEmbedRequest` | `jsonType` | `string` | JSON content type |
| `SimEmbedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `SimEmbedRequest` | `nextMarkers` | `[string]` | Next markers |
| `SimEmbedRequest` | `paginations` | `[string]` | Paginations |
| `SimEmbedRequest` | `queryEncoding` | `string` | Query encoding |
| `SimEmbedRequest` | `textType` | `string` | Text content type |
| `SimEmbedRequest` | `timeoutMs` | `number` | Request timeout |
| `SimEmbedRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `SimEmbedRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `SimEmbedHttp` | `alpn` | `[string]` | ALPN |
| `SimEmbedHttp` | `bodyMethods` | `[string]` | Body methods |
| `SimEmbedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `SimEmbedHttp` | `credential` | `secret` | Credential |
| `SimEmbedHttp` | `credentialEncode` | `string` | Credential encode |
| `SimEmbedHttp` | `credentialHeader` | `string` | Credential header |
| `SimEmbedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `SimEmbedHttp` | `credentialIn` | `string` | Credential placement |
| `SimEmbedHttp` | `credentialName` | `string` | Credential name |
| `SimEmbedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `SimEmbedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `SimEmbedHttp` | `credentialScope` | `string` | Credential scope |
| `SimEmbedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `SimEmbedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `SimEmbedHttp` | `hexDigits` | `string` | Hex digits |
| `SimEmbedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `SimEmbedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `SimEmbedHttp` | `lengthPattern` | `string` | Content length |
| `SimEmbedHttp` | `maxBody` | `number` | Largest body |
| `SimEmbedHttp` | `maxHead` | `number` | Largest head |
| `SimEmbedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `SimEmbedHttp` | `pool` | `string` | Connection pool |
| `SimEmbedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `SimEmbedHttp` | `port` | `number` | Port |
| `SimEmbedHttp` | `recvBytes` | `number` | Read size |
| `SimEmbedHttp` | `serverName` | `string` | Server name |
| `SimEmbedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `SimEmbedHttp` | `statusLinePattern` | `string` | Status line |
| `SimEmbedHttp` | `streams` | `[string]` | Streams |
| `SimEmbedHttp` | `targetPattern` | `string` | Target |
| `SimEmbedHttp` | `tls` | `boolean` | TLS |
| `SimEmbedHttp` | `tokenPattern` | `string` | Token |
| `SimEmbedHttp` | `valuePattern` | `string` | Header value |
| `SimilarityGate` | `floor` | `float` | Match floor |
| `SimilarityGate` | `margin` | `float` | Match margin |

### `std-pose-fit`

fits a 3D model's landmarks to points seen in an image as a scaled orthographic pose (a rotation, one scale and an offset), the generic step under any construction drawing of a posed object. POSE_FIT { landmarks, minPoints, facing } takes landmarks, each a name, its model points (one, or two for a mirrored pair such as two eyes) and the points seen for it in image units (x right, y down; a landmark seen nowhere is skipped). A pair seen twice is tried in both orders and a pair seen once on either side, and the fit with the least error wins among those using at least minPoints correspondences whose model direction `facing`, when given, points at the viewer. Each fit is a least-squares affine map followed by the nearest scaled rotation. POSE_FITTED answers the pose so an image point is (scale * rx·P + offset.x, scale * ry·P + offset.y) for a model point P, with `toward` the model direction pointing at the viewer and rms the error in image units; POSE_FIT_FAILED answers when no fit qualifies. It holds no vocabulary: every name and model point comes from the call.

```clojure
uses PoseFit from "std/behaviors/std-pose-fit"
```

Entity: `PoseFitRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PoseFit` | `POSE_FIT` | `POSE_FITTED`, `POSE_FIT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PoseFit` | `minPoints` | `number` | Minimum points |
| `PoseFit` | `ridge` | `number` | Ridge |

### `std-text-chunker`

splits a document into retrieval chunks, the step before embedding in a RAG pipeline. Strategy fixed cuts every chunkSize characters, carrying overlap characters into the next chunk; sentence and paragraph cut the text after each configured delimiter and pack whole units into chunks of at most chunkSize characters, carrying overlap whole units into the next chunk (a single unit longer than chunkSize becomes its own chunk, and a chunk always takes at least one unit beyond the carried ones, so a carried run plus that unit may exceed chunkSize). A final chunk shorter than minChunkSize is merged into the chunk before it, so the merged chunk may exceed chunkSize; minChunkSize 0 keeps every tail. Empty text yields zero chunks, text no longer than chunkSize yields one, and an overlap that cannot advance (fixed: overlap >= chunkSize) is refused. Chunk ids are stable (docId#index) and start/end are character offsets into the text. Pure circuit logic: str/* and array/* operators only, no model call.

```clojure
uses TextChunker from "std/behaviors/std-text-chunker"
```

Entity: `ChunkedDocument` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ChunkerRun` | `CHUNK` | `CHUNKED`, `CHUNK_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ChunkerRun` | `chunkSize` | `int` | Chunk size |
| `ChunkerRun` | `minChunkSize` | `int` | Minimum chunk size |
| `ChunkerRun` | `overlap` | `int` | Overlap |
| `ChunkerRun` | `paragraphDelimiter` | `string` | Paragraph delimiter |
| `ChunkerRun` | `sentenceDelimiters` | `[string]` | Sentence delimiters |
| `ChunkerRun` | `strategy` | `string` | Strategy |

### `std-tokenizer`

a text-preprocessing atom for tokenization. Splits raw text into a token sequence using a configurable method (whitespace, character, or arbitrary delimiter), normalizes and truncates the sequence, then maps each token to a vocabulary id (falling back to unkId when the token is absent from config.vocab). Feeds downstream embedding or sequence-model atoms. Pure circuit logic: str/* and array/* operators only, no ML compute, no model call.

```clojure
uses Tokenizer from "std/behaviors/std-tokenizer"
```

Entity: `TokenSequence` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TokenizerRun` | `TOKENIZE`, `RESET` | `TOKENIZED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TokenizerRun` | `delimiter` | `string` | Delimiter |
| `TokenizerRun` | `endOfWord` | `string` | End-of-word marker |
| `TokenizerRun` | `lowercase` | `boolean` | Lowercase |
| `TokenizerRun` | `maxLength` | `int` | Max length |
| `TokenizerRun` | `merges` | `[[string]]` | BPE merges |
| `TokenizerRun` | `method` | `string` | Method |
| `TokenizerRun` | `trimWhitespace` | `boolean` | Trim whitespace |
| `TokenizerRun` | `unkId` | `number` | Unknown token id |
| `TokenizerRun` | `vocab` | `Map<string,number>` | Vocabulary |

### `std-transition-vectors`

a nearest-neighbour index of the transitions written in a set of .lolo roots, by meaning. TV_INDEX { roots, rebuild } loads the index from cachePath when it holds one for the same roots and rebuild is false; otherwise it lists every .lolo under the roots (absolute paths) with ripgrep (listArgs, so .gitignore and the spec, .orbital and locales folders are skipped), reads each file and outlines it with std-lolo-transitions, keeps one entry per transition { key: <path>#<pointer>, path, label: <trait>.<EVENT>, text: its source lines }, reports TV_PROGRESS { done, total } per file, writes the entries to cachePath, and resolves every entry's vector the way orb does (std-vector-sources, then the composer's std-vector-resolve over TV_RESOLVE: package snapshots, the user store, then the configured embedder, which writes what it embeds back to the user store). TV_INDEX_PACKAGES { rebuild, prefixes } does the same over the installed behavior packages (behavior/packages) whose prefix is in prefixes, each package root's behaviors/lolo. TV_READY { count, model } answers when every entry has its vector. TV_NEAREST { requestId, items: [{ key, path, text }] } resolves the items' vectors and answers TV_PEERS { requestId, results: [{ key, peers: [{ key, path, label, score }] }] }: per item the `peers` most similar entries by cosine, best first, never an entry of the item's own path. Asked before TV_READY or while another lookup runs, the latest lookup waits and runs after. A failure answers TV_REFUSED { code, detail }.

```clojure
uses TransitionVectors from "std/behaviors/std-transition-vectors"
```

Entity: `TransitionIndex` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TvList` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `TvOutline` | `TRANSITIONS_OF`, `LT_INSPECTED`, `LT_FAILED` | `TRANSITIONS`, `TRANSITIONS_FAILED` |
| `TvSources` | `SOURCES`, `USER_STORE_NEEDED`, `SRC_USER_READ`, `SRC_USER_ABSENT`, `SRC_SECRET`, `SRC_FAILED`, `SRC_ENV`, `SRC_NEXT`, `SRC_PLACE`, `SRC_SNAPSHOT_READ`, `SRC_SNAPSHOT_ABSENT` | `SRC_ENV`, `SRC_NEXT`, `SRC_PLACE`, `SOURCES_READY`, `USER_STORE_READ`, `SOURCES_REFUSED` |
| `TransitionVectors` | `TV_INDEX_PACKAGES`, `TV_PACKAGES`, `TV_PACKAGES_FAILED`, `TV_INDEX`, `TV_NEAREST`, `TV_CACHE_READ`, `TV_CACHE_MISSING`, `CLI_DONE`, `CLI_FAILED`, `TV_FILE_READ`, `TV_FILE_FAILED`, `TRANSITIONS`, `TRANSITIONS_FAILED`, `TV_STEP`, `TV_CACHE_WRITTEN`, `TV_CACHE_UNWRITTEN`, `SOURCES_READY`, `SOURCES_REFUSED`, `VECTORS_ANSWERED`, `VECTORS_REFUSED`, `TV_NEXT` | `TV_LIST`, `TV_OUTLINE`, `TV_SOURCES`, `TV_INDEX`, `TV_PACKAGES`, `TV_PACKAGES_FAILED`, `TV_STEP`, `TV_NEXT`, `TV_CACHE_READ`, `TV_CACHE_MISSING`, `TV_CACHE_WRITTEN`, `TV_CACHE_UNWRITTEN`, `TV_FILE_READ`, `TV_FILE_FAILED`, `TV_RESOLVE`, `TV_PROGRESS`, `TV_READY`, `TV_PEERS`, `TV_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TvList` | `binaryOutput` | `boolean` | Binary output |
| `TvList` | `commands` | `[std-cli::CliCommand]` | Commands |
| `TvList` | `cwd` | `string` | Working directory |
| `TvList` | `env` | `Map<string,string>` | Environment |
| `TvList` | `lines` | `boolean` | Line events |
| `TvList` | `passEnv` | `[string]` | Host variables passed through |
| `TvList` | `priority` | `string` | Scheduling priority |
| `TvList` | `stdio` | `string` | Standard streams |
| `TransitionVectors` | `cachePath` | `string` | Index cache |
| `TransitionVectors` | `listArgs` | `[string]` | Listing arguments |
| `TransitionVectors` | `peers` | `number` | Peers per transition |

### `std-vector-match`

find which of a set of candidates a short text means. MATCH { query, candidates } takes the text and the candidates, each an id with the texts that describe it (a name, synonyms, a description); it reads where the vectors live and which embedding provider is configured (std-vector-sources), resolves the query and every candidate text in one batch the way orb does (std-vector-resolve: the user store first, then the provider, writing what it embeds back to the store, so a candidate text is embedded once and query and candidates share one model), and gates the query vector against the candidates' vectors with std-ml-similarity's SimilarityGate (COMPARE_VECTORS) (a candidate scores its best text; the best candidate must reach `floor` and lead the next one by `margin`). It answers MATCH_FOUND { query, id, score }, MATCH_ABSTAINED { query, reason } when no candidate is confident (below floor, thin margin, no candidates), or MATCH_FAILED { query, code, detail } when the vectors cannot be read or embedded. A MATCH that arrives while one is running is answered MATCH_FAILED { code: "VECTOR_MATCH_BUSY" }. The composer declares the same env, fs, net and exec grants as this app.

```clojure
uses VectorMatch from "std/behaviors/std-vector-match"
```

Entity: `VectorMatchRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MatchGate` | `COMPARE_VECTORS` | `SIMILARITY_MATCHED`, `SIMILARITY_ABSTAINED` |
| `MatchSources` | `SOURCES`, `USER_STORE_NEEDED`, `SRC_USER_READ`, `SRC_USER_ABSENT`, `SRC_SECRET`, `SRC_FAILED`, `SRC_ENV`, `SRC_NEXT`, `SRC_PLACE`, `SRC_SNAPSHOT_READ`, `SRC_SNAPSHOT_ABSENT` | `SRC_ENV`, `SRC_NEXT`, `SRC_PLACE`, `SOURCES_READY`, `USER_STORE_READ`, `SOURCES_REFUSED` |
| `ResolveStore` | `VECTOR_LOOKUP`, `VECTOR_LOOKUP_MANY`, `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6_DONE`, `SIG6_REFUSED` | `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6`, `VECTOR_FOUND`, `VECTOR_MISSED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED` |
| `ResolveWrite` | `VECTOR_WRITE`, `QUANTIZED`, `QUANTIZE_REFUSED`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `LOCK_FAILED`, `FD_CLOSED`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `KILL_SPAWNED`, `KILL_EXITED`, `KILL_SPAWN_FAILED`, `LOCK_STALE`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_RETRY`, `ELAPSED`, `STORE_READ`, `STORE_READ_FAILED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `TMP_WRITTEN`, `WRITE_FAILED`, `RENAMED`, `LOCK_REMOVED` | `QUANTIZE`, `VECTOR_LOOKUP_MANY`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `LOCK_RETRY`, `LOCK_STALE`, `KILL_SPAWNED`, `KILL_SPAWN_FAILED`, `KILL_EXITED`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_WAIT`, `LOCK_FAILED`, `FD_CLOSED`, `STORE_READ`, `STORE_READ_FAILED`, `TMP_WRITTEN`, `RENAMED`, `WRITE_FAILED`, `LOCK_REMOVED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `VECTOR_WRITTEN`, `VECTOR_WRITE_REFUSED` |
| `ResolveQuantize` | `QUANTIZE`, `F32_ENCODED`, `F32_REFUSED`, `SIG6_DONE`, `SIG6_REFUSED` | `F32_ENCODE`, `SIG6`, `QUANTIZED`, `QUANTIZE_REFUSED` |
| `ResolveF32` | `F32_ENCODE`, `F32_DONE` | `F32_DONE`, `F32_ENCODED`, `F32_REFUSED` |
| `ResolveSig6` | `SIG6`, `BIGCMP_ANSWERED`, `F32_ENCODED`, `F32_REFUSED` | `BIGCMP_BATCH`, `F32_ENCODE`, `SIG6_DONE`, `SIG6_REFUSED` |
| `ResolveBigCmp` | `BIGCMP_BATCH`, `BIGCMP_DONE` | `BIGCMP_DONE`, `BIGCMP_ANSWERED` |
| `ResolveDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLlmOrShared` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_ORS`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOrOwn` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_ORO`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOaShared` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_OAS`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOaOwn` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_OAO`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmLm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_LM`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmLmAt` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_LMAT`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveOrSharedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_ORS`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrSharedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOrSharedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOrOwnWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_ORO`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrOwnRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOrOwnHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOaSharedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_OAS`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaSharedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOaSharedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOaOwnWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_OAO`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaOwnRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOaOwnHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveLmWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_LM`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmAtWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_LMAT`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveLmAtRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveLmHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveLmAtHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `VectorResolve` | `RESOLVE`, `FINISHED`, `USER_STORE_READ`, `VECTOR_RESOLVED`, `MISSES_COMPUTED`, `VECTOR_REFUSED`, `EMBED_BATCH`, `LLM_EMBED_RESULT`, `LLM_FAILED`, `VECTOR_WRITTEN`, `VECTOR_WRITE_REFUSED` | `USER_STORE_NEEDED`, `VECTOR_LOOKUP_MANY`, `EMBED_BATCH`, `LLM_EMBED_ORS`, `LLM_EMBED_ORO`, `LLM_EMBED_OAS`, `LLM_EMBED_OAO`, `LLM_EMBED_LM`, `LLM_EMBED_LMAT`, `VECTOR_WRITE`, `MISSES_COMPUTED`, `FINISHED`, `VECTORS_ANSWERED`, `VECTORS_EMBEDDED`, `VECTORS_REFUSED` |
| `VectorMatch` | `MATCH`, `SOURCES_READY`, `SOURCES_REFUSED`, `VECTORS_ANSWERED`, `VECTORS_REFUSED`, `SIMILARITY_MATCHED`, `SIMILARITY_ABSTAINED` | `VM_SOURCES`, `VM_RESOLVE`, `VM_COMPARE`, `MATCH_FOUND`, `MATCH_ABSTAINED`, `MATCH_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MatchGate` | `floor` | `float` | Match floor |
| `MatchGate` | `margin` | `float` | Match margin |
| `ResolveWrite` | `epoch` | `datetime` | Epoch |
| `ResolveDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveLlmOrShared` | `basePath` | `string` | Chat base path |
| `ResolveLlmOrShared` | `cache` | `boolean` | Response cache |
| `ResolveLlmOrShared` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOrShared` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOrShared` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOrShared` | `contextTokens` | `number` | Context size |
| `ResolveLlmOrShared` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOrShared` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOrShared` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOrShared` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOrShared` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOrShared` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOrShared` | `model` | `string` | Default chat model |
| `ResolveLlmOrShared` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOrShared` | `provider` | `string` | Chat provider |
| `ResolveLlmOrShared` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOrShared` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOrShared` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOrShared` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOrShared` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOrShared` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOrShared` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOrShared` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOrOwn` | `basePath` | `string` | Chat base path |
| `ResolveLlmOrOwn` | `cache` | `boolean` | Response cache |
| `ResolveLlmOrOwn` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOrOwn` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOrOwn` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOrOwn` | `contextTokens` | `number` | Context size |
| `ResolveLlmOrOwn` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOrOwn` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOrOwn` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOrOwn` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOrOwn` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOrOwn` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOrOwn` | `model` | `string` | Default chat model |
| `ResolveLlmOrOwn` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOrOwn` | `provider` | `string` | Chat provider |
| `ResolveLlmOrOwn` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOrOwn` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOrOwn` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOrOwn` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOrOwn` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOrOwn` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOrOwn` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOrOwn` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOaShared` | `basePath` | `string` | Chat base path |
| `ResolveLlmOaShared` | `cache` | `boolean` | Response cache |
| `ResolveLlmOaShared` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOaShared` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOaShared` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOaShared` | `contextTokens` | `number` | Context size |
| `ResolveLlmOaShared` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOaShared` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOaShared` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOaShared` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOaShared` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOaShared` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOaShared` | `model` | `string` | Default chat model |
| `ResolveLlmOaShared` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOaShared` | `provider` | `string` | Chat provider |
| `ResolveLlmOaShared` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOaShared` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOaShared` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOaShared` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOaShared` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOaShared` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOaShared` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOaShared` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOaOwn` | `basePath` | `string` | Chat base path |
| `ResolveLlmOaOwn` | `cache` | `boolean` | Response cache |
| `ResolveLlmOaOwn` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOaOwn` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOaOwn` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOaOwn` | `contextTokens` | `number` | Context size |
| `ResolveLlmOaOwn` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOaOwn` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOaOwn` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOaOwn` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOaOwn` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOaOwn` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOaOwn` | `model` | `string` | Default chat model |
| `ResolveLlmOaOwn` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOaOwn` | `provider` | `string` | Chat provider |
| `ResolveLlmOaOwn` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOaOwn` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOaOwn` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOaOwn` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOaOwn` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOaOwn` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOaOwn` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOaOwn` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmLm` | `basePath` | `string` | Chat base path |
| `ResolveLlmLm` | `cache` | `boolean` | Response cache |
| `ResolveLlmLm` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmLm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmLm` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmLm` | `contextTokens` | `number` | Context size |
| `ResolveLlmLm` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmLm` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmLm` | `embedModel` | `string` | Embedding model |
| `ResolveLlmLm` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmLm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmLm` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmLm` | `model` | `string` | Default chat model |
| `ResolveLlmLm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmLm` | `provider` | `string` | Chat provider |
| `ResolveLlmLm` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmLm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmLm` | `providerSort` | `string` | Provider sort |
| `ResolveLlmLm` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmLm` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmLm` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmLm` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmLm` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmLmAt` | `basePath` | `string` | Chat base path |
| `ResolveLlmLmAt` | `cache` | `boolean` | Response cache |
| `ResolveLlmLmAt` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmLmAt` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmLmAt` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmLmAt` | `contextTokens` | `number` | Context size |
| `ResolveLlmLmAt` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmLmAt` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmLmAt` | `embedModel` | `string` | Embedding model |
| `ResolveLlmLmAt` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmLmAt` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmLmAt` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmLmAt` | `model` | `string` | Default chat model |
| `ResolveLlmLmAt` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmLmAt` | `provider` | `string` | Chat provider |
| `ResolveLlmLmAt` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmLmAt` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmLmAt` | `providerSort` | `string` | Provider sort |
| `ResolveLlmLmAt` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmLmAt` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmLmAt` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmLmAt` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmLmAt` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveOrSharedWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrSharedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOrSharedRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOrSharedRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOrSharedRequest` | `formType` | `string` | Form content type |
| `ResolveOrSharedRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOrSharedRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOrSharedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOrSharedRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOrSharedRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOrSharedRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOrSharedRequest` | `textType` | `string` | Text content type |
| `ResolveOrSharedRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOrSharedHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOrSharedHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOrSharedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOrSharedHttp` | `credential` | `secret` | Credential |
| `ResolveOrSharedHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOrSharedHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOrSharedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOrSharedHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOrSharedHttp` | `credentialName` | `string` | Credential name |
| `ResolveOrSharedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOrSharedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOrSharedHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOrSharedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOrSharedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOrSharedHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOrSharedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOrSharedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOrSharedHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOrSharedHttp` | `maxBody` | `number` | Largest body |
| `ResolveOrSharedHttp` | `maxHead` | `number` | Largest head |
| `ResolveOrSharedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOrSharedHttp` | `pool` | `string` | Connection pool |
| `ResolveOrSharedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOrSharedHttp` | `port` | `number` | Port |
| `ResolveOrSharedHttp` | `recvBytes` | `number` | Read size |
| `ResolveOrSharedHttp` | `serverName` | `string` | Server name |
| `ResolveOrSharedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOrSharedHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOrSharedHttp` | `streams` | `[string]` | Streams |
| `ResolveOrSharedHttp` | `targetPattern` | `string` | Target |
| `ResolveOrSharedHttp` | `tls` | `boolean` | TLS |
| `ResolveOrSharedHttp` | `tokenPattern` | `string` | Token |
| `ResolveOrSharedHttp` | `valuePattern` | `string` | Header value |
| `ResolveOrOwnWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrOwnRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOrOwnRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOrOwnRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOrOwnRequest` | `formType` | `string` | Form content type |
| `ResolveOrOwnRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOrOwnRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOrOwnRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOrOwnRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOrOwnRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOrOwnRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOrOwnRequest` | `textType` | `string` | Text content type |
| `ResolveOrOwnRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOrOwnHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOrOwnHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOrOwnHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOrOwnHttp` | `credential` | `secret` | Credential |
| `ResolveOrOwnHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOrOwnHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOrOwnHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOrOwnHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOrOwnHttp` | `credentialName` | `string` | Credential name |
| `ResolveOrOwnHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOrOwnHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOrOwnHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOrOwnHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOrOwnHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOrOwnHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOrOwnHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOrOwnHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOrOwnHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOrOwnHttp` | `maxBody` | `number` | Largest body |
| `ResolveOrOwnHttp` | `maxHead` | `number` | Largest head |
| `ResolveOrOwnHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOrOwnHttp` | `pool` | `string` | Connection pool |
| `ResolveOrOwnHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOrOwnHttp` | `port` | `number` | Port |
| `ResolveOrOwnHttp` | `recvBytes` | `number` | Read size |
| `ResolveOrOwnHttp` | `serverName` | `string` | Server name |
| `ResolveOrOwnHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOrOwnHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOrOwnHttp` | `streams` | `[string]` | Streams |
| `ResolveOrOwnHttp` | `targetPattern` | `string` | Target |
| `ResolveOrOwnHttp` | `tls` | `boolean` | TLS |
| `ResolveOrOwnHttp` | `tokenPattern` | `string` | Token |
| `ResolveOrOwnHttp` | `valuePattern` | `string` | Header value |
| `ResolveOaSharedWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaSharedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOaSharedRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOaSharedRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOaSharedRequest` | `formType` | `string` | Form content type |
| `ResolveOaSharedRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOaSharedRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOaSharedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOaSharedRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOaSharedRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOaSharedRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOaSharedRequest` | `textType` | `string` | Text content type |
| `ResolveOaSharedRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOaSharedHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOaSharedHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOaSharedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOaSharedHttp` | `credential` | `secret` | Credential |
| `ResolveOaSharedHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOaSharedHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOaSharedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOaSharedHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOaSharedHttp` | `credentialName` | `string` | Credential name |
| `ResolveOaSharedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOaSharedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOaSharedHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOaSharedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOaSharedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOaSharedHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOaSharedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOaSharedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOaSharedHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOaSharedHttp` | `maxBody` | `number` | Largest body |
| `ResolveOaSharedHttp` | `maxHead` | `number` | Largest head |
| `ResolveOaSharedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOaSharedHttp` | `pool` | `string` | Connection pool |
| `ResolveOaSharedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOaSharedHttp` | `port` | `number` | Port |
| `ResolveOaSharedHttp` | `recvBytes` | `number` | Read size |
| `ResolveOaSharedHttp` | `serverName` | `string` | Server name |
| `ResolveOaSharedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOaSharedHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOaSharedHttp` | `streams` | `[string]` | Streams |
| `ResolveOaSharedHttp` | `targetPattern` | `string` | Target |
| `ResolveOaSharedHttp` | `tls` | `boolean` | TLS |
| `ResolveOaSharedHttp` | `tokenPattern` | `string` | Token |
| `ResolveOaSharedHttp` | `valuePattern` | `string` | Header value |
| `ResolveOaOwnWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaOwnRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOaOwnRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOaOwnRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOaOwnRequest` | `formType` | `string` | Form content type |
| `ResolveOaOwnRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOaOwnRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOaOwnRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOaOwnRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOaOwnRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOaOwnRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOaOwnRequest` | `textType` | `string` | Text content type |
| `ResolveOaOwnRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOaOwnHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOaOwnHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOaOwnHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOaOwnHttp` | `credential` | `secret` | Credential |
| `ResolveOaOwnHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOaOwnHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOaOwnHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOaOwnHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOaOwnHttp` | `credentialName` | `string` | Credential name |
| `ResolveOaOwnHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOaOwnHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOaOwnHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOaOwnHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOaOwnHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOaOwnHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOaOwnHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOaOwnHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOaOwnHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOaOwnHttp` | `maxBody` | `number` | Largest body |
| `ResolveOaOwnHttp` | `maxHead` | `number` | Largest head |
| `ResolveOaOwnHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOaOwnHttp` | `pool` | `string` | Connection pool |
| `ResolveOaOwnHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOaOwnHttp` | `port` | `number` | Port |
| `ResolveOaOwnHttp` | `recvBytes` | `number` | Read size |
| `ResolveOaOwnHttp` | `serverName` | `string` | Server name |
| `ResolveOaOwnHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOaOwnHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOaOwnHttp` | `streams` | `[string]` | Streams |
| `ResolveOaOwnHttp` | `targetPattern` | `string` | Target |
| `ResolveOaOwnHttp` | `tls` | `boolean` | TLS |
| `ResolveOaOwnHttp` | `tokenPattern` | `string` | Token |
| `ResolveOaOwnHttp` | `valuePattern` | `string` | Header value |
| `ResolveLmWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmAtWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveLmRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveLmRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveLmRequest` | `formType` | `string` | Form content type |
| `ResolveLmRequest` | `hostEnv` | `string` | Host variable |
| `ResolveLmRequest` | `jsonType` | `string` | JSON content type |
| `ResolveLmRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveLmRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveLmRequest` | `paginations` | `[string]` | Paginations |
| `ResolveLmRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveLmRequest` | `textType` | `string` | Text content type |
| `ResolveLmRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveLmAtRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveLmAtRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveLmAtRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveLmAtRequest` | `formType` | `string` | Form content type |
| `ResolveLmAtRequest` | `hostEnv` | `string` | Host variable |
| `ResolveLmAtRequest` | `jsonType` | `string` | JSON content type |
| `ResolveLmAtRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveLmAtRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveLmAtRequest` | `paginations` | `[string]` | Paginations |
| `ResolveLmAtRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveLmAtRequest` | `textType` | `string` | Text content type |
| `ResolveLmAtRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveLmHttp` | `alpn` | `[string]` | ALPN |
| `ResolveLmHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveLmHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveLmHttp` | `credential` | `secret` | Credential |
| `ResolveLmHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveLmHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveLmHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveLmHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveLmHttp` | `credentialName` | `string` | Credential name |
| `ResolveLmHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveLmHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveLmHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveLmHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveLmHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveLmHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveLmHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveLmHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveLmHttp` | `lengthPattern` | `string` | Content length |
| `ResolveLmHttp` | `maxBody` | `number` | Largest body |
| `ResolveLmHttp` | `maxHead` | `number` | Largest head |
| `ResolveLmHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveLmHttp` | `pool` | `string` | Connection pool |
| `ResolveLmHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveLmHttp` | `port` | `number` | Port |
| `ResolveLmHttp` | `recvBytes` | `number` | Read size |
| `ResolveLmHttp` | `serverName` | `string` | Server name |
| `ResolveLmHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveLmHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveLmHttp` | `streams` | `[string]` | Streams |
| `ResolveLmHttp` | `targetPattern` | `string` | Target |
| `ResolveLmHttp` | `tls` | `boolean` | TLS |
| `ResolveLmHttp` | `tokenPattern` | `string` | Token |
| `ResolveLmHttp` | `valuePattern` | `string` | Header value |
| `ResolveLmAtHttp` | `alpn` | `[string]` | ALPN |
| `ResolveLmAtHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveLmAtHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveLmAtHttp` | `credential` | `secret` | Credential |
| `ResolveLmAtHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveLmAtHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveLmAtHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveLmAtHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveLmAtHttp` | `credentialName` | `string` | Credential name |
| `ResolveLmAtHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveLmAtHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveLmAtHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveLmAtHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveLmAtHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveLmAtHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveLmAtHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveLmAtHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveLmAtHttp` | `lengthPattern` | `string` | Content length |
| `ResolveLmAtHttp` | `maxBody` | `number` | Largest body |
| `ResolveLmAtHttp` | `maxHead` | `number` | Largest head |
| `ResolveLmAtHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveLmAtHttp` | `pool` | `string` | Connection pool |
| `ResolveLmAtHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveLmAtHttp` | `port` | `number` | Port |
| `ResolveLmAtHttp` | `recvBytes` | `number` | Read size |
| `ResolveLmAtHttp` | `serverName` | `string` | Server name |
| `ResolveLmAtHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveLmAtHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveLmAtHttp` | `streams` | `[string]` | Streams |
| `ResolveLmAtHttp` | `targetPattern` | `string` | Target |
| `ResolveLmAtHttp` | `tls` | `boolean` | TLS |
| `ResolveLmAtHttp` | `tokenPattern` | `string` | Token |
| `ResolveLmAtHttp` | `valuePattern` | `string` | Header value |
| `VectorResolve` | `maxTextChars` | `number` | Longest text sent whole |

### `std-vector-quantize`

turn embedding vectors into ORBVEC records exactly as orbital-core quantize does. QUANTIZE { model, records:[{ text, vector }] } casts every component to binary32 through std-f32 (the embedder parse is an f64 to f32 cast), then per record takes scale = max |v| (1 when all zero), bytes = floor(v / scale * 127 + 0.5) clamped to -128..127 in double arithmetic, stores the scale rounded to 6 significant digits as binary32 through std-sig6 (exact over the whole binary32 range), and keys the record by sha256(model, NUL, text). QUANTIZED { dims, rows } answers one record per input in input order, each key[32] | scale f32 little-endian | int8 x dims as bytes. QUANTIZE_REFUSED { code, detail }: ORB_VECTOR_BAD_MODEL (empty model, no components, or over 65535), ORB_VECTOR_BAD_RECORD (a vector whose length is not the first one's), or the F32 overflow. The scale rounding runs over the whole binary32 range through std-sig6.

```clojure
uses VectorQuantize from "std/behaviors/std-vector-quantize"
```

Entity: `QuantizeRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `QuantizeF32` | `F32_ENCODE`, `F32_DONE` | `F32_DONE`, `F32_ENCODED`, `F32_REFUSED` |
| `Quantize2Sig6` | `SIG6`, `BIGCMP_ANSWERED`, `F32_ENCODED`, `F32_REFUSED` | `BIGCMP_BATCH`, `F32_ENCODE`, `SIG6_DONE`, `SIG6_REFUSED` |
| `Quantize2BigCmp` | `BIGCMP_BATCH`, `BIGCMP_DONE` | `BIGCMP_DONE`, `BIGCMP_ANSWERED` |
| `VectorQuantize` | `QUANTIZE`, `F32_ENCODED`, `F32_REFUSED`, `SIG6_DONE`, `SIG6_REFUSED` | `F32_ENCODE`, `SIG6`, `QUANTIZED`, `QUANTIZE_REFUSED` |

### `std-vector-resolve`

resolve embedding vectors for a batch of texts the way orb does: package snapshots first, then the user store, then the configured provider for what no store holds. RESOLVE { wanted, snapshots, userDir, userAnchor, providerModel } takes the texts with the caller's keys, the snapshot files as bytes (empty = missing), the user vectors directory ($ALMADAR_VECTORS_DIR or ~/.almadar/vectors, resolved by the caller) and the model the configured provider produces (empty when no provider is configured). The model is the first non-empty snapshot's, else the provider's, else baai/bge-base-en-v1.5; an empty wanted list answers at once. It asks for the user store with USER_STORE_NEEDED { path, model } (userDir/model-slug.vec, characters outside A-Za-z0-9._- become _), the caller answers USER_STORE_READ { data }, and std-vector-store resolves every text across the layers. Texts it holds are answered; the rest are deduplicated and embedded through std-llm in batches of 64. With misses and no provider it refuses ORB_VECTOR_PROVIDER_MISSING naming the count and the first 5 caller keys; a provider whose model differs from the stored model refuses ORB_VECTOR_MODEL_MISMATCH. The embedded vectors are persisted into the user store through std-vector-write (quantized, merged, locked) and the whole lookup is run again, so VECTORS_ANSWERED { model, vectors } carries one { key, vector } per wanted text with the int8-rounded values Rust returns; VECTORS_EMBEDDED { model, texts, vectors } still reports the raw provider vectors; VECTORS_REFUSED { code, detail } carries any refusal, the store's included. The maxTextChars knob (0, off, by default) embeds a text longer than that many characters as pieces of at most that many and stores the average of their vectors, for a model that cannot read the whole text.

```clojure
uses VectorResolve from "std/behaviors/std-vector-resolve"
```

Entity: `ResolveRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ResolveStore` | `VECTOR_LOOKUP`, `VECTOR_LOOKUP_MANY`, `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6_DONE`, `SIG6_REFUSED` | `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6`, `VECTOR_FOUND`, `VECTOR_MISSED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED` |
| `ResolveWrite` | `VECTOR_WRITE`, `QUANTIZED`, `QUANTIZE_REFUSED`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `LOCK_FAILED`, `FD_CLOSED`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `KILL_SPAWNED`, `KILL_EXITED`, `KILL_SPAWN_FAILED`, `LOCK_STALE`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_RETRY`, `ELAPSED`, `STORE_READ`, `STORE_READ_FAILED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `TMP_WRITTEN`, `WRITE_FAILED`, `RENAMED`, `LOCK_REMOVED` | `QUANTIZE`, `VECTOR_LOOKUP_MANY`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `LOCK_RETRY`, `LOCK_STALE`, `KILL_SPAWNED`, `KILL_SPAWN_FAILED`, `KILL_EXITED`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_WAIT`, `LOCK_FAILED`, `FD_CLOSED`, `STORE_READ`, `STORE_READ_FAILED`, `TMP_WRITTEN`, `RENAMED`, `WRITE_FAILED`, `LOCK_REMOVED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `VECTOR_WRITTEN`, `VECTOR_WRITE_REFUSED` |
| `ResolveQuantize` | `QUANTIZE`, `F32_ENCODED`, `F32_REFUSED`, `SIG6_DONE`, `SIG6_REFUSED` | `F32_ENCODE`, `SIG6`, `QUANTIZED`, `QUANTIZE_REFUSED` |
| `ResolveF32` | `F32_ENCODE`, `F32_DONE` | `F32_DONE`, `F32_ENCODED`, `F32_REFUSED` |
| `ResolveSig6` | `SIG6`, `BIGCMP_ANSWERED`, `F32_ENCODED`, `F32_REFUSED` | `BIGCMP_BATCH`, `F32_ENCODE`, `SIG6_DONE`, `SIG6_REFUSED` |
| `ResolveBigCmp` | `BIGCMP_BATCH`, `BIGCMP_DONE` | `BIGCMP_DONE`, `BIGCMP_ANSWERED` |
| `ResolveDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLlmOrShared` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_ORS`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOrOwn` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_ORO`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOaShared` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_OAS`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOaOwn` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_OAO`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmLm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_LM`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveOrSharedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_ORS`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrSharedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOrSharedRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrSharedRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrSharedHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ResolveOrSharedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOrOwnWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_ORO`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrOwnRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOrOwnRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrOwnRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrOwnHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ResolveOrOwnHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOaSharedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_OAS`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaSharedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOaSharedRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaSharedRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaSharedHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ResolveOaSharedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOaOwnWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_OAO`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaOwnRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOaOwnRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaOwnRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaOwnHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ResolveOaOwnHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveLmWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_LM`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveLmRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ResolveLmHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveLlmLmAt` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_LMAT`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLmAtWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_LMAT`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmAtRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveLmAtRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmAtRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmAtHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `ResolveLmAtHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `VectorResolve` | `RESOLVE`, `FINISHED`, `USER_STORE_READ`, `VECTOR_RESOLVED`, `MISSES_COMPUTED`, `VECTOR_REFUSED`, `EMBED_BATCH`, `LLM_EMBED_RESULT`, `LLM_FAILED`, `VECTOR_WRITTEN`, `VECTOR_WRITE_REFUSED` | `USER_STORE_NEEDED`, `VECTOR_LOOKUP_MANY`, `EMBED_BATCH`, `LLM_EMBED_ORS`, `LLM_EMBED_ORO`, `LLM_EMBED_OAS`, `LLM_EMBED_OAO`, `LLM_EMBED_LM`, `LLM_EMBED_LMAT`, `VECTOR_WRITE`, `MISSES_COMPUTED`, `FINISHED`, `VECTORS_ANSWERED`, `VECTORS_EMBEDDED`, `VECTORS_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ResolveWrite` | `epoch` | `datetime` | Epoch |
| `ResolveDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveLlmOrShared` | `basePath` | `string` | Chat base path |
| `ResolveLlmOrShared` | `cache` | `boolean` | Response cache |
| `ResolveLlmOrShared` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOrShared` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOrShared` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOrShared` | `contextTokens` | `number` | Context size |
| `ResolveLlmOrShared` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOrShared` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOrShared` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOrShared` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOrShared` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOrShared` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOrShared` | `model` | `string` | Default chat model |
| `ResolveLlmOrShared` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOrShared` | `provider` | `string` | Chat provider |
| `ResolveLlmOrShared` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOrShared` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOrShared` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOrShared` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOrShared` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOrShared` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOrShared` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOrShared` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOrOwn` | `basePath` | `string` | Chat base path |
| `ResolveLlmOrOwn` | `cache` | `boolean` | Response cache |
| `ResolveLlmOrOwn` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOrOwn` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOrOwn` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOrOwn` | `contextTokens` | `number` | Context size |
| `ResolveLlmOrOwn` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOrOwn` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOrOwn` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOrOwn` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOrOwn` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOrOwn` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOrOwn` | `model` | `string` | Default chat model |
| `ResolveLlmOrOwn` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOrOwn` | `provider` | `string` | Chat provider |
| `ResolveLlmOrOwn` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOrOwn` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOrOwn` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOrOwn` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOrOwn` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOrOwn` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOrOwn` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOrOwn` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOaShared` | `basePath` | `string` | Chat base path |
| `ResolveLlmOaShared` | `cache` | `boolean` | Response cache |
| `ResolveLlmOaShared` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOaShared` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOaShared` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOaShared` | `contextTokens` | `number` | Context size |
| `ResolveLlmOaShared` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOaShared` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOaShared` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOaShared` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOaShared` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOaShared` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOaShared` | `model` | `string` | Default chat model |
| `ResolveLlmOaShared` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOaShared` | `provider` | `string` | Chat provider |
| `ResolveLlmOaShared` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOaShared` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOaShared` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOaShared` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOaShared` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOaShared` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOaShared` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOaShared` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOaOwn` | `basePath` | `string` | Chat base path |
| `ResolveLlmOaOwn` | `cache` | `boolean` | Response cache |
| `ResolveLlmOaOwn` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOaOwn` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOaOwn` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOaOwn` | `contextTokens` | `number` | Context size |
| `ResolveLlmOaOwn` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOaOwn` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOaOwn` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOaOwn` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOaOwn` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOaOwn` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOaOwn` | `model` | `string` | Default chat model |
| `ResolveLlmOaOwn` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOaOwn` | `provider` | `string` | Chat provider |
| `ResolveLlmOaOwn` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOaOwn` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOaOwn` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOaOwn` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOaOwn` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOaOwn` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOaOwn` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOaOwn` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmLm` | `basePath` | `string` | Chat base path |
| `ResolveLlmLm` | `cache` | `boolean` | Response cache |
| `ResolveLlmLm` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmLm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmLm` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmLm` | `contextTokens` | `number` | Context size |
| `ResolveLlmLm` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmLm` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmLm` | `embedModel` | `string` | Embedding model |
| `ResolveLlmLm` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmLm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmLm` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmLm` | `model` | `string` | Default chat model |
| `ResolveLlmLm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmLm` | `provider` | `string` | Chat provider |
| `ResolveLlmLm` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmLm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmLm` | `providerSort` | `string` | Provider sort |
| `ResolveLlmLm` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmLm` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmLm` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmLm` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmLm` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveOrSharedWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrSharedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOrSharedRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOrSharedRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOrSharedRequest` | `formType` | `string` | Form content type |
| `ResolveOrSharedRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOrSharedRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOrSharedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOrSharedRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOrSharedRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOrSharedRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOrSharedRequest` | `textType` | `string` | Text content type |
| `ResolveOrSharedRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOrSharedRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrSharedRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrSharedHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOrSharedHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOrSharedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOrSharedHttp` | `credential` | `secret` | Credential |
| `ResolveOrSharedHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOrSharedHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOrSharedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOrSharedHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOrSharedHttp` | `credentialName` | `string` | Credential name |
| `ResolveOrSharedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOrSharedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOrSharedHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOrSharedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOrSharedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOrSharedHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOrSharedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOrSharedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOrSharedHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOrSharedHttp` | `maxBody` | `number` | Largest body |
| `ResolveOrSharedHttp` | `maxHead` | `number` | Largest head |
| `ResolveOrSharedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOrSharedHttp` | `pool` | `string` | Connection pool |
| `ResolveOrSharedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOrSharedHttp` | `port` | `number` | Port |
| `ResolveOrSharedHttp` | `recvBytes` | `number` | Read size |
| `ResolveOrSharedHttp` | `serverName` | `string` | Server name |
| `ResolveOrSharedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOrSharedHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOrSharedHttp` | `streams` | `[string]` | Streams |
| `ResolveOrSharedHttp` | `targetPattern` | `string` | Target |
| `ResolveOrSharedHttp` | `tls` | `boolean` | TLS |
| `ResolveOrSharedHttp` | `tokenPattern` | `string` | Token |
| `ResolveOrSharedHttp` | `valuePattern` | `string` | Header value |
| `ResolveOrOwnWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrOwnRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOrOwnRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOrOwnRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOrOwnRequest` | `formType` | `string` | Form content type |
| `ResolveOrOwnRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOrOwnRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOrOwnRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOrOwnRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOrOwnRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOrOwnRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOrOwnRequest` | `textType` | `string` | Text content type |
| `ResolveOrOwnRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOrOwnRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrOwnRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrOwnHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOrOwnHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOrOwnHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOrOwnHttp` | `credential` | `secret` | Credential |
| `ResolveOrOwnHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOrOwnHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOrOwnHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOrOwnHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOrOwnHttp` | `credentialName` | `string` | Credential name |
| `ResolveOrOwnHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOrOwnHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOrOwnHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOrOwnHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOrOwnHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOrOwnHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOrOwnHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOrOwnHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOrOwnHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOrOwnHttp` | `maxBody` | `number` | Largest body |
| `ResolveOrOwnHttp` | `maxHead` | `number` | Largest head |
| `ResolveOrOwnHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOrOwnHttp` | `pool` | `string` | Connection pool |
| `ResolveOrOwnHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOrOwnHttp` | `port` | `number` | Port |
| `ResolveOrOwnHttp` | `recvBytes` | `number` | Read size |
| `ResolveOrOwnHttp` | `serverName` | `string` | Server name |
| `ResolveOrOwnHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOrOwnHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOrOwnHttp` | `streams` | `[string]` | Streams |
| `ResolveOrOwnHttp` | `targetPattern` | `string` | Target |
| `ResolveOrOwnHttp` | `tls` | `boolean` | TLS |
| `ResolveOrOwnHttp` | `tokenPattern` | `string` | Token |
| `ResolveOrOwnHttp` | `valuePattern` | `string` | Header value |
| `ResolveOaSharedWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaSharedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOaSharedRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOaSharedRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOaSharedRequest` | `formType` | `string` | Form content type |
| `ResolveOaSharedRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOaSharedRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOaSharedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOaSharedRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOaSharedRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOaSharedRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOaSharedRequest` | `textType` | `string` | Text content type |
| `ResolveOaSharedRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOaSharedRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaSharedRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaSharedHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOaSharedHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOaSharedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOaSharedHttp` | `credential` | `secret` | Credential |
| `ResolveOaSharedHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOaSharedHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOaSharedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOaSharedHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOaSharedHttp` | `credentialName` | `string` | Credential name |
| `ResolveOaSharedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOaSharedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOaSharedHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOaSharedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOaSharedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOaSharedHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOaSharedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOaSharedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOaSharedHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOaSharedHttp` | `maxBody` | `number` | Largest body |
| `ResolveOaSharedHttp` | `maxHead` | `number` | Largest head |
| `ResolveOaSharedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOaSharedHttp` | `pool` | `string` | Connection pool |
| `ResolveOaSharedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOaSharedHttp` | `port` | `number` | Port |
| `ResolveOaSharedHttp` | `recvBytes` | `number` | Read size |
| `ResolveOaSharedHttp` | `serverName` | `string` | Server name |
| `ResolveOaSharedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOaSharedHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOaSharedHttp` | `streams` | `[string]` | Streams |
| `ResolveOaSharedHttp` | `targetPattern` | `string` | Target |
| `ResolveOaSharedHttp` | `tls` | `boolean` | TLS |
| `ResolveOaSharedHttp` | `tokenPattern` | `string` | Token |
| `ResolveOaSharedHttp` | `valuePattern` | `string` | Header value |
| `ResolveOaOwnWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaOwnRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOaOwnRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOaOwnRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOaOwnRequest` | `formType` | `string` | Form content type |
| `ResolveOaOwnRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOaOwnRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOaOwnRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOaOwnRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOaOwnRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOaOwnRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOaOwnRequest` | `textType` | `string` | Text content type |
| `ResolveOaOwnRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOaOwnRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaOwnRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaOwnHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOaOwnHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOaOwnHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOaOwnHttp` | `credential` | `secret` | Credential |
| `ResolveOaOwnHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOaOwnHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOaOwnHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOaOwnHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOaOwnHttp` | `credentialName` | `string` | Credential name |
| `ResolveOaOwnHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOaOwnHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOaOwnHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOaOwnHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOaOwnHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOaOwnHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOaOwnHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOaOwnHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOaOwnHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOaOwnHttp` | `maxBody` | `number` | Largest body |
| `ResolveOaOwnHttp` | `maxHead` | `number` | Largest head |
| `ResolveOaOwnHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOaOwnHttp` | `pool` | `string` | Connection pool |
| `ResolveOaOwnHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOaOwnHttp` | `port` | `number` | Port |
| `ResolveOaOwnHttp` | `recvBytes` | `number` | Read size |
| `ResolveOaOwnHttp` | `serverName` | `string` | Server name |
| `ResolveOaOwnHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOaOwnHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOaOwnHttp` | `streams` | `[string]` | Streams |
| `ResolveOaOwnHttp` | `targetPattern` | `string` | Target |
| `ResolveOaOwnHttp` | `tls` | `boolean` | TLS |
| `ResolveOaOwnHttp` | `tokenPattern` | `string` | Token |
| `ResolveOaOwnHttp` | `valuePattern` | `string` | Header value |
| `ResolveLmWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveLmRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveLmRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveLmRequest` | `formType` | `string` | Form content type |
| `ResolveLmRequest` | `hostEnv` | `string` | Host variable |
| `ResolveLmRequest` | `jsonType` | `string` | JSON content type |
| `ResolveLmRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveLmRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveLmRequest` | `paginations` | `[string]` | Paginations |
| `ResolveLmRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveLmRequest` | `textType` | `string` | Text content type |
| `ResolveLmRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveLmRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmHttp` | `alpn` | `[string]` | ALPN |
| `ResolveLmHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveLmHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveLmHttp` | `credential` | `secret` | Credential |
| `ResolveLmHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveLmHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveLmHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveLmHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveLmHttp` | `credentialName` | `string` | Credential name |
| `ResolveLmHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveLmHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveLmHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveLmHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveLmHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveLmHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveLmHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveLmHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveLmHttp` | `lengthPattern` | `string` | Content length |
| `ResolveLmHttp` | `maxBody` | `number` | Largest body |
| `ResolveLmHttp` | `maxHead` | `number` | Largest head |
| `ResolveLmHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveLmHttp` | `pool` | `string` | Connection pool |
| `ResolveLmHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveLmHttp` | `port` | `number` | Port |
| `ResolveLmHttp` | `recvBytes` | `number` | Read size |
| `ResolveLmHttp` | `serverName` | `string` | Server name |
| `ResolveLmHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveLmHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveLmHttp` | `streams` | `[string]` | Streams |
| `ResolveLmHttp` | `targetPattern` | `string` | Target |
| `ResolveLmHttp` | `tls` | `boolean` | TLS |
| `ResolveLmHttp` | `tokenPattern` | `string` | Token |
| `ResolveLmHttp` | `valuePattern` | `string` | Header value |
| `ResolveLlmLmAt` | `basePath` | `string` | Chat base path |
| `ResolveLlmLmAt` | `cache` | `boolean` | Response cache |
| `ResolveLlmLmAt` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmLmAt` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmLmAt` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmLmAt` | `contextTokens` | `number` | Context size |
| `ResolveLlmLmAt` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmLmAt` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmLmAt` | `embedModel` | `string` | Embedding model |
| `ResolveLlmLmAt` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmLmAt` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmLmAt` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmLmAt` | `model` | `string` | Default chat model |
| `ResolveLlmLmAt` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmLmAt` | `provider` | `string` | Chat provider |
| `ResolveLlmLmAt` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmLmAt` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmLmAt` | `providerSort` | `string` | Provider sort |
| `ResolveLlmLmAt` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmLmAt` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmLmAt` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmLmAt` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmLmAt` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLmAtWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmAtRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveLmAtRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveLmAtRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveLmAtRequest` | `formType` | `string` | Form content type |
| `ResolveLmAtRequest` | `hostEnv` | `string` | Host variable |
| `ResolveLmAtRequest` | `jsonType` | `string` | JSON content type |
| `ResolveLmAtRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveLmAtRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveLmAtRequest` | `paginations` | `[string]` | Paginations |
| `ResolveLmAtRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveLmAtRequest` | `textType` | `string` | Text content type |
| `ResolveLmAtRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveLmAtRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmAtRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmAtHttp` | `alpn` | `[string]` | ALPN |
| `ResolveLmAtHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveLmAtHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveLmAtHttp` | `credential` | `secret` | Credential |
| `ResolveLmAtHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveLmAtHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveLmAtHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveLmAtHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveLmAtHttp` | `credentialName` | `string` | Credential name |
| `ResolveLmAtHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveLmAtHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveLmAtHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveLmAtHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveLmAtHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveLmAtHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveLmAtHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveLmAtHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveLmAtHttp` | `lengthPattern` | `string` | Content length |
| `ResolveLmAtHttp` | `maxBody` | `number` | Largest body |
| `ResolveLmAtHttp` | `maxHead` | `number` | Largest head |
| `ResolveLmAtHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveLmAtHttp` | `pool` | `string` | Connection pool |
| `ResolveLmAtHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveLmAtHttp` | `port` | `number` | Port |
| `ResolveLmAtHttp` | `recvBytes` | `number` | Read size |
| `ResolveLmAtHttp` | `serverName` | `string` | Server name |
| `ResolveLmAtHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveLmAtHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveLmAtHttp` | `streams` | `[string]` | Streams |
| `ResolveLmAtHttp` | `targetPattern` | `string` | Target |
| `ResolveLmAtHttp` | `tls` | `boolean` | TLS |
| `ResolveLmAtHttp` | `tokenPattern` | `string` | Token |
| `ResolveLmAtHttp` | `valuePattern` | `string` | Header value |
| `VectorResolve` | `maxTextChars` | `number` | Longest text sent whole |

### `std-vector-snapshot`

write a package's vector snapshot (dist/vectors.vec) the way `orb behaviors vectors snapshot` does. SNAPSHOT { wanted, userDir, userAnchor, providerModel, out, locked } reads the existing snapshot at out and the package's locked snapshot (each only when the file exists, the locked one only when it is not out), resolves every wanted text through std-vector-resolve (snapshots first, then the user store, embedding and persisting misses through the provider), then re-reads the user store and takes the stored quantized record of each distinct text from std-vector-store, so the written bytes are the stored ones, never re-quantized. The records, one per distinct text, are sorted strictly ascending by key (the key as 64 lower-case hex digits through array/sort, which orders bytewise), written in the ORBVEC layout to out.tmp and renamed over out. An empty wanted list refuses ORB_VECTOR_EMPTY. SNAPSHOT_DONE { model, records, out } on success; SNAPSHOT_REFUSED { code, detail } otherwise, with the resolve and store refusals passed through. Same inputs, same bytes.

```clojure
uses VectorSnapshot from "std/behaviors/std-vector-snapshot"
```

Entity: `SnapshotRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SnapStore` | `VECTOR_LOOKUP`, `VECTOR_LOOKUP_MANY`, `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6_DONE`, `SIG6_REFUSED` | `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6`, `VECTOR_FOUND`, `VECTOR_MISSED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED` |
| `SnapWrite` | `VECTOR_WRITE`, `QUANTIZED`, `QUANTIZE_REFUSED`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `LOCK_FAILED`, `FD_CLOSED`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `KILL_SPAWNED`, `KILL_EXITED`, `KILL_SPAWN_FAILED`, `LOCK_STALE`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_RETRY`, `ELAPSED`, `STORE_READ`, `STORE_READ_FAILED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `TMP_WRITTEN`, `WRITE_FAILED`, `RENAMED`, `LOCK_REMOVED` | `QUANTIZE`, `VECTOR_LOOKUP_MANY`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `LOCK_RETRY`, `LOCK_STALE`, `KILL_SPAWNED`, `KILL_SPAWN_FAILED`, `KILL_EXITED`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_WAIT`, `LOCK_FAILED`, `FD_CLOSED`, `STORE_READ`, `STORE_READ_FAILED`, `TMP_WRITTEN`, `RENAMED`, `WRITE_FAILED`, `LOCK_REMOVED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `VECTOR_WRITTEN`, `VECTOR_WRITE_REFUSED` |
| `SnapQuantize` | `QUANTIZE`, `F32_ENCODED`, `F32_REFUSED`, `SIG6_DONE`, `SIG6_REFUSED` | `F32_ENCODE`, `SIG6`, `QUANTIZED`, `QUANTIZE_REFUSED` |
| `SnapF32` | `F32_ENCODE`, `F32_DONE` | `F32_DONE`, `F32_ENCODED`, `F32_REFUSED` |
| `SnapSig6` | `SIG6`, `BIGCMP_ANSWERED`, `F32_ENCODED`, `F32_REFUSED` | `BIGCMP_BATCH`, `F32_ENCODE`, `SIG6_DONE`, `SIG6_REFUSED` |
| `SnapBigCmp` | `BIGCMP_BATCH`, `BIGCMP_DONE` | `BIGCMP_DONE`, `BIGCMP_ANSWERED` |
| `SnapDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLlmOrShared` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_ORS`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOrOwn` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_ORO`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOaShared` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_OAS`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmOaOwn` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_OAO`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmLm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_LM`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveLlmLmAt` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED_LMAT`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `ResolveOrSharedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_ORS`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrSharedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOrSharedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOrOwnWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_ORO`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOrOwnRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOrOwnHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOaSharedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_OAS`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaSharedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOaSharedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveOaOwnWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_OAO`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveOaOwnRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveOaOwnHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveLmWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_LM`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmAtWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `WAITED_LMAT`, `TIMER_DUE`, `KEYED_DUE` |
| `ResolveLmRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveLmAtRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ResolveLmHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ResolveLmAtHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `SnapResolve` | `RESOLVE`, `FINISHED`, `USER_STORE_READ`, `VECTOR_RESOLVED`, `MISSES_COMPUTED`, `VECTOR_REFUSED`, `EMBED_BATCH`, `LLM_EMBED_RESULT`, `LLM_FAILED`, `VECTOR_WRITTEN`, `VECTOR_WRITE_REFUSED` | `USER_STORE_NEEDED`, `VECTOR_LOOKUP_MANY`, `EMBED_BATCH`, `LLM_EMBED_ORS`, `LLM_EMBED_ORO`, `LLM_EMBED_OAS`, `LLM_EMBED_OAO`, `LLM_EMBED_LM`, `LLM_EMBED_LMAT`, `VECTOR_WRITE`, `MISSES_COMPUTED`, `FINISHED`, `VECTORS_ANSWERED`, `VECTORS_EMBEDDED`, `VECTORS_REFUSED` |
| `Snapshot` | `SNAPSHOT`, `SN_OUT_READ`, `SN_OUT_ABSENT`, `SN_NEXT`, `SN_LOCKED_READ`, `SN_LOCKED_ABSENT`, `USER_STORE_NEEDED`, `SN_USER_READ`, `SN_USER_ABSENT`, `VECTORS_ANSWERED`, `VECTORS_REFUSED`, `SN_RAW_READ`, `SN_RAW_ABSENT`, `VECTOR_RESOLVED`, `VECTOR_REFUSED`, `SN_DIR_OK`, `SN_TMP_OK`, `SN_RENAMED`, `SN_IO_FAILED` | `RESOLVE`, `USER_STORE_READ`, `VECTOR_LOOKUP_MANY`, `SN_OUT_READ`, `SN_OUT_ABSENT`, `SN_NEXT`, `SN_LOCKED_READ`, `SN_LOCKED_ABSENT`, `SN_USER_READ`, `SN_USER_ABSENT`, `SN_RAW_READ`, `SN_RAW_ABSENT`, `SN_BUILT`, `SN_DIR_OK`, `SN_TMP_OK`, `SN_RENAMED`, `SN_IO_FAILED`, `SNAPSHOT_DONE`, `SNAPSHOT_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SnapWrite` | `epoch` | `datetime` | Epoch |
| `SnapDelay` | `delayMs` | `number` | Delay (ms) |
| `ResolveLlmOrShared` | `basePath` | `string` | Chat base path |
| `ResolveLlmOrShared` | `cache` | `boolean` | Response cache |
| `ResolveLlmOrShared` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOrShared` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOrShared` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOrShared` | `contextTokens` | `number` | Context size |
| `ResolveLlmOrShared` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOrShared` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOrShared` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOrShared` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOrShared` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOrShared` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOrShared` | `model` | `string` | Default chat model |
| `ResolveLlmOrShared` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOrShared` | `provider` | `string` | Chat provider |
| `ResolveLlmOrShared` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOrShared` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOrShared` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOrShared` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOrShared` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOrShared` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOrShared` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOrShared` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOrOwn` | `basePath` | `string` | Chat base path |
| `ResolveLlmOrOwn` | `cache` | `boolean` | Response cache |
| `ResolveLlmOrOwn` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOrOwn` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOrOwn` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOrOwn` | `contextTokens` | `number` | Context size |
| `ResolveLlmOrOwn` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOrOwn` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOrOwn` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOrOwn` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOrOwn` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOrOwn` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOrOwn` | `model` | `string` | Default chat model |
| `ResolveLlmOrOwn` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOrOwn` | `provider` | `string` | Chat provider |
| `ResolveLlmOrOwn` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOrOwn` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOrOwn` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOrOwn` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOrOwn` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOrOwn` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOrOwn` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOrOwn` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOaShared` | `basePath` | `string` | Chat base path |
| `ResolveLlmOaShared` | `cache` | `boolean` | Response cache |
| `ResolveLlmOaShared` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOaShared` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOaShared` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOaShared` | `contextTokens` | `number` | Context size |
| `ResolveLlmOaShared` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOaShared` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOaShared` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOaShared` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOaShared` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOaShared` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOaShared` | `model` | `string` | Default chat model |
| `ResolveLlmOaShared` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOaShared` | `provider` | `string` | Chat provider |
| `ResolveLlmOaShared` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOaShared` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOaShared` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOaShared` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOaShared` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOaShared` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOaShared` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOaShared` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmOaOwn` | `basePath` | `string` | Chat base path |
| `ResolveLlmOaOwn` | `cache` | `boolean` | Response cache |
| `ResolveLlmOaOwn` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmOaOwn` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmOaOwn` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmOaOwn` | `contextTokens` | `number` | Context size |
| `ResolveLlmOaOwn` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmOaOwn` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmOaOwn` | `embedModel` | `string` | Embedding model |
| `ResolveLlmOaOwn` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmOaOwn` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmOaOwn` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmOaOwn` | `model` | `string` | Default chat model |
| `ResolveLlmOaOwn` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmOaOwn` | `provider` | `string` | Chat provider |
| `ResolveLlmOaOwn` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmOaOwn` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmOaOwn` | `providerSort` | `string` | Provider sort |
| `ResolveLlmOaOwn` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmOaOwn` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmOaOwn` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmOaOwn` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmOaOwn` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmLm` | `basePath` | `string` | Chat base path |
| `ResolveLlmLm` | `cache` | `boolean` | Response cache |
| `ResolveLlmLm` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmLm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmLm` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmLm` | `contextTokens` | `number` | Context size |
| `ResolveLlmLm` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmLm` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmLm` | `embedModel` | `string` | Embedding model |
| `ResolveLlmLm` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmLm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmLm` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmLm` | `model` | `string` | Default chat model |
| `ResolveLlmLm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmLm` | `provider` | `string` | Chat provider |
| `ResolveLlmLm` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmLm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmLm` | `providerSort` | `string` | Provider sort |
| `ResolveLlmLm` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmLm` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmLm` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmLm` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmLm` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveLlmLmAt` | `basePath` | `string` | Chat base path |
| `ResolveLlmLmAt` | `cache` | `boolean` | Response cache |
| `ResolveLlmLmAt` | `cacheControl` | `boolean` | Prompt cache control |
| `ResolveLlmLmAt` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ResolveLlmLmAt` | `contextReserve` | `number` | Room for the next call |
| `ResolveLlmLmAt` | `contextTokens` | `number` | Context size |
| `ResolveLlmLmAt` | `embedBasePath` | `string` | Embeddings base path |
| `ResolveLlmLmAt` | `embedBatchMax` | `number` | Texts per embedding request |
| `ResolveLlmLmAt` | `embedModel` | `string` | Embedding model |
| `ResolveLlmLmAt` | `embedProvider` | `string` | Embedding provider |
| `ResolveLlmLmAt` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ResolveLlmLmAt` | `firstToolChoice` | `string` | First tool call |
| `ResolveLlmLmAt` | `model` | `string` | Default chat model |
| `ResolveLlmLmAt` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ResolveLlmLmAt` | `provider` | `string` | Chat provider |
| `ResolveLlmLmAt` | `providerOrder` | `[string]` | Provider order |
| `ResolveLlmLmAt` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ResolveLlmLmAt` | `providerSort` | `string` | Provider sort |
| `ResolveLlmLmAt` | `reasoning` | `string` | Reasoning switch |
| `ResolveLlmLmAt` | `reasoningEffort` | `string` | Reasoning effort |
| `ResolveLlmLmAt` | `replayReasoning` | `boolean` | Send reasoning back |
| `ResolveLlmLmAt` | `toolMaxTokens` | `number` | Tool call output limit |
| `ResolveLlmLmAt` | `toolTemperature` | `number` | Tool-call temperature |
| `ResolveOrSharedWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrSharedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOrSharedRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOrSharedRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOrSharedRequest` | `formType` | `string` | Form content type |
| `ResolveOrSharedRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOrSharedRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOrSharedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOrSharedRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOrSharedRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOrSharedRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOrSharedRequest` | `textType` | `string` | Text content type |
| `ResolveOrSharedRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOrSharedHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOrSharedHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOrSharedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOrSharedHttp` | `credential` | `secret` | Credential |
| `ResolveOrSharedHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOrSharedHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOrSharedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOrSharedHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOrSharedHttp` | `credentialName` | `string` | Credential name |
| `ResolveOrSharedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOrSharedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOrSharedHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOrSharedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOrSharedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOrSharedHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOrSharedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOrSharedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOrSharedHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOrSharedHttp` | `maxBody` | `number` | Largest body |
| `ResolveOrSharedHttp` | `maxHead` | `number` | Largest head |
| `ResolveOrSharedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOrSharedHttp` | `pool` | `string` | Connection pool |
| `ResolveOrSharedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOrSharedHttp` | `port` | `number` | Port |
| `ResolveOrSharedHttp` | `recvBytes` | `number` | Read size |
| `ResolveOrSharedHttp` | `serverName` | `string` | Server name |
| `ResolveOrSharedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOrSharedHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOrSharedHttp` | `streams` | `[string]` | Streams |
| `ResolveOrSharedHttp` | `targetPattern` | `string` | Target |
| `ResolveOrSharedHttp` | `tls` | `boolean` | TLS |
| `ResolveOrSharedHttp` | `tokenPattern` | `string` | Token |
| `ResolveOrSharedHttp` | `valuePattern` | `string` | Header value |
| `ResolveOrOwnWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOrOwnRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOrOwnRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOrOwnRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOrOwnRequest` | `formType` | `string` | Form content type |
| `ResolveOrOwnRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOrOwnRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOrOwnRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOrOwnRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOrOwnRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOrOwnRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOrOwnRequest` | `textType` | `string` | Text content type |
| `ResolveOrOwnRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOrOwnHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOrOwnHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOrOwnHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOrOwnHttp` | `credential` | `secret` | Credential |
| `ResolveOrOwnHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOrOwnHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOrOwnHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOrOwnHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOrOwnHttp` | `credentialName` | `string` | Credential name |
| `ResolveOrOwnHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOrOwnHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOrOwnHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOrOwnHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOrOwnHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOrOwnHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOrOwnHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOrOwnHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOrOwnHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOrOwnHttp` | `maxBody` | `number` | Largest body |
| `ResolveOrOwnHttp` | `maxHead` | `number` | Largest head |
| `ResolveOrOwnHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOrOwnHttp` | `pool` | `string` | Connection pool |
| `ResolveOrOwnHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOrOwnHttp` | `port` | `number` | Port |
| `ResolveOrOwnHttp` | `recvBytes` | `number` | Read size |
| `ResolveOrOwnHttp` | `serverName` | `string` | Server name |
| `ResolveOrOwnHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOrOwnHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOrOwnHttp` | `streams` | `[string]` | Streams |
| `ResolveOrOwnHttp` | `targetPattern` | `string` | Target |
| `ResolveOrOwnHttp` | `tls` | `boolean` | TLS |
| `ResolveOrOwnHttp` | `tokenPattern` | `string` | Token |
| `ResolveOrOwnHttp` | `valuePattern` | `string` | Header value |
| `ResolveOaSharedWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaSharedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOaSharedRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOaSharedRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOaSharedRequest` | `formType` | `string` | Form content type |
| `ResolveOaSharedRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOaSharedRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOaSharedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOaSharedRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOaSharedRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOaSharedRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOaSharedRequest` | `textType` | `string` | Text content type |
| `ResolveOaSharedRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOaSharedHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOaSharedHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOaSharedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOaSharedHttp` | `credential` | `secret` | Credential |
| `ResolveOaSharedHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOaSharedHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOaSharedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOaSharedHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOaSharedHttp` | `credentialName` | `string` | Credential name |
| `ResolveOaSharedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOaSharedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOaSharedHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOaSharedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOaSharedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOaSharedHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOaSharedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOaSharedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOaSharedHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOaSharedHttp` | `maxBody` | `number` | Largest body |
| `ResolveOaSharedHttp` | `maxHead` | `number` | Largest head |
| `ResolveOaSharedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOaSharedHttp` | `pool` | `string` | Connection pool |
| `ResolveOaSharedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOaSharedHttp` | `port` | `number` | Port |
| `ResolveOaSharedHttp` | `recvBytes` | `number` | Read size |
| `ResolveOaSharedHttp` | `serverName` | `string` | Server name |
| `ResolveOaSharedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOaSharedHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOaSharedHttp` | `streams` | `[string]` | Streams |
| `ResolveOaSharedHttp` | `targetPattern` | `string` | Target |
| `ResolveOaSharedHttp` | `tls` | `boolean` | TLS |
| `ResolveOaSharedHttp` | `tokenPattern` | `string` | Token |
| `ResolveOaSharedHttp` | `valuePattern` | `string` | Header value |
| `ResolveOaOwnWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveOaOwnRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveOaOwnRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveOaOwnRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveOaOwnRequest` | `formType` | `string` | Form content type |
| `ResolveOaOwnRequest` | `hostEnv` | `string` | Host variable |
| `ResolveOaOwnRequest` | `jsonType` | `string` | JSON content type |
| `ResolveOaOwnRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveOaOwnRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveOaOwnRequest` | `paginations` | `[string]` | Paginations |
| `ResolveOaOwnRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveOaOwnRequest` | `textType` | `string` | Text content type |
| `ResolveOaOwnRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveOaOwnHttp` | `alpn` | `[string]` | ALPN |
| `ResolveOaOwnHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveOaOwnHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveOaOwnHttp` | `credential` | `secret` | Credential |
| `ResolveOaOwnHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveOaOwnHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveOaOwnHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveOaOwnHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveOaOwnHttp` | `credentialName` | `string` | Credential name |
| `ResolveOaOwnHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveOaOwnHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveOaOwnHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveOaOwnHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveOaOwnHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveOaOwnHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveOaOwnHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveOaOwnHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveOaOwnHttp` | `lengthPattern` | `string` | Content length |
| `ResolveOaOwnHttp` | `maxBody` | `number` | Largest body |
| `ResolveOaOwnHttp` | `maxHead` | `number` | Largest head |
| `ResolveOaOwnHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveOaOwnHttp` | `pool` | `string` | Connection pool |
| `ResolveOaOwnHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveOaOwnHttp` | `port` | `number` | Port |
| `ResolveOaOwnHttp` | `recvBytes` | `number` | Read size |
| `ResolveOaOwnHttp` | `serverName` | `string` | Server name |
| `ResolveOaOwnHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveOaOwnHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveOaOwnHttp` | `streams` | `[string]` | Streams |
| `ResolveOaOwnHttp` | `targetPattern` | `string` | Target |
| `ResolveOaOwnHttp` | `tls` | `boolean` | TLS |
| `ResolveOaOwnHttp` | `tokenPattern` | `string` | Token |
| `ResolveOaOwnHttp` | `valuePattern` | `string` | Header value |
| `ResolveLmWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmAtWait` | `delayMs` | `number` | Delay (ms) |
| `ResolveLmRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveLmRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveLmRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveLmRequest` | `formType` | `string` | Form content type |
| `ResolveLmRequest` | `hostEnv` | `string` | Host variable |
| `ResolveLmRequest` | `jsonType` | `string` | JSON content type |
| `ResolveLmRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveLmRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveLmRequest` | `paginations` | `[string]` | Paginations |
| `ResolveLmRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveLmRequest` | `textType` | `string` | Text content type |
| `ResolveLmRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveLmAtRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ResolveLmAtRequest` | `bytesType` | `string` | Bytes content type |
| `ResolveLmAtRequest` | `formEncoding` | `string` | Form encoding |
| `ResolveLmAtRequest` | `formType` | `string` | Form content type |
| `ResolveLmAtRequest` | `hostEnv` | `string` | Host variable |
| `ResolveLmAtRequest` | `jsonType` | `string` | JSON content type |
| `ResolveLmAtRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ResolveLmAtRequest` | `nextMarkers` | `[string]` | Next markers |
| `ResolveLmAtRequest` | `paginations` | `[string]` | Paginations |
| `ResolveLmAtRequest` | `queryEncoding` | `string` | Query encoding |
| `ResolveLmAtRequest` | `textType` | `string` | Text content type |
| `ResolveLmAtRequest` | `timeoutMs` | `number` | Request timeout |
| `ResolveLmHttp` | `alpn` | `[string]` | ALPN |
| `ResolveLmHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveLmHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveLmHttp` | `credential` | `secret` | Credential |
| `ResolveLmHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveLmHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveLmHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveLmHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveLmHttp` | `credentialName` | `string` | Credential name |
| `ResolveLmHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveLmHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveLmHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveLmHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveLmHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveLmHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveLmHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveLmHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveLmHttp` | `lengthPattern` | `string` | Content length |
| `ResolveLmHttp` | `maxBody` | `number` | Largest body |
| `ResolveLmHttp` | `maxHead` | `number` | Largest head |
| `ResolveLmHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveLmHttp` | `pool` | `string` | Connection pool |
| `ResolveLmHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveLmHttp` | `port` | `number` | Port |
| `ResolveLmHttp` | `recvBytes` | `number` | Read size |
| `ResolveLmHttp` | `serverName` | `string` | Server name |
| `ResolveLmHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveLmHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveLmHttp` | `streams` | `[string]` | Streams |
| `ResolveLmHttp` | `targetPattern` | `string` | Target |
| `ResolveLmHttp` | `tls` | `boolean` | TLS |
| `ResolveLmHttp` | `tokenPattern` | `string` | Token |
| `ResolveLmHttp` | `valuePattern` | `string` | Header value |
| `ResolveLmAtHttp` | `alpn` | `[string]` | ALPN |
| `ResolveLmAtHttp` | `bodyMethods` | `[string]` | Body methods |
| `ResolveLmAtHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ResolveLmAtHttp` | `credential` | `secret` | Credential |
| `ResolveLmAtHttp` | `credentialEncode` | `string` | Credential encode |
| `ResolveLmAtHttp` | `credentialHeader` | `string` | Credential header |
| `ResolveLmAtHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ResolveLmAtHttp` | `credentialIn` | `string` | Credential placement |
| `ResolveLmAtHttp` | `credentialName` | `string` | Credential name |
| `ResolveLmAtHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ResolveLmAtHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ResolveLmAtHttp` | `credentialScope` | `string` | Credential scope |
| `ResolveLmAtHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ResolveLmAtHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ResolveLmAtHttp` | `hexDigits` | `string` | Hex digits |
| `ResolveLmAtHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ResolveLmAtHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ResolveLmAtHttp` | `lengthPattern` | `string` | Content length |
| `ResolveLmAtHttp` | `maxBody` | `number` | Largest body |
| `ResolveLmAtHttp` | `maxHead` | `number` | Largest head |
| `ResolveLmAtHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ResolveLmAtHttp` | `pool` | `string` | Connection pool |
| `ResolveLmAtHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ResolveLmAtHttp` | `port` | `number` | Port |
| `ResolveLmAtHttp` | `recvBytes` | `number` | Read size |
| `ResolveLmAtHttp` | `serverName` | `string` | Server name |
| `ResolveLmAtHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ResolveLmAtHttp` | `statusLinePattern` | `string` | Status line |
| `ResolveLmAtHttp` | `streams` | `[string]` | Streams |
| `ResolveLmAtHttp` | `targetPattern` | `string` | Target |
| `ResolveLmAtHttp` | `tls` | `boolean` | TLS |
| `ResolveLmAtHttp` | `tokenPattern` | `string` | Token |
| `ResolveLmAtHttp` | `valuePattern` | `string` | Header value |
| `SnapResolve` | `maxTextChars` | `number` | Longest text sent whole |

### `std-vector-sources`

read where orb's embedding vectors live and which embedding provider is configured. SOURCES { paths } reads the environment the Rust embedder read (ALMADAR_VECTORS_DIR, HOME, EMBEDDING_PROVIDER, EMBEDDING_API_KEY, OPENAI_API_KEY, OPEN_ROUTER_API_KEY, EMBEDDING_MODEL, LMSTUDIO_EMBEDDING_MODEL) and each package snapshot path in order (a file that does not exist is an empty bytes value; any other read failure is a refusal), then answers SOURCES_READY { snapshots, snapshotPaths, userDir, userAnchor, providerModel, providerKind, embedModel } for std-vector-resolve: userDir is ALMADAR_VECTORS_DIR, else HOME/.almadar/vectors, and userAnchor says which (`env` or `home`), the anchor the user store is addressed under; providerKind selects the embedding instance (openrouter-shared, openrouter-own, openai-shared, openai-own, lmstudio, empty without a provider; openai and openrouter need a key); providerModel is the model it produces and embedModel the name it is asked for. USER_STORE_NEEDED { model, path } answers USER_STORE_READ { data } with the user store file (empty bytes when it does not exist), read under ALMADAR_VECTORS_DIR when set, else under ~/.almadar/vectors. SOURCES_REFUSED { code, detail } carries a failed read.

```clojure
uses VectorSources from "std/behaviors/std-vector-sources"
```

Entity: `SourcesRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `VectorSources` | `SOURCES`, `USER_STORE_NEEDED`, `SRC_USER_READ`, `SRC_USER_ABSENT`, `SRC_SECRET`, `SRC_FAILED`, `SRC_ENV`, `SRC_NEXT`, `SRC_PLACE`, `SRC_SNAPSHOT_READ`, `SRC_SNAPSHOT_ABSENT` | `SRC_ENV`, `SRC_NEXT`, `SRC_PLACE`, `SOURCES_READY`, `USER_STORE_READ`, `SOURCES_REFUSED` |

### `std-vector-store`

read ORBVEC embedding stores (the orb vector store, one sorted int8-quantized file per scope) over bytes/*, hash/sha 256, array/* and math/*. VECTOR_LOOKUP_MANY { stores, model, texts } takes the layered store files as bytes in lookup order (package snapshots first, the user store last; an empty bytes value is a missing file and is skipped), validates each store once (magic, version, header, length, strict key order), requires one model and dims across them, and looks every text's key sha256(model, NUL, text) up by binary search, first store winning. It answers VECTOR_RESOLVED { model, entries } with one { found, dims, scale, vector } per text in order, the vector decoded as int8 * scale / 127 where scale is what Rust reads a stored binary32 scale back as (its decimal text parsed as a double), exact over the whole range through std-sig6; VECTOR_REFUSED { code, detail } carries the ORB_VECTOR_* code of the first refusal. VECTOR_LOOKUP { stores, model, text } is the same for one text and answers VECTOR_FOUND { model, dims, scale, vector } or VECTOR_MISSED { model }. A text no store holds is a miss for the caller to embed through std-llm. Read side only: writing, locking and quantizing are std-vector-write and std-vector-quantize.

```clojure
uses VectorStore from "std/behaviors/std-vector-store"
```

Entity: `VectorRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StoreF32` | `F32_ENCODE`, `F32_DONE` | `F32_DONE`, `F32_ENCODED`, `F32_REFUSED` |
| `StoreSig6` | `SIG6`, `BIGCMP_ANSWERED`, `F32_ENCODED`, `F32_REFUSED` | `BIGCMP_BATCH`, `F32_ENCODE`, `SIG6_DONE`, `SIG6_REFUSED` |
| `StoreBigCmp` | `BIGCMP_BATCH`, `BIGCMP_DONE` | `BIGCMP_DONE`, `BIGCMP_ANSWERED` |
| `VectorLookup` | `VECTOR_LOOKUP`, `VECTOR_LOOKUP_MANY`, `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6_DONE`, `SIG6_REFUSED` | `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6`, `VECTOR_FOUND`, `VECTOR_MISSED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED` |

### `std-vector-write`

write embedding vectors into an ORBVEC user store the way insert_many does. VECTOR_WRITE { path, anchor, model, records } quantizes through std-vector-quantize, creates the directory, takes the writer lock path.lock by exclusive create, reads the store, has std-vector-store validate it, refuses a model or dims that differ from the stored ones (ORB_VECTOR_MODEL_MISMATCH, ORB_VECTOR_DIMS_MISMATCH), merges (an incoming record wins a shared key, a later incoming duplicate wins an earlier one), keeps strictly ascending key order by inserting the sorted incoming records into the existing ones with a binary search, checks that the merged bytes fit the header it writes (else ORB_VECTOR_CORRUPT, nothing written), writes path.tmp.<pid> (its own temp file) and renames it over the store, then removes the lock. The store is addressed under the anchor the caller declares, the way std-vector-sources reads it: `anchor` is `env` for the directory ALMADAR_VECTORS_DIR names (each file by its base name under that anchor) and `home` for ~/.almadar/vectors; `path` is the same file as an absolute path, used in messages and answers only. VECTOR_WRITTEN { path, count } carries the total records; VECTOR_WRITE_REFUSED { code, detail } carries any refusal after the lock was released. A held lock is waited on with the Rust backoff (5 ms doubling to 100 ms, delayed through std-delay whose resolution is its 100 ms deadline check) until 180 s, then ORB_VECTOR_LOCKED; a lock whose recorded pid is gone (kill -0), or that records no pid and is older than 120 s (its writer died before stamping it), is renamed aside and removed; a lock held by a live pid is never broken, however old.

```clojure
uses VectorWrite from "std/behaviors/std-vector-write"
```

Entity: `VectorWriteRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WriteF32` | `F32_ENCODE`, `F32_DONE` | `F32_DONE`, `F32_ENCODED`, `F32_REFUSED` |
| `WriteSig6` | `SIG6`, `BIGCMP_ANSWERED`, `F32_ENCODED`, `F32_REFUSED` | `BIGCMP_BATCH`, `F32_ENCODE`, `SIG6_DONE`, `SIG6_REFUSED` |
| `WriteBigCmp` | `BIGCMP_BATCH`, `BIGCMP_DONE` | `BIGCMP_DONE`, `BIGCMP_ANSWERED` |
| `WriteQuantize` | `QUANTIZE`, `F32_ENCODED`, `F32_REFUSED`, `SIG6_DONE`, `SIG6_REFUSED` | `F32_ENCODE`, `SIG6`, `QUANTIZED`, `QUANTIZE_REFUSED` |
| `WriteDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `WriteStore` | `VECTOR_LOOKUP`, `VECTOR_LOOKUP_MANY`, `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6_DONE`, `SIG6_REFUSED` | `VECTOR_MANY_PARSED`, `VECTOR_MANY_SEARCHED`, `VECTOR_MANY_LOOKED`, `SIG6`, `VECTOR_FOUND`, `VECTOR_MISSED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED` |
| `VectorWrite` | `VECTOR_WRITE`, `QUANTIZED`, `QUANTIZE_REFUSED`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `LOCK_FAILED`, `FD_CLOSED`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `KILL_SPAWNED`, `KILL_EXITED`, `KILL_SPAWN_FAILED`, `LOCK_STALE`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_RETRY`, `ELAPSED`, `STORE_READ`, `STORE_READ_FAILED`, `VECTOR_RESOLVED`, `VECTOR_REFUSED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `TMP_WRITTEN`, `WRITE_FAILED`, `RENAMED`, `LOCK_REMOVED` | `QUANTIZE`, `VECTOR_LOOKUP_MANY`, `DIR_READY`, `IO_FAILED`, `LOCK_TAKEN`, `PID_READ`, `PID_FAILED`, `LOCK_STAMPED`, `LOCK_STATTED`, `LOCK_BUSY`, `LOCK_PID_READ`, `LOCK_RETRY`, `LOCK_STALE`, `KILL_SPAWNED`, `KILL_SPAWN_FAILED`, `KILL_EXITED`, `LOCK_ASIDE`, `STALE_REMOVED`, `LOCK_WAIT`, `LOCK_FAILED`, `FD_CLOSED`, `STORE_READ`, `STORE_READ_FAILED`, `TMP_WRITTEN`, `RENAMED`, `WRITE_FAILED`, `LOCK_REMOVED`, `CHECKED`, `HEADER_REFUSED`, `MERGED`, `VECTOR_WRITTEN`, `VECTOR_WRITE_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WriteDelay` | `delayMs` | `number` | Delay (ms) |
| `VectorWrite` | `epoch` | `datetime` | Epoch |

### `std-weight-validator`

a constraint-checking atom for model weights, applying the same discipline as the zero-warning validator to weights: constrained and checked, not trusted (Almadar_Intelligence_Ladder.md §7.5). Checks a candidate weight tensor against three pure predicate constraints — magnitude bounds (every element's absolute value must clear maxMagnitude), forbidden regions (excluded [min,max] bands no weight may land in even within the magnitude bound), and a regression threshold against a baseline tensor (per-element drift must not exceed regressionThreshold; 0 disables the check) — and reports every violated check with its detail. Emits WEIGHTS_ACCEPTED when all three checks clear, or WEIGHTS_REJECTED carrying the full violations list otherwise. Pure circuit logic: predicates and comparisons only, no ML compute, no model call.

```clojure
uses WeightValidator from "std/behaviors/std-weight-validator"
```

Entity: `WeightValidation` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WeightValidatorRun` | `VALIDATE_WEIGHTS`, `RESET` | `WEIGHTS_ACCEPTED`, `WEIGHTS_REJECTED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WeightValidatorRun` | `forbiddenRegions` | `[Range]` | Forbidden regions |
| `WeightValidatorRun` | `maxMagnitude` | `float` | Max weight magnitude |
| `WeightValidatorRun` | `regressionThreshold` | `float` | Regression threshold |

<a id="organisms"></a>

## organism

### `std-escalating-decision`

the intelligence ladder itself, as one reusable composition. One request enters at DECIDE and falls through the rungs in order — R0 exact check, R1 table lookup, R3 retrieval, R4 learned inference, R5 generative classification — each rung handing off to the next by abstaining, until one proves the answer. Exits DECIDED, tagged with which rung answered (rung, confidence, matched, reasoning), or DECISION_FAILED if even the generative floor could not serve it. The escalation is a chain, not a hub: each rung listens directly to the rung above it and projects its own inputs out of the carried request, so the trait graph is a DAG and no event ever returns to a rung that already ran. Domain-agnostic: it knows about candidates and categories, not students or quizzes — grading, routing, matching, moderation, and duplicate detection are all this same molecule with different knobs. R2 (the Beta posterior) is deliberately not in this chain: it is the 'decide what to do next' half of a turn and already lives in std-knowledge-tracing.

```clojure
uses EscalatingDecision from "std/behaviors/std-escalating-decision"
```

Entity: `LadderRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LadderEntry` | `DECIDE`, `RESET` | `RUNGS_RESET`, `RUN_EXACT` |
| `ExactRung` | `CHECK`, `RESET` | `EXACT_MATCHED`, `EXACT_UNMATCHED` |
| `LookupRung` | `LOOKUP`, `RESET` | `KEY_HIT`, `KEY_MISS` |
| `SimilarityRung` | `COMPARE`, `EMBEDDED`, `EMBED_FAILED`, `GATE_MATCHED`, `GATE_ABSTAINED`, `RESET` | `LLM_EMBED`, `SIM_GATE`, `SIMILARITY_MATCHED`, `SIMILARITY_ABSTAINED` |
| `SimilarityGateRung` | `COMPARE_VECTORS` | `SIMILARITY_MATCHED`, `SIMILARITY_ABSTAINED` |
| `InferRung` | `INFER`, `INFERRED_RAW`, `INFER_CALL_FAILED`, `RESET` | `ML_INFER`, `INFERRED`, `INFER_ABSTAINED` |
| `ClassifyRung` | `CLASSIFY`, `CLASSIFIED_RAW`, `CLASSIFY_CALL_FAILED`, `RESET` | `LLM_CLASSIFY`, `CLASSIFIED`, `CLASSIFY_FAILED` |
| `InferMl` | `ML_INFER`, `ML_REPLIED`, `ML_CALL_FAILED` | `ML_INFERRED`, `ML_INFER_FAILED`, `ML_HTTP_SEND` |
| `ClassifyLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `EscEmbedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ESC_EMBED_WAITED`, `TIMER_DUE`, `KEYED_DUE` |
| `EscEmbedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `EscEmbedRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `EscEmbedRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `EscEmbedHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `EscEmbedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ClassifyChatRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `ClassifyChatHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LadderVerdictSink` | `FROM_EXACT`, `FROM_LOOKUP`, `FROM_SIMILARITY`, `FROM_INFER`, `FROM_CLASSIFY`, `FROM_CLASSIFY_FAILURE`, `RESET` | `DECIDED`, `DECISION_FAILED` |
| `NotFoundNotFoundHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ExactRung` | `caseSensitive` | `boolean` | Case sensitive |
| `ExactRung` | `numericTolerance` | `float` | Numeric tolerance |
| `ExactRung` | `trimWhitespace` | `boolean` | Trim whitespace |
| `LookupRung` | `matchField` | `string` | Match field |
| `LookupRung` | `normalize` | `boolean` | Normalize |
| `SimilarityGateRung` | `floor` | `float` | Match floor |
| `SimilarityGateRung` | `margin` | `float` | Match margin |
| `InferRung` | `confidenceFloor` | `float` | Confidence floor |
| `InferRung` | `model` | `string` | Model reference |
| `InferRung` | `outputContract` | `std-ml-infer::OutputContract` | Output contract |
| `ClassifyRung` | `categories` | `[string]` | Categories |
| `ClassifyRung` | `model` | `string` | Model |
| `InferMl` | `traitName` | `string` | Serving trait |
| `ClassifyLlm` | `basePath` | `string` | Chat base path |
| `ClassifyLlm` | `cache` | `boolean` | Response cache |
| `ClassifyLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `ClassifyLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `ClassifyLlm` | `contextReserve` | `number` | Room for the next call |
| `ClassifyLlm` | `contextTokens` | `number` | Context size |
| `ClassifyLlm` | `embedBasePath` | `string` | Embeddings base path |
| `ClassifyLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `ClassifyLlm` | `embedModel` | `string` | Embedding model |
| `ClassifyLlm` | `embedProvider` | `string` | Embedding provider |
| `ClassifyLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `ClassifyLlm` | `firstToolChoice` | `string` | First tool call |
| `ClassifyLlm` | `model` | `string` | Default chat model |
| `ClassifyLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `ClassifyLlm` | `provider` | `string` | Chat provider |
| `ClassifyLlm` | `providerOrder` | `[string]` | Provider order |
| `ClassifyLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `ClassifyLlm` | `providerSort` | `string` | Provider sort |
| `ClassifyLlm` | `reasoning` | `string` | Reasoning switch |
| `ClassifyLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `ClassifyLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `ClassifyLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `ClassifyLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `EscEmbedWait` | `delayMs` | `number` | Delay (ms) |
| `EscEmbedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `EscEmbedRequest` | `bytesType` | `string` | Bytes content type |
| `EscEmbedRequest` | `formEncoding` | `string` | Form encoding |
| `EscEmbedRequest` | `formType` | `string` | Form content type |
| `EscEmbedRequest` | `hostEnv` | `string` | Host variable |
| `EscEmbedRequest` | `jsonType` | `string` | JSON content type |
| `EscEmbedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `EscEmbedRequest` | `nextMarkers` | `[string]` | Next markers |
| `EscEmbedRequest` | `paginations` | `[string]` | Paginations |
| `EscEmbedRequest` | `queryEncoding` | `string` | Query encoding |
| `EscEmbedRequest` | `textType` | `string` | Text content type |
| `EscEmbedRequest` | `timeoutMs` | `number` | Request timeout |
| `EscEmbedRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `EscEmbedRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `EscEmbedHttp` | `alpn` | `[string]` | ALPN |
| `EscEmbedHttp` | `bodyMethods` | `[string]` | Body methods |
| `EscEmbedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `EscEmbedHttp` | `credential` | `secret` | Credential |
| `EscEmbedHttp` | `credentialEncode` | `string` | Credential encode |
| `EscEmbedHttp` | `credentialHeader` | `string` | Credential header |
| `EscEmbedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `EscEmbedHttp` | `credentialIn` | `string` | Credential placement |
| `EscEmbedHttp` | `credentialName` | `string` | Credential name |
| `EscEmbedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `EscEmbedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `EscEmbedHttp` | `credentialScope` | `string` | Credential scope |
| `EscEmbedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `EscEmbedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `EscEmbedHttp` | `hexDigits` | `string` | Hex digits |
| `EscEmbedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `EscEmbedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `EscEmbedHttp` | `lengthPattern` | `string` | Content length |
| `EscEmbedHttp` | `maxBody` | `number` | Largest body |
| `EscEmbedHttp` | `maxHead` | `number` | Largest head |
| `EscEmbedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `EscEmbedHttp` | `pool` | `string` | Connection pool |
| `EscEmbedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `EscEmbedHttp` | `port` | `number` | Port |
| `EscEmbedHttp` | `recvBytes` | `number` | Read size |
| `EscEmbedHttp` | `serverName` | `string` | Server name |
| `EscEmbedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `EscEmbedHttp` | `statusLinePattern` | `string` | Status line |
| `EscEmbedHttp` | `streams` | `[string]` | Streams |
| `EscEmbedHttp` | `targetPattern` | `string` | Target |
| `EscEmbedHttp` | `tls` | `boolean` | TLS |
| `EscEmbedHttp` | `tokenPattern` | `string` | Token |
| `EscEmbedHttp` | `valuePattern` | `string` | Header value |
| `ClassifyChatRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `ClassifyChatRequest` | `bytesType` | `string` | Bytes content type |
| `ClassifyChatRequest` | `formEncoding` | `string` | Form encoding |
| `ClassifyChatRequest` | `formType` | `string` | Form content type |
| `ClassifyChatRequest` | `hostEnv` | `string` | Host variable |
| `ClassifyChatRequest` | `jsonType` | `string` | JSON content type |
| `ClassifyChatRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `ClassifyChatRequest` | `nextMarkers` | `[string]` | Next markers |
| `ClassifyChatRequest` | `paginations` | `[string]` | Paginations |
| `ClassifyChatRequest` | `queryEncoding` | `string` | Query encoding |
| `ClassifyChatRequest` | `textType` | `string` | Text content type |
| `ClassifyChatRequest` | `timeoutMs` | `number` | Request timeout |
| `ClassifyChatHttp` | `alpn` | `[string]` | ALPN |
| `ClassifyChatHttp` | `bodyMethods` | `[string]` | Body methods |
| `ClassifyChatHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ClassifyChatHttp` | `credential` | `secret` | Credential |
| `ClassifyChatHttp` | `credentialEncode` | `string` | Credential encode |
| `ClassifyChatHttp` | `credentialHeader` | `string` | Credential header |
| `ClassifyChatHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ClassifyChatHttp` | `credentialIn` | `string` | Credential placement |
| `ClassifyChatHttp` | `credentialName` | `string` | Credential name |
| `ClassifyChatHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ClassifyChatHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ClassifyChatHttp` | `credentialScope` | `string` | Credential scope |
| `ClassifyChatHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ClassifyChatHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ClassifyChatHttp` | `hexDigits` | `string` | Hex digits |
| `ClassifyChatHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ClassifyChatHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ClassifyChatHttp` | `lengthPattern` | `string` | Content length |
| `ClassifyChatHttp` | `maxBody` | `number` | Largest body |
| `ClassifyChatHttp` | `maxHead` | `number` | Largest head |
| `ClassifyChatHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ClassifyChatHttp` | `pool` | `string` | Connection pool |
| `ClassifyChatHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ClassifyChatHttp` | `port` | `number` | Port |
| `ClassifyChatHttp` | `recvBytes` | `number` | Read size |
| `ClassifyChatHttp` | `serverName` | `string` | Server name |
| `ClassifyChatHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ClassifyChatHttp` | `statusLinePattern` | `string` | Status line |
| `ClassifyChatHttp` | `streams` | `[string]` | Streams |
| `ClassifyChatHttp` | `targetPattern` | `string` | Target |
| `ClassifyChatHttp` | `tls` | `boolean` | TLS |
| `ClassifyChatHttp` | `tokenPattern` | `string` | Token |
| `ClassifyChatHttp` | `valuePattern` | `string` | Header value |
| `NotFoundNotFoundHero` | `alignment` | `string` | Alignment |
| `NotFoundNotFoundHero` | `backdropContent` | `render-ui` | Backdrop |
| `NotFoundNotFoundHero` | `backgroundPosition` | `string` | Background photo focus |
| `NotFoundNotFoundHero` | `backgroundSrc` | `string` | Background photo |
| `NotFoundNotFoundHero` | `command` | `string` | Command |
| `NotFoundNotFoundHero` | `copyContent` | `render-ui` | Copy block |
| `NotFoundNotFoundHero` | `edgeBottom` | `string` | Bottom edge |
| `NotFoundNotFoundHero` | `edgeColor` | `string` | Edge fill |
| `NotFoundNotFoundHero` | `edgeTop` | `string` | Top edge |
| `NotFoundNotFoundHero` | `eyebrow` | `string` | Eyebrow |
| `NotFoundNotFoundHero` | `headline` | `string` | Headline |
| `NotFoundNotFoundHero` | `height` | `string` | Height |
| `NotFoundNotFoundHero` | `illustration` | `string` | Illustration |
| `NotFoundNotFoundHero` | `illustrationContent` | `render-ui` | Illustration block |
| `NotFoundNotFoundHero` | `landmark` | `string` | Landmark |
| `NotFoundNotFoundHero` | `lede` | `string` | Supporting text |
| `NotFoundNotFoundHero` | `look` | `string` | Look |
| `NotFoundNotFoundHero` | `mediaAlt` | `string` | Media alt text |
| `NotFoundNotFoundHero` | `mediaContent` | `render-ui` | Media block |
| `NotFoundNotFoundHero` | `mediaPosition` | `string` | Media position |
| `NotFoundNotFoundHero` | `mediaSrc` | `string` | Media image |
| `NotFoundNotFoundHero` | `primaryHref` | `string` | Primary action link |
| `NotFoundNotFoundHero` | `primaryLabel` | `string` | Primary action label |
| `NotFoundNotFoundHero` | `reveal` | `string` | Reveal |
| `NotFoundNotFoundHero` | `secondaryHref` | `string` | Secondary action link |
| `NotFoundNotFoundHero` | `secondaryLabel` | `string` | Secondary action label |
| `NotFoundNotFoundHero` | `sideContent` | `render-ui` | Side-by-side body |
| `NotFoundNotFoundHero` | `stackedContent` | `render-ui` | Stacked body |
| `NotFoundNotFoundHero` | `surface` | `string` | Surface |
| `NotFoundNotFoundHero` | `texture` | `boolean` | Texture |

### `std-knowledge-tracing`

turns one true/false observation ('did the learner get this right?') into a tracked belief about mastery, and captures the same observation as a labeled training example in the same motion. Composes std-ml-posterior (the R2 statistical rung — a Beta-Bernoulli belief over an unknown success rate) with std-ml-label-capture: every posterior verdict — MASTERY_REACHED, REMEDIATION_NEEDED, or the abstain EVIDENCE_INSUFFICIENT — becomes a persisted labeled example (the input skill, the posterior's own verdict, and the ground-truth outcome that produced it), so a cheaper rung can later be trained to reproduce the same call without running the statistics. Domain-agnostic: it knows about skills and observations, not students, quizzes, or courses. One instance tracks one belief (e.g. one learner × one skill); the host composes as many instances as it has beliefs to hold.

```clojure
uses KnowledgeTracing from "std/behaviors/std-knowledge-tracing"
```

Entity: `KnowledgeState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ObservationRelay` | `OBSERVE_SKILL`, `VERDICT_REACHED` | `OBSERVATION_MADE`, `CAPTURE_LABEL` |
| `PosteriorTracker` | `OBSERVE`, `OBSERVE_COUNTS`, `POSTERIOR_DECIDE` | `MASTERY_REACHED`, `REMEDIATION_NEEDED`, `EVIDENCE_INSUFFICIENT`, `POSTERIOR_DECIDE` |
| `Labels` | `CAPTURE`, `LABEL_WRITE_FAILED` | `LABEL_CAPTURED`, `LABEL_CAPTURE_REJECTED`, `LABEL_WRITE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PosteriorTracker` | `intervalWidthMax` | `float` | Max credible-interval width |
| `PosteriorTracker` | `masteryFloor` | `float` | Mastery floor |
| `PosteriorTracker` | `priorAlpha` | `float` | Prior alpha |
| `PosteriorTracker` | `priorBeta` | `float` | Prior beta |
| `PosteriorTracker` | `remediationCeiling` | `float` | Remediation ceiling |
| `PosteriorTracker` | `sampleCount` | `int` | Posterior sample count |
| `Labels` | `sampleRate` | `float` | Sample rate |
| `Labels` | `sink` | `string` | Label sink |

---

← [Developer tools](../../reference/behaviors/dev.md) · [AVL](../../reference/avl.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/ml)
