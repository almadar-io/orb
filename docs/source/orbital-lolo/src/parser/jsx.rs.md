## What this file is for
Lines: 1-39

This module parses the JSX-style surface that .lolo offers for render element trees. JSX here is pure sugar: every element desugars to one of three forms that already exist, an anonymous pattern object, a named trait reference string, or an inline trait reference that is hoisted into a synthetic trait. After parsing, the result is a plain SExpression, so the lowerer, validator, code generation and runtime see the same data as hand-written object literals. The file belongs to the parser module of orbital-lolo.

The less-than sign is lexed as an identifier named <. In value position it can only begin a JSX element, because comparison appears only as the head of a parenthesized expression.

The private enum JsxTag has three variants, each carrying a String: Pattern for a plain capitalized name, NamedRef for trait dot member, and InlineRef for a dotted reference such as Alias.traits.Name. An enum lets the code match on the tag kind and carry different meanings with the same payload type.

## Parsing an element
Lines: 40-127

parse_jsx_element consumes the opening angle, records a source span under the .type segment using with_trail_seg, and reads the first identifier. It then decides the tag kind: the word trait requires a dotted member, any other dotted name is an inline reference, and a bare name is a pattern. The tuple of tag and open text is bound with a destructuring let from an if-else chain, so each branch gives both values.

Attributes are read, then consume_jsx_opening_end says whether the tag is self-closing. A match on the tag then finishes. A named reference may have no props and must be self-closing, and it becomes the string @trait.Member. For patterns and inline references, children are parsed until the closing tag, and the closing tag is checked against the opening text. The flag explicit_closing, the negation of self_closing, keeps the difference between an empty body and a self-closing tag.

```mermaid
flowchart LR
A[parse_jsx_element] --> B[parse_jsx_attrs]
A --> C[parse_jsx_children]
A --> D[desugar_pattern]
A --> E[desugar_inline_ref]
```

## Attributes, tags and children
Lines: 128-322

parse_jsx_attrs loops until it sees > or /. An attribute is a name with an optional equals and value. A bare name is the boolean shorthand for true. The span of the whole attribute is reserved before parsing and widened afterward, in a closure given to with_trail_seg, so source locations cover name and value together.

parse_jsx_attr_value accepts a quoted string or a braced expression, and the braced form calls the general parse_sexpr_or_value. consume_jsx_opening_end returns a bool: true for /> and false for >. parse_jsx_children accepts child elements, braced expressions and inline @( references, and rejects raw text with a message that suggests a prop. A less-than followed by a slash ends the loop. consume_jsx_closing_tag checks the closing tokens and compares the name. parse_dotted_tail appends dot segments to a String with push and push_str.

## Inline references
Lines: 323-449

desugar_inline_ref turns attributes into trait data. linkedEntity must be a string, listens is converted by listens_from_object, and every other attribute becomes a ConfigField whose type is the primitive unknown and whose default is the attribute value. This marks them as plain wiring entries for the lowering step. Children are added as a children config field only if there are any or the closing tag was explicit.

hoist_inline_trait is shared with the at-paren sugar. It tags payload references in config defaults as call-site payloads with capture_callsite_payload, makes a synthetic name, and pushes a Trait that has a reference and an is_inline_synthetic flag onto pending_inline_traits. It returns the string @trait.Name, which stands in for the element in the render tree. The orbital parser later adds the synthetic traits to the orbital.

## Free functions
Lines: 450-552

desugar_pattern builds the object for a plain tag. A type attribute overrides the name; otherwise the tag name is turned into kebab case. The other attributes are inserted, and children are inserted only if there are some or the closing tag was explicit, so that the round trip from object to JSX and back is lossless.

listens_from_object converts the object in listens={...} into Listen records. The object iteration order is not stable, so the entries are collected into a vector and sorted by event name for byte-stable output. The triggers must be strings.

kebab_case inserts a hyphen before each interior uppercase letter and lowercases it, and it leaves already-kebab input unchanged.

## The tests
Lines: 553-883

The tests build a Parser directly from tokenize and the English language pack. They cover kebab case, self-closing elements, children, named references, rejected props, inline references that hoist synthetic traits, config defaults that hold binding expressions, the callsitePayload capture for a ?error prop, expression attributes, boolean shorthand, rejected raw text and a mismatched closing tag. The last test compares the lowered JSON of a JSX tree with that of the object literal form, after a canonicalizing function that sorts keys and drops identity fields, to prove the sugar is exact.

```mermaid
sequenceDiagram
participant T as Test
participant P as Parser
participant L as parse_and_lower_str
T->>P: tokenize and parse
P->>T: SExpression
T->>L: full program
L->>T: lowered schema
```

## How the crate uses it
Lines: 883-883

parse_sexpr_or_value in the expression module calls parse_jsx_element when it sees the less-than identifier in value position. hoist_inline_trait is also the destination of other inline sugar, and kebab_case is crate-visible for other code that needs the pattern name form. The Parser struct and its pending_inline_traits field are defined in mod.rs.
