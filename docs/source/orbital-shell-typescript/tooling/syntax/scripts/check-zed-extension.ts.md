## What this script is for
Lines: 1-42
This script checks two invariants of the Zed extension, and is run through a pnpm script named check:zed. Zed refuses to highlight .lolo silently if either breaks. The first is that the highlights query uses only node types and field names that the grammar declares in its node-types file. The second is that the grammar pin in extension.toml names a commit whose grammar folder equals the working tree, because Zed compiles the grammar from that commit and never from disk. A skip-pin flag runs only the first check, for the pre-commit hook.

It imports readFileSync, execFileSync and path helpers. At load time it finds the Zed folder relative to the script and asks git for the repository top level. Three interfaces follow: NodeType for an entry in the node types file, and QueryReferences holding three Sets of names the query refers to.

## Scanning the query
Lines: 43-103
collectQueryReferences is a small hand-written scanner over the query text. It walks with an index. A semicolon skips to the end of the line. An opening parenthesis followed by a hash starts a predicate, which is skipped whole by counting depth, since strings inside predicates are values and not node types. A quoted string is read with backslash escapes and recorded as an anonymous node. An at sign starts a capture name, which is free and skipped. An opening parenthesis followed by an identifier records a named node, except the wildcard underscore. A bare identifier followed by a colon, or one preceded by a bang, records a field name.

It uses a sticky regular expression, with the y flag, whose lastIndex is set before each exec, so it matches only at that exact position. That is how the scanner reads a token at the cursor without slicing the string.

## Check one and the pin
Lines: 104-176
checkHighlightsQuery loads the node types, builds Sets of named types, anonymous types and field names with filter, map and flatMap, scans the query and reports each unknown name as a problem string. It returns an array of messages, which is empty when everything matches.

readGrammarPin reads the extension.toml text, finds the grammars.lolo section, and collects its key and quoted value pairs with a regular expression until the next section. It throws if repository, rev or path are missing. The git helper runs git in the repo root and returns an object with ok and the output, optionally tolerating a failure.

checkGrammarPin compares the repository and path with what is expected from package.json and the folder, requires a full forty character hexadecimal commit, and checks that the commit exists, fetching it with a shallow fetch if needed, and that it contains the generated parser.c. Then git diff with the quiet flag against that commit for the grammar path tells whether the tree has drifted. A clean diff means no problems, otherwise it returns a message explaining the commit and push steps.

## Running
Lines: 177-186
The main code collects problems from the first check and, unless skip-pin is given, from the pin check with the spread operator. If any exist it prints each and exits with code 1, otherwise it prints an OK line. This is a standalone script, and the pre-commit hook and the package scripts, defined elsewhere, call it.

```mermaid
flowchart LR
A[highlights.scm] --> B[collectQueryReferences]
B --> C[node-types.json]
D[extension.toml pin] --> E[git diff]
C --> F[problems]
E --> F
```
