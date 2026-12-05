<!-- Generated from the Orb site docs (/docs/reference/operators/host) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Host: memory, sessions, workspace, OS

Every operator a .lolo program can call, from the canonical registry the compiler bakes.

Namespaces on this page: `browser/`, `i18n/`, `lolo/`, `memory/`, `os/`, `session/`, `workspace/`.

<a id="browser"></a>

## browser/

### `browser/clipboard-read`

Read text from the system clipboard (navigator.clipboard.readText / host clipboard). Requires a user gesture and clipboard permission. Resolves with the clipboard text via the trailing { emit } envelope.

```clojure
(browser/clipboard-read)
```

Returns: `string` · Runs on: `client`

**Example**

```clojure
(browser/clipboard-read) // => "clipboard text"
```

### `browser/clipboard-write`

Write text to the system clipboard (navigator.clipboard.writeText / host clipboard). Requires a user gesture. Emits success/failure via the trailing { emit } envelope.

```clojure
(browser/clipboard-write text)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `text` | `string` | Text to write |

Returns: `void` · Runs on: `client`

**Example**

```clojure
(browser/clipboard-write "copied")
```

### `browser/geolocation-current`

Read the current device position (navigator.geolocation.getCurrentPosition / host geolocation). Requires location permission. Resolves with { latitude, longitude, accuracy } via the trailing { emit } envelope.

```clojure
(browser/geolocation-current options)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `options` | `{'kind': 'object', 'fields': {'enableHighAccuracy': 'string', 'timeout': 'number', 'maximumAge': 'number'}, 'open': True}` | Optional PositionOptions: { enableHighAccuracy?: boolean, timeout?: number, maximumAge?: number } |

Returns: `object` · Runs on: `client`

**Example**

```clojure
(browser/geolocation-current) // => {"latitude": 37.77, "longitude": -122.41, "accuracy": 100}
```

### `browser/open-file-picker`

Open the OS file picker (window.showOpenFilePicker / host dialog). Resolves with the selected file metadata list, or emits failure when the user cancels or the capability is denied. Async; use the trailing { emit } envelope for success/failure events.

```clojure
(browser/open-file-picker options)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `options` | `{'kind': 'object', 'fields': {'multiple': 'string', 'accept': 'string'}, 'open': True}` | Optional picker config: { multiple?: boolean, accept?: string, types?: Array<{description, accept}> } |

Returns: `array` · Runs on: `client`

**Example**

```clojure
(browser/open-file-picker) // => [{"name": "file.txt", "size": 1024, "type": "text/plain", "lastModified": 1234567890}]
```

### `browser/push-subscribe`

Subscribe this browser to Web Push notifications: registers the shared push service worker, fetches the VAPID public key from the host (/api/push/vapid-public-key — no key material in the schema), and calls PushManager.subscribe. Requires notification permission (user gesture). Resolves with the flat subscription credentials { endpoint, p256dh, auth } via the trailing { emit } envelope — persist them on an owner-scoped entity row and pass them back to the push.send service as subscription: { endpoint, keys: { p256dh, auth } }. Emits failure when the Push API is unavailable, permission is denied, or the host has no VAPID key configured.

```clojure
(browser/push-subscribe)
```

Returns: `object` · Runs on: `client`

**Example**

```clojure
(browser/push-subscribe) // => {"endpoint": "https://...", "p256dh": "...", "auth": "..."}
```

<a id="i18n"></a>

## i18n/

### `i18n/t`

The active locale's message for a catalog key, with {{placeholders}} filled from params

```clojure
(i18n/t key params)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `key` | `string` | Catalog key (a string literal) |
| `params` | `object` | Values for the message {{placeholders}} |

Returns: `string`

**Example**

```clojure
(i18n/t "posts.count" {"n":3}) // => "3 posts"
```

<a id="lolo"></a>

## lolo/

### `lolo/emit-body`

Emit a .lolo orbital body from the LLM (free-lolo path). Returns the emitted lolo source.

