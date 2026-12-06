## What this file is for
Lines: 1-15
RenderersCommon.kt holds the smallest shared helpers of the Compose renderers: safe readers for JSON props, the test tag modifiers, the child dispatcher RenderChild and the event envelope builder. It is in the package generated.patterns.core. The imports pull in Compose layout, Material 3, the semantics and testTag APIs and kotlinx serialization JSON.

Every function is marked internal, so the module can use them while the outside cannot. Most are extension functions on JsonElement, which in Kotlin add a method to an existing type without changing it.

## JSON readers
Lines: 16-62
primitive looks up a key on a JsonObject and casts to JsonPrimitive, using the safe cast operator as with a question mark so a wrong type gives null instead of throwing. string builds on it and accepts a string or a numeric primitive, returning a default otherwise. assetUrl reads either a plain string or an object with a url field. int, float and bool convert with toIntOrNull, toFloatOrNull and booleanOrNull, with defaults, so a prop that is missing or malformed never crashes a renderer. bool also accepts the text true or false.

array and jsonObject read nested values. children reads the children key and normalizes three shapes into a list: an array stays as is, a primitive becomes one text node, and a single object becomes a one item list. merging returns a new JsonObject made by adding override entries to the original, leaving the original unchanged.

This is error handling by defaults. Instead of a Result or an exception, each reader folds the failure into a value the caller chose.

```mermaid
flowchart LR
A[JsonElement] --> B[primitive]
B --> C[string]
B --> D[int]
B --> E[float]
B --> F[bool]
```

## Test tags and RenderChild
Lines: 63-86
verificationId applies testTag, and verificationContainer sets the testTag semantics property directly, which marks a container as a test target. verificationWindowRoot sets testTagsAsResourceId, opted in with OptIn for an experimental API, because a popup, menu or dialog is its own window and its tags only become resource ids under its own root.

RenderChild is a composable that draws one JSON child. A when expression handles three cases: a primitive becomes a Text, an object reads its type field and calls CorePatternRegistry.get with that name, then invokes the returned renderer with the child, modifier and onEvent, and anything else draws nothing. CorePatternRegistry is defined in another file.

## The event envelope
Lines: 87-105
A comment says every renderer must pass events in one shape: a sourceTrait copied from the props and an actionPayload that is present only when there is one. eventEnvelope builds it. It reads the props' own sourceTrait and a declared actionPayload object. It picks the declared payload first and otherwise the caller's computed payload when that is an object. It collects entries in a mutableMapOf and adds each key only when its value is not null, so the result never contains a JSON null.

The page's event closure reads that envelope and sends the sourceTrait and payload on. Across the crate, renderers call eventEnvelope when they invoke onEvent, and AtomKit.kt uses it for its floating action button.
