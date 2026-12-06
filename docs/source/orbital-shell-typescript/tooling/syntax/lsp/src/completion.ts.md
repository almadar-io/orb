## What this file is for
Lines: 1-35
This module turns what the orb complete command says is valid at the cursor into language server completion items. It has no dependency on the connection, so tests call it directly. It imports CompletionItem, CompletionItemKind and Position from vscode-languageserver.

ORB_KINDS is an object mapping orb candidate kinds such as keyword, import-path, trait, orbital, config-key, entity-field, pattern, prop and operator to editor kinds. Because it ends with as const, its keys become literal types. The exported type OrbCompletionKind is keyof typeof ORB_KINDS, so the union of kind names is derived from the object and cannot drift from it. Two interfaces, OrbCompletion and OrbCompletionResult, describe one candidate and the whole answer. The function isOrbCompletionKind is a type guard: its return type says v is OrbCompletionKind, so after a true result the compiler treats the value as that type.

## Offsets and arguments
Lines: 36-43
byteOffsetOf exists because orb complete takes the cursor as a UTF-8 byte offset, while the language server counts UTF-16 code units. It slices the text up to the smaller of the offset and the length, and measures the byte length with Buffer.byteLength. completeArgs returns the argument list complete, stdin, offset and the number as a string.

## Parsing the answer
Lines: 44-64
parseCompleteOutput parses the JSON as unknown and checks every step by hand. It reads prefix and candidates with Reflect.get, so nothing is cast, and throws a clear error for each missing or wrong part. Each candidate must be an object with a string label and a known kind, and an optional string detail is kept only if present. The function returns a fresh typed object. Treating all parsed JSON as unknown and narrowing it is the safe way to cross a process boundary.

## Building the editor items
Lines: 65-77
toCompletionItems maps each candidate to an item. The text edit replaces the typed prefix on the cursor line, with the start moved back by the prefix length and not below zero. The sortText is the index padded with zeros to the width of the count, so the editor shows candidates in the order orb gave them. A conditional spread adds detail only when present.

```mermaid
sequenceDiagram
Server->>byteOffsetOf: text and offset
Server->>orb: complete args
orb->>parseCompleteOutput: JSON
parseCompleteOutput->>toCompletionItems: result
toCompletionItems->>Server: items
```

The server source, defined elsewhere, runs the orb command and uses these four functions around it.
