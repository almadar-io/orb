## What this file is for
Lines: 1-12
This is a small Node script, written as an ES module with imports, that checks that the Android Compose renderer pack is consistent. The comment says it has no dependencies: it uses only the fs and path modules from Node. It checks that the orbRenderer manifest is well formed, its declared directories exist, every source file is a covered pattern, and no renderer is a placeholder marked with a wrench symbol.

The root is the parent directory of the script, found from import.meta.url. The manifest is package.json read and parsed as JSON, and its orbRenderer block is the contract. A problems array collects messages instead of stopping at the first failure.

## Checking the manifest
Lines: 12-30
If the block is missing, a problem is recorded. Otherwise the target must be android and the rendererInterface must be an integer, tested with Number.isInteger. The coverage list must be a non empty array, and the keys sources, fixtures and patternsRegistry must be present. Then the script collects the covered pattern names in a Set and visits the four tiers: atoms, molecules, organisms and templates. For each tier directory that exists, every file ending in .kt is turned into a pattern name by removing the extension and replacing underscores with hyphens, so star_rating.kt becomes star-rating. A file whose pattern is not in the coverage set is a problem, and so is a file containing the wrench character. The fixtures directory must exist too.

```mermaid
flowchart LR
A[package.json] --> B[orbRenderer block]
B --> C[tier directories]
C --> D[pattern names]
D --> E[coverage set]
```

## Result
Lines: 31-35
When problems exist, the script prints how many and lists them to standard error and exits with status one, which makes a build or a release check fail. Otherwise it prints one success line with the target, the interface number and the count of patterns. This is how the Android shell makes sure each Kotlin renderer in the folders above is declared in the manifest.

```mermaid
stateDiagram-v2
Checking --> Failed : problems found
Checking --> Passed : no problems
```

The rest of the pack uses this script as a gate, run by hand or from a build step defined elsewhere; the script itself never changes any file.
