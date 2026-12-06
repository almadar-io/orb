## What this file is for
Lines: 1-34

This small file adds one method to the .lolo Parser: parse_page, which reads a page declaration such as page "/path" -> TraitA, TraitB. It sits in the parser module of orbital-lolo and imports the parent module's names with use super::star.

parse_page records the span, expects the keyword page, then reads the page identity. A string literal is a route path. A bare identifier is instead a protocol word, which is made canonical through the language pack and checked later, at lowering, against the core protocol table; it may be followed by an address record parsed as an object literal. The path and protocol are produced by a match on a cloned token kind that returns the path string from each arm, with the protocol and address set as side effects. Any other token is an UnexpectedToken error.

```mermaid
flowchart LR
A[parse_page] --> B[path or protocol]
A --> C[traits list]
A --> D[modifier bracket]
A --> E[annotations]
```

## Names, references and traits
Lines: 35-72

After the path, the parser reads an optional type annotation with try_parse_type_annotation, an optional as PageName, and an optional equals sign followed by a dotted reference to an upstream page. The reference turns the page into a page reference at lowering.

Then comes the trait list after an arrow. The first trait is required, and the loop accepts further identifiers with or without commas, so A, B and A B both parse. The loop does not skip newlines, so the list ends at the end of a line or at a bracket.

## A helpful error for a brace body
Lines: 73-100

A page has no braces. To help authors who write one anyway, the code defines a closure, page_line, that rebuilds a correct declaration from what was parsed. It clones the trait names, optionally adds one more, adds the as name and picks either the protocol word or the quoted path. The closure captures traits, name, protocol and path by reference. If the next token is an opening brace, the parser returns an UnexpectedToken error whose expected text shows the corrected line.

## Modifiers and annotations
Lines: 101-190

An optional bracket holds modifiers and shares its grammar with the app header through parse_modifier_bracket, which receives the PAGE_MODIFIERS list and a closure. The closure sets flags for initial and notFound, reads view and entity names, and delegates other keys to parse_head_modifier, which fills a PageModifiers record. The closure captures several local variables mutably, an example of a closure that borrows its environment for writing.

A destructuring let then pulls access, indexing, title, description, translation and image out of the record and discards label, icon and roles with underscore patterns, since those come from annotations below.

The annotation loop reads sigils on following lines. A sigil beginning with trait. gets an error that shows the right form. Icon and label take a string; roles takes a role list. The final match uses unreachable! because earlier code ensures only icon and label reach it.

## How the crate uses it
Lines: 191-215

The function returns a Page struct built from every field read. The orbital parser in mod.rs, defined elsewhere, calls parse_page for each page keyword it meets inside an orbital body, and the lowering stage turns the Page into the schema page object.
