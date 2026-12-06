## What this file is for
Lines: 1-53
This module renders an .orb JSON program as structured HTML for the preview. It uses the Al-Jazari colors: brass for states, crimson for guards, lapis for effects, sky blue for entities and gold for the schema name. It imports isArabicSchema, getSchemaValue and AR_LABELS from the Arabic keys module and renderJazariDiagram from the Jazari renderer.

SchemaObj is a Record of string to unknown. LangKeys is an interface with one string field for each key the renderer reads, such as name, orbitals, entity, fields, states, transitions, guards and effects. One interface with all the key names lets the same renderer work in two languages by swapping a single object.

## The two key sets
Lines: 54-124
AR and EN are two constants of type LangKeys. AR holds the Arabic key spelling for each role and EN holds the English one. A few differ in a subtle way: the event key is the Arabic word for key in one and key in the other, and the structure and principle keys start with an underscore in both. Which set is used depends on the schema, which is decided in renderOrb.

## Helpers and the s-expression printer
Lines: 125-220
esc escapes HTML. The helpers g, gStr, gArr and gObj read a value by Arabic and English key and coerce it. Since the key objects already hold the right spelling for the language, most calls pass the same key twice.

renderSExpr pretty-prints an expression from the JSON form of a guard or effect. It is recursive and matches on the runtime type. Null becomes a muted span. A string that starts with an at sign is shown as a binding and other strings as quoted strings. Numbers and booleans are literals. An array is an s-expression: the first string element is the operator. Arrays whose JSON is under sixty characters and nested deeper than the top are written on one line, and longer ones are written one element per line with indentation based on depth. An object prints its keys with a class and its values recursively. The unusual case falls back to an escaped string.

```mermaid
flowchart LR
A[Expression] --> B[Scalar span]
A --> C[Array with operator]
A --> D[Object with keys]
C --> A
D --> A
```

## The main renderer
Lines: 221-267
renderOrb parses the text. If parsing fails, the catch block narrows the error with instanceof Error and returns a styled error block with the parse error label. Otherwise it picks AR or EN and renders a heading, a version badge and a description, inserts the Jazari diagram from renderJazariDiagram if there is one, then renders each orbital. Collecting strings in an array and joining them is the pattern used throughout.

## Orbital, entity and trait
Lines: 268-385
renderOrbital builds a section with the orbital name, then the entity if present, then a traits block, then a pages block. Each page shows a name, a path and the trait references joined with the Arabic comma. renderEntity shows the name, the collection and persistence metadata, and a table of fields with name, type, required badge, default and structure. An enumeration of values, if present, is shown after the type with bars. renderTrait shows the category and linked entity and then the state machine.

## State machine and transitions
Lines: 386-493
renderStateMachine writes the states as pills, adding classes and a suffix for initial and terminal states, the events as tags, and each transition through renderTransition. Events may be plain strings or objects, so the code checks the type with typeof first.

renderTransition shows the source and target states and the event in a header, then an optional principle, then each guard and effect as a pre element holding the s-expression. English schemas use a class that forces left-to-right text, and Arabic ones stay right-to-left. The preview server, defined elsewhere, calls renderOrb for orb files.
