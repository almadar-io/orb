<!-- Generated from the Orb site docs (/docs/reference/operators/core) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Core and effects

Every operator a .lolo program can call, from the canonical registry the compiler bakes.

Namespaces on this page: `/`.

<a id="core"></a>

## Core

### `!=`

Not equal to

```clojure
(!= a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `any` | First value |
| `b` | `any` | Second value |

Returns: `boolean`

**Example**

```clojure
(!= 5 3) // => true
```

### `%`

Modulo (remainder)

```clojure
(% a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | Dividend |
| `b` | `number` | Divisor |

Returns: `number`

**Example**

```clojure
(% 10 3) // => 1
```

### `*`

Multiply numbers

```clojure
(* a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number (variadic) |

Returns: `number`

**Example**

```clojure
(* 3 4) // => 12
```

### `+`

Add numbers

```clojure
(+ a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number (variadic) |

Returns: `number`

**Example**

```clojure
(+ 2 3) // => 5
```

### `-`

Subtract or negate

```clojure
(- a)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | Number (variadic) |

Returns: `number`

**Example**

```clojure
(- 5) // => -5
```

### `/`

Divide numbers

```clojure
(/ a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | Dividend |
| `b` | `number` | Divisor |

Returns: `number`

**Example**

```clojure
(/ 10 2) // => 5
```

### `<`

Less than

```clojure
(< a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number |

Returns: `boolean`

**Example**

```clojure
(< 3 5) // => true
```

### `<=`

Less than or equal

```clojure
(<= a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number |

Returns: `boolean`

**Example**

```clojure
(<= 5 5) // => true
```

### `=`

Equal to

```clojure
(= a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `any` | First value |
| `b` | `any` | Second value |

Returns: `boolean`

**Example**

```clojure
(= 5 5) // => true
```

### `==`

Equal to (canonical .lolo spelling)

```clojure
(== a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `any` | First value |
| `b` | `any` | Second value |

Returns: `boolean`

**Example**

```clojure
(== 5 5) // => true
```

### `>`

Greater than

```clojure
(> a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number |

Returns: `boolean`

**Example**

```clojure
(> 5 3) // => true
```

### `>=`

Greater than or equal

```clojure
(>= a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number |

Returns: `boolean`

**Example**

```clojure
(>= 5 5) // => true
```

### `and`

Logical AND (returns the last truthy value, NOT a boolean — short-circuit)

```clojure
(and a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `boolean` | First condition |
| `b` | `boolean` | Second condition (variadic) |

Returns: `boolean`

**Example**

```clojure
(and true true) // => true
```

### `call-service`

Invoke an external service action. Optional trailing { emit: { success, failure } } options object attaches closed-circuit emit routing (V2 frame contract).

```clojure
(call-service service action)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `service` | `string` | Service name |
| `action` | `string` | Action name (variadic) |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(call-service "email" "send")
```

### `despawn`

Despawn an entity instance (games)

```clojure
(despawn entityId)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `entityId` | `string` | Target entity id (defaults to @entity.id) |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(despawn)
```

### `do`

Sequential execution of multiple effects/expressions

```clojure
(do expr)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `expr` | `any` | Expression (variadic) |

Returns: `any`

**Example**

```clojure
(do (emit "DO_A") (emit "DO_B"))
```

### `emit`

Emit an event onto the bus

```clojure
(emit event)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `event` | `string` | Event key (optional payload follows) |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(emit "DO_UPDATE")
```

### `fetch`

Fetch an entity (by id) or a collection (by filter) from persistence

```clojure
(fetch query)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `query` | `any` | Entity ID or filter |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(fetch "Task" {"id":"t1","emit":{"success":"TASK_LOADED"}})
```

### `fetch-stream`

Stream an LLM or HTTP response, emitting on_message per chunk, success on completion, failure on error

```clojure
(fetch-stream url)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `url` | `string` | Endpoint URL |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(fetch-stream "https://api.example.com/stream")
```

### `fn`

Lambda expression (used for per-item renders and transforms)

```clojure
(fn param body)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `param` | `string` | Parameter name |
| `body` | `any` | Lambda body |

Returns: `function`

**Example**

```clojure
(fn x (> @x.price 100))
```

### `if`

Conditional expression (ternary). Return type is union of branch types.

```clojure
(if cond a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `cond` | `boolean` | Condition to evaluate |
| `a` | `any` | Value if true |
| `b` | `any` | Value if false |

Returns: `any`

**Example**

```clojure
(if true 42 0) // => 42
```

### `let`

Bind local variables for a body expression

```clojure
(let bindings body)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `bindings` | `array` | Variable binding pairs |
| `body` | `any` | Expression using bindings |

Returns: `any`

**Example**

```clojure
(let [["x",10]] ["+","x",1]) // => 15
```

### `list`

Literal array constructor — evaluates each argument and returns them as an array. Lowering wraps a literal list bound for a literal-array slot in `list` so it is unambiguously data, never a call (disambiguates a list whose first element collides with an operator name, e.g. [path method …]).

```clojure
(list ...items)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `...items` | `{'kind': 'sexpr'}` | Items to collect into a literal array |

Returns: `array`

**Example**

```clojure
(list 1 2 3) // => [1 2 3]
```

### `log`

Emit a structured info log line (compiled + runtime)

```clojure
(log value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to log |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(log "User signed in")
```

### `navigate`

Navigate to a route: (navigate path payload? options?) — options carries { crumb } labelling the navigation-stack entry for the target page

```clojure
(navigate path)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `path` | `string` | Route path |

Returns: `void` · Runs on: `client`

**Example**

```clojure
(navigate "/dashboard")
```

### `navigate-back`

Pop the orbital-scoped navigation stack and return to the previous entry

```clojure
(navigate-back)
```

Returns: `void` · Runs on: `client`

**Example**

```clojure
(navigate-back)
```

### `not`

Logical NOT

```clojure
(not value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `boolean` | Boolean value |

Returns: `boolean`

**Example**

```clojure
(not true) // => false
```

### `notify`

Show a notification (in-app, email, push, sms)

```clojure
(notify message)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `message` | `string` | Notification message (variadic) |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(notify "Hello!")
```

### `or`

Logical OR (returns the first truthy value, NOT a boolean — short-circuit)

```clojure
(or a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `boolean` | First value |
| `b` | `boolean` | Second value (variadic) |

Returns: `boolean`

**Example**

```clojure
(or false true) // => true
```

### `path`

Build a dot-separated path string from segments. Used with set effect for dynamic field paths.

```clojure
(path segment)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `segment` | `string` | Path segment (variadic) |

Returns: `string`

**Example**

```clojure
(path "user" "id" "name") // => "user.id.name"
```

### `persist`

Create, update, delete, clear, or batch entity records. Optional trailing { emit: { success, failure } } options object attaches closed-circuit emit routing.

```clojure
(persist operation entity)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `operation` | `string` | Operation type |
| `entity` | `entity` | Entity data (variadic) |

Returns: `void` · Runs on: `server`

**Example**

```clojure
(persist "create" "Task" {"title":"Buy milk"} {"emit":{"success":"TASK_CREATED"}})
```

### `render-ui`

Render a pattern into a UI slot

```clojure
(render-ui pattern slot)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `pattern` | `string` | Pattern name |
| `slot` | `string` | Slot name (variadic) |

Returns: `void` · Runs on: `client`

**Example**

```clojure
(render-ui "button" "primary-slot")
```

### `send-server`

Send an orbital event to the server over WebSocket (client-side; chat/real-time trigger)

```clojure
(send-server event)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `event` | `string` | Event name (variadic) |

Returns: `void` · Runs on: `client`

**Example**

```clojure
(send-server "CHAT_MESSAGE")
```

### `set`

Set a binding to a value

```clojure
(set binding value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `binding` | `string` | Variable name |
| `value` | `any` | Value to set |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(set "count" 42)
```

### `spawn`

Spawn a new entity instance (games)

```clojure
(spawn entity)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `entity` | `entity` | Entity to spawn (variadic) |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(spawn "Bullet" {"x":10,"y":20})
```

### `when`

Conditional effect without an else branch

```clojure
(when condition effect)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `condition` | `any` | Condition to test |
| `effect` | `lambda` | Effect to execute |

Returns: `void`

**Example**

```clojure
(when true (fn x (log "fired")))
```

---

← [Operators](../../reference/operators.md) · [Data](../../reference/operators/data.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/operators/core)
