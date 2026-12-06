## What this file is for
Lines: 1-8
This file checks the shape of props at render time against the types a pattern's registry entry declares. Its header says it flags only a value whose shape no declared type can accept, such as a primitive where only structures are declared, so the renderer reports that element instead of the component throwing. Loose types like node, icon and component accept what they can render.

## Types and acceptance sets
Lines: 10-27
DeclaredPropTypes holds optional types and required, as a propsSchema carries them. PropTypeMismatch records the prop name, the expected types and what was got, a union of the literals string, number, boolean, array, object and missing. Three Sets list which declared types accept a primitive, an array or an object. Shape is derived with Exclude, a conditional type that removes members from a union, so it is the got union without missing. STRUCTURE holds array and object.

```mermaid
flowchart LR
A[ACCEPTS_PRIMITIVE] --> D[accepts]
B[ACCEPTS_ARRAY] --> D
C[ACCEPTS_OBJECT] --> D
```

## shapeOf and accepts
Lines: 29-41
shapeOf is a generic function over any value type V. It uses typeof for strings, numbers and booleans, Array.isArray for arrays, and for objects requires a non-null value whose prototype is exactly Object.prototype, which excludes class instances. Anything else gives null. accepts picks the Set for a shape and returns true if some declared type is in it, using the array method some.

## propTypeMismatches
Lines: 43-77
propTypeMismatches takes an optional schema, the props and a list of props delivered by another channel such as JSX children, and returns an array of mismatches. Without a schema it returns an empty array. The first loop walks the schema. A prop that is absent or null counts as missing only when it is required and every declared type is array or object, because components dereference those unconditionally. The second loop walks the props. Props without declared types are skipped, and a value whose shape is null or accepted is skipped, and anything else is recorded with its shape. The first loop's trailing continue is the last statement of its body.

```mermaid
sequenceDiagram
participant Renderer
participant Check as propTypeMismatches
participant Shape as shapeOf
Renderer->>Check: schema and props
Check->>Shape: value
Shape-->>Check: shape
Check-->>Renderer: mismatch list
```

## How the crate uses it
Lines: 76-77
The renderer calls this when it renders a pattern and reports each mismatch against the offending element. The caller is defined elsewhere, as is the registry that supplies propsSchema.
