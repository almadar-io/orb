<!-- Generated from the Orb site docs (/docs/reference/operators/flow) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Async, composition and contracts

Every operator a .lolo program can call, from the canonical registry the compiler bakes.

Namespaces on this page: `behavior/`, `compose/`, `trace/`.

<a id="behavior"></a>

## behavior/

### `behavior/call`

Call a behavior service action. Returns the ServiceCallResult union — resolves to the specific member when the (behavior, action) pair is a literal.

```clojure
(behavior/call behavior action)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `behavior` | `string` | Behavior name |
| `action` | `string` | Action name (variadic) |

Returns: `ServiceCallResult` · Runs on: `any`

**Example**

```clojure
(behavior/call "user-service" "login")
```

### `behavior/compose`

Compose N orbitals into one application schema. Wires events, picks layout, generates pages.

```clojure
(behavior/compose orbitals)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbitals` | `array` | Array of orbital definitions |

Returns: `object`

**Example**

```clojure
(behavior/compose [{"name": "home"} {"name": "settings"}])
```

### `behavior/detect-layout`

Auto-detect layout from orbital count and wiring topology. Returns single, tabs, sidebar, dashboard, or wizard-flow.

```clojure
(behavior/detect-layout orbitals)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `orbitals` | `array` | Array of orbitals (variadic) |

Returns: `string`

**Example**

```clojure
(behavior/detect-layout [{"name": "a"} {"name": "b"}]) // => "tabs"
```

### `behavior/instantiate`

Instantiate a behavior from the registry at runtime (meta-programming). Equivalent to compile-time `uses` but dynamic — the behavior name is a runtime value. Applies the same override surface (linkedEntity, events, config, fields).

```clojure
(behavior/instantiate behavior config)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `behavior` | `string` | Behavior name |
| `config` | `object` | Configuration object (variadic) |

Returns: `BuilderResult` · Runs on: `any`

**Example**

```clojure
(behavior/instantiate "my-behavior" {})
```

### `behavior/pipe`

Left-to-right composition. Each step receives the previous result as its first arg.

```clojure
(behavior/pipe value fn)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Initial value |
| `fn` | `lambda` | Transform function (variadic) |

Returns: `any`

**Example**

```clojure
(behavior/pipe 5 (fn x (+ "x" 1))) // => 6
```

### `behavior/wire`

Apply cross-orbital event wiring. Adds external emits/listens to inline traits.

```clojure
(behavior/wire traits routes)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `traits` | `array` | Array of traits |
| `routes` | `array` | Array of event routes |

Returns: `array`

**Example**

```clojure
(behavior/wire [{"name": "t1"} {"name": "t2"}] [])
```

<a id="compose"></a>

## compose/

### `compose/compose-all`

Compose all orbitals in the workspace into a single schema. Backed by composeBehaviors.

```clojure
(compose/compose-all)
```

Returns: `ComposeAllResult` · Runs on: `any`

**Example**

```clojure
(compose/compose-all) // => {}
```

### `compose/compose-children`

Compose child orbitals under a parent for recursive builds.

```clojure
(compose/compose-children parent)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `parent` | `object` | Parent orbital |

Returns: `ComposeChildrenResult` · Runs on: `any`

**Example**

```clojure
(compose/compose-children "GameScreenOrbital") // => {}
```

<a id="trace"></a>

## trace/

### `trace/emit`

Emit a structured trace event for observability (115 call sites in rabit today).

```clojure
(trace/emit event)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `event` | `string` | Event name |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(trace/emit "cache-hit")
```

### `trace/log`

Log a message at the given level.

```clojure
(trace/log level msg)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `level` | `string` | Log level |
| `msg` | `string` | Message text |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(trace/log "info" "Processing started")
```

---

← [Validation](../../reference/operators/validate.md) · [Randomness](../../reference/operators/random.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/operators/flow)
