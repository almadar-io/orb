<!-- Generated from the Orb site docs (/docs/reference/operators/ml) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# LLMs

Every operator a .lolo program can call, from the canonical registry the compiler bakes.

Namespaces on this page: `llm/`.

<a id="llm"></a>

## llm/

### `llm/call-tools`

Call the LLM with tool definitions. Returns the assistant response with optional tool calls and token usage.

```clojure
(llm/call-tools prompt tools)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `prompt` | `string` | User prompt |
| `tools` | `array` | Tool definitions |

Returns: `LlmCallToolsResult` · Runs on: `any`

**Example**

```clojure
(llm/call-tools [{"role":"user","content":"What time is it?"}] [{"name":"getTime","description":"Get current time","parameters":{}}])
```

### `llm/compact`

Compact the context window. Returns before/after token counts.

```clojure
(llm/compact strategy)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `strategy` | `{'kind': 'union', 'of': [{'kind': 'literal', 'value': 'hybrid'}, {'kind': 'literal', 'value': 'summarize'}, {'kind': 'literal', 'value': 'truncate'}, {'kind': 'literal', 'value': 'extract'}]}` | Compaction strategy |

Returns: `object` · Runs on: `any`

**Example**

```clojure
(llm/compact) // => {before: 10000 after: 8000}
```

### `llm/embed`

Generate embeddings for an array of texts. Returns a 2D array of floats.

```clojure
(llm/embed texts)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `texts` | `array` | Texts to embed |

Returns: `array` · Runs on: `any`

**Example**

```clojure
(llm/embed ["hello" "world"])
```

### `llm/generate`

Generate text from an LLM. Returns the generated string.

```clojure
(llm/generate prompt)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `prompt` | `string` | Generation prompt |

Returns: `string` · Runs on: `any`

**Example**

```clojure
(llm/generate "Write a haiku") // => "Spring rain falls gently"
```

### `llm/switch`

Switch the active LLM provider and optionally the model.

```clojure
(llm/switch provider)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `provider` | `string` | LLM provider name |

Returns: `void` · Runs on: `any`

**Example**

```clojure
(llm/switch "claude")
```

### `llm/token-count`

Get the current token count in the context window.

```clojure
(llm/token-count)
```

Returns: `number`

**Example**

```clojure
(llm/token-count) // => 5432
```

---

← [Spatial](../../reference/operators/spatial.md) · [Host](../../reference/operators/host.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/operators/ml)
