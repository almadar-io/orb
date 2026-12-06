## What this file is for
Lines: 1-15
This TypeScript module is the single place that knows how to find render-ui effects inside a program. Two callers need that knowledge: a coherence filter that works in free mode, and an ingest step that builds facets. Both want to know which pattern types a behavior paints, so the walk lives here once instead of twice.

The module sits in the patterns folder of the core package of the TypeScript shell. It is pure JSON traversal, with no file access, no caching and no policy. Type values that start with an at sign are bindings to call-site configuration, resolved later when behaviors are composed, so the walk skips them.

The imports show the type vocabulary it relies on. JsonValue with the guards isJsonArray and isJsonObject come from the JSON types, SExpr and SExprObject from the expression types, Effect from the effect types, and AnyPatternConfig from the pattern types file next door. All are defined elsewhere.

## Collecting pattern type tokens from raw IR
Lines: 16-46
collectPatternTypeTokens is a private function, since it has no export keyword. That is TypeScript module visibility: only exported names leave the file. It takes a JSON node and a Set of strings to fill. The out parameter is mutated in place instead of returning a new collection, which avoids allocating a set per recursion step.

The function uses type guards. isJsonObject is a function whose return type tells the compiler that, on the true branch, the value is an object. After the guard, the code reads the type field and the children field, and recurses into each child. The check on typeof being a string narrows an unknown-shaped value to a string before the startsWith call.

collectRenderUiPatternTypes is the exported walker. It looks at any JSON value. When the value is an array of at least three items whose first item is the string render-ui and whose second is a string slot name, it treats the third item as the pattern node and collects its tokens. It then keeps recursing into every array item, and into every value of an object, so a render-ui nested at any depth is found. renderUiPatternTypesOf is a convenience wrapper that makes a Set, runs the walk and returns it typed as a ReadonlySet, which exposes no mutating methods to the caller.

```mermaid
flowchart LR
A[collectRenderUiPatternTypes] -->|finds render-ui| B[collectPatternTypeTokens]
B -->|recurses| B
C[renderUiPatternTypesOf] --> A
```

## Typed render-ui entries from effects
Lines: 48-101
RenderUiEntry is an interface with a slot name and a pattern. The pattern field is a union type, AnyPatternConfig or SExprObject, so it can be either a typed pattern config or a raw expression object. EffectNode is a private type alias for Effect or SExpr.

isPatternNode is a type predicate, a function whose return type reads value is AnyPatternConfig or SExprObject. It accepts only non-null, non-array objects. That is why a null clear-slot render and a binding string are not entries.

collectRenderUiEntries takes one effect, ignores it unless it is an array, and checks the head. On render-ui it pushes an entry if the slot is a string and the pattern passes the guard, then returns. Otherwise it recurses into controlBody of the effect.

controlBody is exported and uses a switch on the effect head. For do and atomic it returns everything after the head with slice. For if and when it skips the head and the condition, and for let it skips the head and the bindings. Every other effect gives an empty array. Switch cases that fall through share one result, which is how if and when are grouped.

renderUiEntriesOf has two overload signatures followed by one implementation. Overloads let one function carry two precise return types: given plain SExpr input, callers get entries whose pattern is an SExprObject, and given the wider EffectNode input they get RenderUiEntry. Entries point at the schema's own objects, not copies, so an editor can change what it finds.

```mermaid
flowchart LR
A[renderUiEntriesOf] --> B[collectRenderUiEntries]
B --> C[isPatternNode]
B --> D[controlBody]
D -->|child effects| B
```

## How the rest of the crate uses it
Lines: 101-101
The patterns index file re-exports collectRenderUiPatternTypes, renderUiPatternTypesOf, renderUiEntriesOf and the RenderUiEntry type from this module, so they form part of the package's public surface. The free-mode coherence filter and the facet ingest named in the header comment are the two walkers of the pattern-type half; the callers themselves live elsewhere and are not shown in this file.
