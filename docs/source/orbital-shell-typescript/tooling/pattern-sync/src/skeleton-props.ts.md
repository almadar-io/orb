## What this file is for
Lines: 1-17
This small module adds a universal skeleton prop to a pattern's props schema. A skeleton is the placeholder shape shown while a server render is in flight. The header comment says a data component can declare its own skeleton with a default, and every other pattern that accepts className gets one injected so a .lolo element can give any leaf a shape or none.

It imports SKELETON_VARIANTS from the core package and the PatternEntry type from the sibling types file, defined elsewhere. The type alias PropsSchema is an indexed access type: it reads the type of the propsSchema field of PatternEntry, so the alias follows that definition. A constant DESCRIPTION holds the default help text.

## withSkeletonProps
Lines: 18-41
withSkeletonProps takes a schema and a boolean saying whether the component declares the core skeleton spec, and returns a schema. It first reads any declared skeleton prop. If one exists but is not the spec type, it returns the schema unchanged, because that pattern uses the name for something else.

If there is no skeleton and no className prop, it also returns the schema unchanged. Otherwise it returns a new object built with the spread operator, so the input is never mutated. The new skeleton entry accepts string or object, lists the enum values with the extra word none, and describes the object form with variant, rows, columns and fields. The variant is required. A conditional spread adds kind skeleton only when nothing was declared, and another carries over a declared default. The as const on the kind literal keeps its narrow type.

```mermaid
flowchart LR
A[propsSchema] --> B[withSkeletonProps]
B --> C[unchanged]
B --> D[skeleton entry]
```

The rest of pattern-sync, defined elsewhere, calls this function while building each pattern entry, so the generated registry carries the same skeleton vocabulary on every eligible pattern.
