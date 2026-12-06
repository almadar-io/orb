## What the script is for
Lines: 1-30
This script generates the fixture file fixtures/theme-tokens/every-key.json. Its doc comment explains the purpose: four slices, color, illustration, diagram and scene, with every key filled, iterated from the lists of token keys. The Rust mirrors of these token types, in orbital-core, round trip the fixture in a test, so a key that the TypeScript core knows and Rust does not makes that test fail. This is a drift guard between two languages.

The imports bring the file helpers of Node, and from the domain types file the four key lists, the four zod schemas and the four types. The package root is computed from import.meta.url with fileURLToPath and dirname, the ES module replacement for the old directory name variable, and the output folder is derived from it.

```mermaid
flowchart LR
A[Key lists] --> B[Sample values]
B --> C[Schema parse]
C --> D[every key json]
```

## Building each slice
Lines: 31-54
Each slice maps its list of keys to a value with Object.fromEntries, which turns an array of pairs into an object. Colors get a hex string built from the index, padded to six digits, so every key has a distinct valid color. Illustration keys get a file name ending in svg, except style, which gets the word minimal. Scene keys get the index as text.

The diagram slice needs more care because some keys are enums. A partial record named DIAGRAM_ENUM_VALUES maps the enum keys, such as lineCap and labelCase, to one legal value each, and every other key gets the index as text. Partial<Record<keyof DiagramTokens, string>> is a type that allows any subset of the keys. The result is passed through DiagramTokensSchema.parse, which throws if a value is illegal. The final object parses the other three the same way.

```mermaid
flowchart LR
A[Color keys] --> E[Fixture]
B[Illustration keys] --> E
C[Diagram keys] --> E
D[Scene keys] --> E
```

## Guard checks and writing
Lines: 55-62
After parsing, four if statements compare the number of keys left in each slice with the length of its key list, and throw an Error if a schema dropped a key. Zod objects strip unknown keys by default, so this catches a key listed in the keys array but missing from the schema. mkdirSync with the recursive option makes the folder, writeFileSync writes the JSON with two space indentation and a trailing newline, and a console message prints the counts of each kind. The script is run by the build of the core package before the bundler.

```mermaid
stateDiagram-v2
[*] --> Parsed : schemas parse
Parsed --> Checked : count keys
Checked --> Written : write json
Written --> [*]
```
