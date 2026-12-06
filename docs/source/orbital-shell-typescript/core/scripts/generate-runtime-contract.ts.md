## The runtime contract generator
Lines: 1-8
This script writes one JSON file from another. It imports the file system and path modules of Node, the function projectRuntimeContract from the sibling runtime-contract-projection file, and the type PatternsRegistry from the patterns module. The type import uses the type keyword, so it disappears after compilation.

The directory is the src/patterns folder, resolved against import.meta.dirname, the folder of the current module in ES module code. The script reads patterns-registry.json, parses it, and gives the result the PatternsRegistry type by annotating the constant. JSON.parse returns a loosely typed value, so the annotation is where the type is stated. Then it writes patterns-runtime-contract.json in the same folder, with the projected registry as one line of JSON followed by a newline.

The projection function is defined in the sibling file. The point of the script is to produce a smaller contract for running clients, from the full registry that also carries design time text. It has no loop and no output message.

```mermaid
flowchart LR
A[patterns registry json] --> B[project runtime contract]
B --> C[runtime contract json]
```