```clojure
(lolo/emit-body prompt context config)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `prompt` | `string` | Generation prompt |
| `context` | `object` | Emission context |
| `config` | `object` | Emission configuration |

Returns: `LoloEmitResult` · Runs on: `any`

**Example**

```clojure
(lolo/emit-body "PlayerOrbital" {"topics":["game/2d"]} "player ship with movement")
```

<a id="memory"></a>

## memory/

### `memory/list`

List all memories, optionally filtered by category.

```clojure
(memory/list category)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `category` | `string` | Memory category filter |

Returns: `array`

**Example**

```clojure
(memory/list)
```

### `memory/recall`

Search memories by semantic query. Returns matching memory records.

```clojure
(memory/recall query)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `query` | `string` | Semantic search query |

Returns: `array`

**Example**

```clojure
(memory/recall "important events")
```

### `memory/store`

Store a new memory. Returns the new memory ID.

```clojure
(memory/store content category)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `content` | `string` | Memory content |
| `category` | `string` | Memory category |

Returns: `string` · Runs on: `any`

**Example**

```clojure
(memory/store "User preference" "prefs") // => "mem-abc123"
```

<a id="os"></a>

## os/

### `os/watch-cron`

Register cron schedule. Emits OS_CRON_FIRE events with { expression, timestamp } payload.

```clojure
(os/watch-cron expression)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `expression` | `string` | Cron expression |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(os/watch-cron "0 0 * * *")
```

### `os/watch-env`

Register environment variable watcher. Emits OS_ENV_CHANGED events with { variable, oldValue, newValue } payload.

```clojure
(os/watch-env name)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `name` | `string` | Environment variable name |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(os/watch-env "DATABASE_URL")
```

### `os/watch-files`

Register file system watcher. Emits OS_FILE_MODIFIED, OS_FILE_CREATED, OS_FILE_DELETED events with { path, name, dir, timestamp } payload.

```clojure
(os/watch-files path)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `path` | `string` | Directory path (variadic) |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(os/watch-files "/tmp")
```

### `os/watch-port`

Register port monitor. Emits OS_PORT_OPENED, OS_PORT_CLOSED events with { port, protocol, pid, address } payload.

```clojure
(os/watch-port port)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `port` | `number` | Port number (variadic) |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(os/watch-port 8080)
```

### `os/watch-process`

Register process monitor. Emits OS_PROCESS_EXITED, OS_PROCESS_STARTED events with { pid, name, exitCode, signal, args, duration } payload.

```clojure
(os/watch-process pid)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `pid` | `number` | Process ID (variadic) |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(os/watch-process 12345)
```

### `os/watch-signal`

Register OS signal handler. Emits OS_SIGNAL_USR1, OS_SIGNAL_HUP, etc. with { pid, timestamp } payload.

```clojure
(os/watch-signal signal)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `signal` | `string` | Signal name |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(os/watch-signal "SIGUSR1")
```

<a id="session"></a>

## session/

### `session/append-history`

Append an entry to the per-orbital conversation history.

```clojure
(session/append-history orbital entry)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbital` | `string` | Orbital name |
| `entry` | `object` | History entry |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(session/append-history "ProductOrbital" {"role":"user","content":"Add a search bar"})
```

### `session/read-analysis`

Read the pre-computed analysis result.

```clojure
(session/read-analysis)
```

Returns: `object`

**Example**

```clojure
(session/read-analysis)
```

### `session/read-errors`

Read validation errors for an orbital.

```clojure
(session/read-errors orbital)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbital` | `string` | Orbital name |

Returns: `array`

**Example**

```clojure
(session/read-errors "validator") // => ["error1"]
```

### `session/read-history`

Read the per-orbital conversation history.

```clojure
(session/read-history orbital)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbital` | `string` | Orbital name |

Returns: `array`

**Example**

```clojure
(session/read-history "chat") // => [{"role" "user"}]
```

### `session/read-memory`

Read the per-orbital memory from the session store.

```clojure
(session/read-memory orbital)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbital` | `string` | Orbital name |

Returns: `object`

**Example**

```clojure
(session/read-memory "agent") // => {"key" "value"}
```

### `session/read-spec`

Read the per-orbital spec.json from the session store.

```clojure
(session/read-spec orbital)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbital` | `string` | Orbital name |

Returns: `object`

**Example**

```clojure
(session/read-spec "game") // => {"version" "1.0"}
```

### `session/write-errors`

Write validation errors for an orbital.

```clojure
(session/write-errors orbital errors)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbital` | `string` | Orbital name |
| `errors` | `array` | Error list |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(session/write-errors "validator" ["error"])
```

