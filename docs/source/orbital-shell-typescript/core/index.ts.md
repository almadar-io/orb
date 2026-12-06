## What the file is for
Lines: 1-56
This is the public entry file of the package @almadar/core, which its doc comment calls the central type package that other packages depend on. The file has no logic. It only says what the package exposes by re-exporting from files inside src. export star re-exports everything of a module, and a braced export lists names, with the type keyword for names that exist only for the compiler.

The first re-exports are all the types, the render UI editing module and the agent trace view model. The next block lists codec functions: base64 and byte level hashes, URI encoding, digests, the CodecError class and a DigestEncoding type. Then the embedded trait adjacency functions, which the comment says the render substrate reads while config itself is the kernel's.

```mermaid
flowchart LR
A[Core index] --> B[Types]
A --> C[Codec]
A --> D[Embedded trait config]
```

## Kernel and diffing
Lines: 57-125
This part exports getNestedValue, which the comment says is shared by the UI and by emitted server code that cannot import the render substrate, and the theme color helpers such as ciede2000 and hexToLab. Next come the dependency graph helpers and their schemas, and the kernel evaluator group: create, install and query a kernel evaluator, the two error classes, conversion to wire values, applying a listen mapping, and the wire types. The kernel row access group exports the functions that apply access to rows and check mutations. These are the TypeScript side of the kernel, defined in their own files.

The schema diffing block exports diffSchemas and related functions that classify destructive changes, and requiresConfirmation, with the types for diffs. Then the factory module is re-exported whole, and from builders a few names including parseProgram.

```mermaid
flowchart LR
A[Kernel evaluator] --> B[Wire values]
C[Row access] --> D[Access checks]
E[Diffing] --> F[Destructive change]
```

## Access, routes, patterns and themes
Lines: 126-181
The access exports are orbitalInlineEntities and the contract schemas and types from contract.ts, plus the EventAddress type. A comment says the kernel lists the inputs and these are the shapes of its answers. A section about the three abilities of an LLM tool loop is empty, only its comment remains. Route matching exports matchPath and its relatives, the one resolver from a path to a page pattern. The shared entity module exports the frame merge functions, whose comment says the generated TypeScript code folds writes through one function, and findEntityAmongOrbitals.

The last block re-exports the patterns module, the i18n tables for English, Arabic and Slovenian, and the theme presets, where the comment says the pattern sync step regenerates CSS from them. The last line exports orbitalTouchesOwnRecord. Every other package imports through this file, so a change in its list changes what downstream packages can use.

```mermaid
flowchart LR
A[Access] --> E[Public API]
B[Routes] --> E
C[Patterns] --> E
D[Themes] --> E
```
