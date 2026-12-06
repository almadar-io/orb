## What this file is for
Lines: 1-17
This generated file gives the terminal a stand-in for the video-embed pattern. A terminal cannot play video, so the renderer prints a labelled box listing the pattern's props. The header names the generator script that owns the text.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. VideoEmbedRenderer is a unit struct with an associated constant NAME.

## The trait impl
Lines: 19-31
The impl block satisfies PatternRenderer, defined elsewhere in the crate. A trait is a contract of methods; pattern_name returns NAME and render draws into a Rect on a Frame. The entity and context arguments are unused and marked with leading underscores.

```mermaid
classDiagram
PatternRenderer <|-- VideoEmbedRenderer
VideoEmbedRenderer --> Frame : draws on
VideoEmbedRenderer --> Value : reads props
```

## Building the lines
Lines: 32-65
Inside render, ratatui types are imported locally with use, which keeps names scoped to the function. A mutable vector of Line starts with a dark gray bold title made from the pattern name in brackets, built with Span::styled and a Style that uses the builder pattern: each method takes self and returns the modified style.

The code then pushes one line per prop: videoId, src, title, autoplay, controls and start. Each is read with get_string_or and a dash default, and formatted with format!. Because every prop is read as a string, booleans and numbers must be handled by the helper.

## Drawing the box
Lines: 67-76
The vector becomes a Text and then a Paragraph, with a Block that has all borders and a dark gray border style. The call chain shows method chaining on a builder. frame.render_widget draws it.

```mermaid
flowchart LR
A[Props] --> B[Line list]
B --> C[Paragraph]
C --> D[Block border]
D --> E[Frame]
```

## How the crate uses it
Lines: 76-76
The core register module, declared elsewhere, maps the pattern name to this renderer so video-embed nodes show this placeholder box.
