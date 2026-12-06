## What this file is for
Lines: 1-17
This generated file renders the document-panel pattern in the terminal. It takes HTML text from a prop, strips the tags with a small hand-written scanner and shows the plain text. The header names the generator script. It is a molecule in the core components of the tui renderer.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. DocumentPanelRenderer is a unit struct with an associated constant NAME.

## The trait impl
Lines: 19-35
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Entity and context are unused. The title and the html value are read from the title and value props.

```mermaid
classDiagram
PatternRenderer <|-- DocumentPanelRenderer
DocumentPanelRenderer --> Frame : draws on
DocumentPanelRenderer --> Value : reads props
```

## Stripping tags
Lines: 36-76
The code builds the output String with a capacity equal to the input length, which avoids reallocations. A boolean in_tag and a String tag hold the scanner's state. A for loop walks the chars of the input. Outside a tag, a less-than sign starts one and any other char is copied. Inside a tag, a greater-than sign ends it, and otherwise the char is collected.

When a tag ends, its name is found by trimming leading slashes, splitting on whitespace, taking the first word and lowercasing it. If the name is a block level one such as p, div, br, li, a heading, blockquote, pre, a list or hr, and the text does not already end in a newline, a newline is pushed. The matches! macro tests a value against patterns, and the or patterns with pipes list the names. The tag buffer is cleared for the next tag.

```mermaid
stateDiagram-v2
Text --> InTag : less than
InTag --> Text : greater than
InTag --> InTag : collect char
Text --> Text : copy char
```

## Decoding and drawing
Lines: 77-94
Four entities, nbsp, lt, gt and amp, are replaced with chained replace calls. The text is split into lines with lines, blank ones are dropped with filter, and each remaining line is trimmed and turned into a Line. A Paragraph with word wrap and trim, and a Block with all borders and the title, is rendered into the area. Entities other than these four stay as written, and the ampersand replacement is last so that it does not double decode the others.

## How the crate uses it
Lines: 94-94
The core register module, declared elsewhere, registers the renderer by its pattern name.