### `session/write-memory`

Write per-orbital memory to the session store.

```clojure
(session/write-memory orbital data)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbital` | `string` | Orbital name |
| `data` | `object` | Memory data |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(session/write-memory "ProductOrbital" {"notes":["initial draft"]})
```

### `session/write-spec`

Write the per-orbital spec.json to the session store.

```clojure
(session/write-spec orbital spec)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbital` | `string` | Orbital name |
| `spec` | `object` | Spec object |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(session/write-spec "ProductOrbital" {"goal":"manage products"})
```

<a id="workspace"></a>

## workspace/

### `workspace/archive-orbital`

Archive (remove from active set) an orbital from the workspace.

```clojure
(workspace/archive-orbital name)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `name` | `string` | Orbital name |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(workspace/archive-orbital "my-orbital")
```

### `workspace/exists`

Check if a file exists in the workspace.

```clojure
(workspace/exists path)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `path` | `string` | File path |

Returns: `boolean`

**Example**

```clojure
(workspace/exists "config.json") // => true
```

### `workspace/list-orbitals`

List all orbital names in the workspace.

```clojure
(workspace/list-orbitals)
```

Returns: `array`

**Example**

```clojure
(workspace/list-orbitals) // => ["orbital1" "orbital2"]
```

### `workspace/read-file`

Read a file from the workspace.

```clojure
(workspace/read-file path)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `path` | `string` | File path |

Returns: `string`

**Example**

```clojure
(workspace/read-file "config.json")
```

### `workspace/read-orbital`

Read an orbital definition from the workspace by name.

```clojure
(workspace/read-orbital name)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `name` | `string` | Orbital name |

Returns: `object`

**Example**

```clojure
(workspace/read-orbital "my-orbital")
```

### `workspace/read-plan`

Read the plan snapshot from the workspace.

```clojure
(workspace/read-plan)
```

Returns: `object`

**Example**

```clojure
(workspace/read-plan)
```

### `workspace/read-schema`

Read the composed schema.orb from the workspace.

```clojure
(workspace/read-schema)
```

Returns: `object`

**Example**

```clojure
(workspace/read-schema)
```

### `workspace/write-file`

Write a file to the workspace.

```clojure
(workspace/write-file path content)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `path` | `string` | File path |
| `content` | `any` | Content to write |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(workspace/write-file "orbitals/Product.orb" {"orbitals":[]})
```

### `workspace/write-orbital`

Write an orbital definition to the workspace.

```clojure
(workspace/write-orbital name definition)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `name` | `string` | Orbital name |
| `definition` | `object` | Orbital definition |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(workspace/write-orbital "ProductOrbital" {"name":"ProductOrbital"})
```

### `workspace/write-plan`

Write the plan snapshot to the workspace.

```clojure
(workspace/write-plan plan)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `plan` | `object` | Plan object |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(workspace/write-plan ["create entity","add list page"])
```

### `workspace/write-schema`

Write the composed schema.orb to the workspace.

```clojure
(workspace/write-schema schema)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `schema` | `object` | Schema object |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(workspace/write-schema {"orbitals":[{"name":"ProductOrbital"}]})
```

---

← [Machine learning](../../reference/operators/ml.md) · [Behaviors](../../reference/behaviors.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/operators/host)
