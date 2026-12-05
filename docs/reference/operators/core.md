<!-- Generated from the Orb site docs (/docs/reference/operators/core) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Core and effects

Every operator a .lolo program can call, from the canonical registry the compiler bakes.

Namespaces on this page: `/`.

<a id="core"></a>

## Core

### `!=`

Not equal to

```lolo
(!= a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `any` | First value |
| `b` | `any` | Second value |

Returns: `boolean`

**Example**

```lolo
(!= 5 3) // => true
```

### `%`

Modulo (remainder)

```lolo
(% a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | Dividend |
| `b` | `number` | Divisor |

Returns: `number`

**Example**

```lolo
(% 10 3) // => 1
```

### `*`

Multiply numbers

```lolo
(* a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number (variadic) |

Returns: `number`

**Example**

```lolo
(* 3 4) // => 12
```

### `+`

Add numbers

```lolo
(+ a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number (variadic) |

Returns: `number`

**Example**

```lolo
(+ 2 3) // => 5
```

### `-`

Subtract or negate

```lolo
(- a)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | Number (variadic) |

Returns: `number`

**Example**

```lolo
(- 5) // => -5
```

### `/`

Divide numbers

```lolo
(/ a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | Dividend |
| `b` | `number` | Divisor |

Returns: `number`

**Example**

```lolo
(/ 10 2) // => 5
```

### `<`

Less than

```lolo
(< a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number |

Returns: `boolean`

**Example**

```lolo
(< 3 5) // => true
```

### `<=`

Less than or equal

```lolo
(<= a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number |

Returns: `boolean`

**Example**

```lolo
(<= 5 5) // => true
```

### `=`

Equal to

```lolo
(= a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `any` | First value |
| `b` | `any` | Second value |

Returns: `boolean`

**Example**

```lolo
(= 5 5) // => true
```

### `==`

Equal to (canonical .lolo spelling)

```lolo
(== a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `any` | First value |
| `b` | `any` | Second value |

Returns: `boolean`

**Example**

```lolo
(== 5 5) // => true
```

### `>`

Greater than

```lolo
(> a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number |

Returns: `boolean`

**Example**

```lolo
(> 5 3) // => true
```

### `>=`

Greater than or equal

```lolo
(>= a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First number |
| `b` | `number` | Second number |

Returns: `boolean`

**Example**

```lolo
(>= 5 5) // => true
```

### `and`

Logical AND (returns the last truthy value, NOT a boolean — short-circuit)

```lolo
(and a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `boolean` | First condition |
| `b` | `boolean` | Second condition (variadic) |

Returns: `boolean`

**Example**

```lolo
(and true true) // => true
```

### `call-service`

Invoke an external service action. Optional trailing { emit: { success, failure } } options object attaches closed-circuit emit routing (V2 frame contract).

```lolo
(call-service service action)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `service` | `string` | Service name |
| `action` | `string` | Action name (variadic) |

Returns: `void` · Runs on: `server`

**Example**

```lolo
(call-service "email" "send")
```

### `despawn`

Despawn an entity instance (games)

```lolo
(despawn entityId)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `entityId` | `string` | Target entity id (defaults to @entity.id) |

Returns: `void` · Runs on: `any`

**Example**

```lolo
(despawn)
```

### `do`

Sequential execution of multiple effects/expressions

```lolo
(do expr)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `expr` | `any` | Expression (variadic) |

Returns: `any`

**Example**

```lolo
(do (emit "DO_A") (emit "DO_B"))
```

### `emit`

Emit an event onto the bus

```lolo
(emit event)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `event` | `string` | Event key (optional payload follows) |

Returns: `void` · Runs on: `any`

**Example**

```lolo
(emit "DO_UPDATE")
```

### `fetch`

Fetch an entity (by id) or a collection (by filter) from persistence

```lolo
(fetch query)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `query` | `any` | Entity ID or filter |

Returns: `void` · Runs on: `server`

**Example**

```lolo
(fetch "Task" {"id":"t1","emit":{"success":"TASK_LOADED"}})
```

### `fetch-stream`

Stream an LLM or HTTP response, emitting on_message per chunk, success on completion, failure on error

```lolo
(fetch-stream url)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `url` | `string` | Endpoint URL |

Returns: `void` · Runs on: `server`

**Example**

```lolo
(fetch-stream "https://api.example.com/stream")
```

### `fn`

Lambda expression (used for per-item renders and transforms)

```lolo
(fn param body)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `param` | `string` | Parameter name |
| `body` | `any` | Lambda body |

Returns: `function`

**Example**

```lolo
(fn x (> @x.price 100))
```

### `if`

Conditional expression (ternary). Return type is union of branch types.

```lolo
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

```lolo
(if true 42 0) // => 42
```

### `let`

Bind local variables for a body expression

```lolo
(let bindings body)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `bindings` | `array` | Variable binding pairs |
| `body` | `any` | Expression using bindings |

Returns: `any`

**Example**

```lolo
(let [["x",10]] ["+","x",1]) // => 15
```

### `list`

Literal array constructor — evaluates each argument and returns them as an array. Lowering wraps a literal list bound for a literal-array slot in `list` so it is unambiguously data, never a call (disambiguates a list whose first element collides with an operator name, e.g. [path method …]).

```lolo
(list ...items)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `...items` | `{'kind': 'sexpr'}` | Items to collect into a literal array |

Returns: `array`

**Example**

```lolo
(list 1 2 3) // => [1 2 3]
```

### `log`

Emit a structured info log line (compiled + runtime)

```lolo
(log value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to log |

Returns: `void` · Runs on: `any`

**Example**

```lolo
(log "User signed in")
```

### `navigate`

Navigate to a route: (navigate path payload? options?) — options carries { crumb } labelling the navigation-stack entry for the target page

```lolo
(navigate path)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `path` | `string` | Route path |

Returns: `void` · Runs on: `client`

**Example**

```lolo
(navigate "/dashboard")
```

### `navigate-back`

Pop the orbital-scoped navigation stack and return to the previous entry

```lolo
(navigate-back)
```

Returns: `void` · Runs on: `client`

**Example**

```lolo
(navigate-back)
```

### `not`

Logical NOT

```lolo
(not value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `boolean` | Boolean value |

Returns: `boolean`

**Example**

```lolo
(not true) // => false
```

### `notify`

Show a notification (in-app, email, push, sms)

```lolo
(notify message)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `message` | `string` | Notification message (variadic) |

Returns: `void` · Runs on: `any`

**Example**

```lolo
(notify "Hello!")
```

### `or`

Logical OR (returns the first truthy value, NOT a boolean — short-circuit)

```lolo
(or a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `boolean` | First value |
| `b` | `boolean` | Second value (variadic) |

Returns: `boolean`

**Example**

```lolo
(or false true) // => true
```

### `path`

Build a dot-separated path string from segments. Used with set effect for dynamic field paths.

```lolo
(path segment)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `segment` | `string` | Path segment (variadic) |

Returns: `string`

**Example**

```lolo
(path "user" "id" "name") // => "user.id.name"
```

### `persist`

Create, update, delete, clear, or batch entity records. Optional trailing { emit: { success, failure } } options object attaches closed-circuit emit routing.

```lolo
(persist operation entity)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `operation` | `string` | Operation type |
| `entity` | `entity` | Entity data (variadic) |

Returns: `void` · Runs on: `server`

**Example**

```lolo
(persist "create" "Task" {"title":"Buy milk"} {"emit":{"success":"TASK_CREATED"}})
```

### `render-ui`

Render a pattern into a UI slot

```lolo
(render-ui pattern slot)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `pattern` | `string` | Pattern name |
| `slot` | `string` | Slot name (variadic) |

Returns: `void` · Runs on: `client`

**Example**

```lolo
(render-ui "button" "primary-slot")
```

### `send-server`

Send an orbital event to the server over WebSocket (client-side; chat/real-time trigger)

```lolo
(send-server event)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `event` | `string` | Event name (variadic) |

Returns: `void` · Runs on: `client`

**Example**

```lolo
(send-server "CHAT_MESSAGE")
```

### `set`

Set a binding to a value

```lolo
(set binding value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `binding` | `string` | Variable name |
| `value` | `any` | Value to set |

Returns: `void` · Runs on: `any`

**Example**

```lolo
(set "count" 42)
```

### `spawn`

Spawn a new entity instance (games)

```lolo
(spawn entity)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `entity` | `entity` | Entity to spawn (variadic) |

Returns: `void` · Runs on: `any`

**Example**

```lolo
(spawn "Bullet" {"x":10,"y":20})
```

### `when`

Conditional effect without an else branch

```lolo
(when condition effect)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `condition` | `any` | Condition to test |
| `effect` | `lambda` | Effect to execute |

Returns: `void`

**Example**

```lolo
(when true (fn x (log "fired")))
```

---

← [Operators](../../reference/operators.md) · [Data](../../reference/operators/data.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/operators/core)
