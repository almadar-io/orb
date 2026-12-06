## What this file is for
Lines: 1-6
This module holds the closed string vocabularies of the gpu descriptors. The doc comment states the rule: anything outside a list is invalid. A program names buffer usages, texture usages, formats and features as text, and this file turns those names into wgpu types.

## The name lists
Lines: 7-46
Three public-to-the-crate constants are slices of string slices: BUFFER_USAGES, TEXTURE_USAGES and FORMATS. They are const items of type reference to a slice of static string references, so they live in the binary and are used in error messages to list the allowed names. The formats range from r8unorm and rgba8unorm to rgba32float, integer formats and depth32float.

## Features as function pointers
Lines: 47-56
FeatureNeed is a type alias for a tuple of a static string and a function pointer returning wgpu Features. FEATURES is a slice of these, for timestamp-query, shader-f16 and float32-filterable. The entries are non-capturing closures, which coerce to plain function pointers, and this lets a constant hold code that builds the flags on demand. The timestamp-query entry ORs two wgpu features together with the bitwise or operator.

## Mapping names to wgpu values
Lines: 57-120
The functions buffer_usage, texture_usage and format each take a name and return an Option. A local use alias such as use wgpu BufferUsages as U shortens the arms. Each wraps a match in Some, and the fallback arm uses return None, a compact way to say the name is unknown. The function parse_format turns the Option into a Result with ok_or_else, building an invalid error that lists every format joined by commas. The closure is only run on failure.

```mermaid
flowchart LR
A[Name text] --> B[buffer_usage]
A --> C[texture_usage]
A --> D[format]
D --> E[parse_format]
```

## OR-ing a list of flags
Lines: 121-149
The generic function flags takes a Value that must be an array of names, a function pointer map, the allowed names and a label. The type parameter F has two bounds: Copy, and std ops BitOr with Output equal to F. Those bounds let one function work for both BufferUsages and TextureUsages, which are bitflag types.

It iterates the items, checks each is a string, maps it, and folds with an Option accumulator, so that an empty list gives an error saying at least one usage is required. A bad name produces an invalid error that lists the allowed names. The create file calls flags with buffer_usage and with texture_usage.

```mermaid
flowchart LR
A[Names list] --> B[map function]
B --> C[Flag values]
C --> D[OR together]
```
