## What the grammar is for
Lines: 1-44
This file is the tree-sitter grammar for .lolo, the Lisp-surfaced authoring language that lowers to .orb JSON. Editors such as Zed use tree-sitter to parse a file incrementally for highlighting and structure. The header says the grammar follows the real lexer and parser of the orbital-lolo crate, which are defined elsewhere, and that newlines are not significant, so whitespace and comments go into the extras list.

The module exports the result of grammar with a name. The word field names identifier as the keyword-extraction token, which lets tree-sitter tell keywords from identifiers. The conflicts list declares the places where two rules may match the same text, such as a call head that is also an identifier argument, and the less-than sign that is both an operator and a JSX opener. Tree-sitter keeps both parses with a GLR strategy, which explores alternatives in parallel and keeps the one that succeeds.

## Top-level structure, comments and header
Lines: 39-107
source_file is an optional app header followed by any number of type aliases and orbitals. The comment rule has four choices: a block comment between hash-equals markers wrapped in token so it is one lexical unit, a line comment starting with two semicolons, and two hash line forms. The long note explains why the block regular expression avoids a non-greedy match.

app_header takes the word app, a name, an optional version as a version_tag or a string, an optional description, and bracket tags. type_alias takes a name, an optional single type parameter, an equals sign and a body that is an event body, an entity-like body or a type expression. The field function gives a child a name so queries can reach it.

## Orbitals, entities and types
Lines: 108-218
orbital is the word orbital, a name, an optional type annotation and a braced list of items: uses, expects, type aliases, entities, traits, pages and s-expressions. use_decl and expects_decl declare imports and consumer requirements. entity has a name, tags and a list of entity_field rules, each with a name, a colon, a type, optional bang, annotations and a default that may be derived.

Type expressions are built with precedence. type_union and type_intersection use prec.left with the helper sep2, and array, relation and optional forms use a higher prec so the postfix binds tighter. type_map handles a built-in Map by juxtaposition. type_object allows an optional comma between members. bracket_tags holds keyed or bare modifiers.

```mermaid
flowchart LR
A[source_file] --> B[orbital]
B --> C[entity]
B --> D[trait]
B --> E[page]
```

## Traits, states and blocks
Lines: 219-355
trait has two forms told apart by an equals sign: a reference form that points to a dotted reference and may rename events and fields, and a direct form with an optional entity, tags, annotations and a braced body. The body holds an initial declaration, state blocks, emits, listens, config, ticks and with blocks.

state_block names a state, an optional duration and a list of transitions. A transition has an event reference, an arrow, a target, an optional guard introduced by when, and effects as s-expressions. event_ref accepts a bare name, a dotted reference or the dash-arrow form. emits and listens declare events with optional scopes, payload shapes and annotations. config_block declares typed knobs, and ticks_block declares timed blocks with every or at clauses. page maps a path to one or more traits.

## S-expressions, JSX and atoms
Lines: 356-437
sexpr is an open parenthesis, an optional operator, repeated arguments and a close parenthesis, with the operator and arguments as separate slots to avoid conflicts with nested groups. sexpr_op is an identifier, an equals sign or an operator symbol. _sexpr_arg can be JSX, another sexpr, an object or array literal, a value, a sigil, a payload sigil, an event name or an identifier.

jsx_element covers a tag with attributes, self-closing or with children and a closing tag. Values are strings, numbers, booleans and null. The string rule is one token with the escape pattern inlined, because otherwise a hash inside a string would be read as a comment. A dotted_reference has higher precedence than a lone event_name. identifier allows slashes and hyphens for names such as math/clamp or render-ui.

## Helper functions
Lines: 438-450
Three plain JavaScript functions at the end build repetition rules. sep1 is a rule then repeated delimiter and rule. sep makes that optional. sep2 requires at least two items and is used for unions and intersections. The tree-sitter command line reads this file to generate the parser that the Zed extension loads.
