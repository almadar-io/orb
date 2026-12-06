## What this file is for
Lines: 1-83
This module generates the Neovim highlighting files for .lolo and .orb. It produces four artifacts: a tree-sitter query for .lolo that uses the same grammar as Zed, a tree-sitter query for .orb on top of the stock JSON grammar, and two Vim regex syntax files as a fallback for builds without the parsers. Every word list comes from the tokens.json registry, so nothing drifts from the operator, pattern and behavior sources. The header makes one more point: a tree-sitter query that names a token the parser has no node for fails as a whole, so keywords the grammar does not declare must be dropped.

The imports are createRequire, fs, path and url helpers and loadLoloTokens from the lolo-grammar module. packageRoot walks up from the module's own folder until it finds a package.json, throwing if the filesystem root is reached, so it works from both source and built output. GRAMMAR_DIR is a constant built from it, naming the tree-sitter-lolo source folder.

GrammarNodes has two ReadonlySets: named node types and anonymous literal tokens. loadGrammarNodes reads node-types.json once, splits entries by their named flag using a parenthesized conditional that picks which Set to call add on, and caches the result in a module variable.

## Shared helpers
Lines: 84-160
A banner string says the files are generated and must not be edited, and scmHeader puts it at the top of a query. anyOfArgs removes duplicates through a Set, sorts for stable diffs, quotes and escapes each name and joins them for an any-of predicate. literalList does the same for an alternation list. vimEscape escapes only the characters that are special in Vim magic mode, and the comment explains that JavaScript-style escaping would turn the plus operator into a quantifier. vimAlternation sorts longest first with a tie break by locale order and joins with Vim's escaped bar.

Three small selectors filter the operator namespaces: namespacedOperators keeps names containing a slash across all groups, controlOperators joins the control and logic groups, and bareOperators keeps arithmetic and comparison names without a slash. The doc comment explains why: those buckets mix symbolic operators and namespaced calls.

```mermaid
flowchart LR
A[tokens.json] --> B[loadLoloTokens]
C[node-types.json] --> D[loadGrammarNodes]
B --> E[generators]
D --> E
```

## The tree-sitter queries
Lines: 161-427
generateLoloNvimHighlights loads the tokens and the grammar nodes, and keeps only keywords that appear as anonymous tokens in the grammar. It also adds grammar-only keywords and type constructors under the same filter. The returned template string is the query file. Captures use Neovim's standard group names. Generic rules come first and registry-driven refinements follow, since a later pattern wins for the same node. The sections cover comments, keywords, literals, bindings, events, declaration names, members, types, bracket tags, annotations, JSX and s-expressions. Backticks inside the template are escaped.

The s-expression part captures every call head as a function and then overrides it with any-of rules for namespaced operators, control and logic operators, and effects. Patterns and behaviors are matched inside quoted strings, since the string token includes its quotes.

generateOrbNvimHighlights builds the .orb query on the JSON grammar. It reads extra lists from the tokens file: UI slots and structural keys. The s-expression layer matches string_content with any-of predicates. A long comment explains how Neovim compiles a match predicate with very magic mode and why the backslashes are doubled. The structural key rule comes last so an object key always outranks value-shaped rules.

## The Vim fallbacks
Lines: 428-575
generateLoloVimSyntax writes a Vim script. The comment explains Vim's precedence: later definitions win and keyword rules beat match rules, so rules are emitted in reverse of the TextMate order. It sets the keyword characters to include hyphen and slash, defines matches for punctuation, numbers, arrows, constructors, unknown operators, events, references and bindings, then keyword groups from the registry, then strings and comments, then links to standard highlight groups.

generateOrbVimSyntax loads the JSON syntax and adds matches contained in JSON strings. A small arrow function, inString, builds each rule with lookbehind and lookahead on the quote characters, using the hash as the pattern delimiter because plus and slash occur as operator names. The editor index re-exports four generators and loadGrammarNodes, and the build-grammars script writes their output into the nvim folder.
