## What this file is for
Lines: 1-27

This module regenerates the pattern-types.ts file in the core package from the live patterns-registry.json, after each pattern sync run. It is exported as a function so the patterns command can call it directly and respect a dry-run flag. The output is deterministic: sorted names give sorted union members, so a git diff shows only real registry changes.

It imports fs and path from Node and REPO_ROOT from the config module. Three local interfaces describe the registry shape: PropSchema with an optional required flag and a types string array, PatternDefinition with an optional type and an optional propsSchema record, and PatternsRegistry with a patterns record. Declaring only the fields it uses keeps the code independent of the full registry type.

## Mapping prop types
Lines: 29-48

mapPropType takes the list of type names from a prop's schema and returns a TypeScript type string. It maps each name with a switch: string, number and boolean to themselves, array to unknown[], object to PatternPropValue, function to a function type with never[] parameters, null to null, and anything else to unknown. The comment explains the never[] choice: any callback is assignable to a function type whose parameters are never, whereas an unknown argument fits no typed one.

Then it adds string if it is missing, and always adds SExpr. The comment says any prop may be a computed s-expression in the IR, and the string member covers only binding strings. The pieces are joined with a vertical bar to build a union type.

```mermaid
flowchart LR
A[registry type names] --> B[switch map]
B --> C[add string]
C --> D[add SExpr]
D --> E[union text]
```

## Generating one interface entry
Lines: 50-70

generatePropsInterface builds the text for one pattern. With no props it returns a single line object type with only the type field. Otherwise it takes Object.entries of the schema, filters out the prop named type, and maps each to a line: a key, a question mark when not required, and the mapped type. A regular expression decides if the key is a valid identifier or must be quoted. The lines are wrapped in an object type and joined with newlines. Building source code as strings is what a template generator does.

## The public function
Lines: 72-86

GeneratePatternTypesResult is an exported interface with patternCount and outputPath. generatePatternTypes takes dryRun and builds two paths under REPO_ROOT: the registry and the output file. It reads and parses the registry with JSON.parse, sorts the pattern names with Array.sort, and maps each name to its interface text.

```mermaid
flowchart LR
A[registry json] --> B[sorted names]
B --> C[interface text]
C --> D[file content]
```

## The generated file and the result
Lines: 88-155

The body is one large template literal. It starts with a header comment that says do not edit and records a timestamp and the count. It imports FieldValue and SExpr types, then declares PatternPropValue, the PatternType union built from the sorted names, the PatternPropsMap interface, and the helper types PatternProps, PatternConfig and AnyPatternConfig. It also emits a runtime array PATTERN_TYPES and a type guard function isValidPatternType, which uses a type predicate return type so callers get narrowing.

Unless dryRun is true, it writes the file with writeFileSync. It always returns the count and path. The timestamp in the header means every run changes the file, despite the determinism comment about the body. The index module of this tool calls the function.

```mermaid
flowchart LR
A[dryRun] -->|false| B[write file]
A -->|true| C[skip write]
B --> D[result]
C --> D
```
