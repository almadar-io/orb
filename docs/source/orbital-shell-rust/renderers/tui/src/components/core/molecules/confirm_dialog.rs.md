## What this file is for
Lines: 1-17
This generated file renders the confirm-dialog pattern in the terminal as a bordered box with a message and a fixed pair of button labels. The header names the generator script. It is a molecule in the core components of the tui renderer.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. ConfirmDialogRenderer is a unit struct with an associated constant NAME.

## The trait impl
Lines: 19-33
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Entity and context are unused.

```mermaid
classDiagram
PatternRenderer <|-- ConfirmDialogRenderer
ConfirmDialogRenderer --> Frame : draws on
ConfirmDialogRenderer --> Value : reads props
```

## Drawing the dialog
Lines: 34-42
The title defaults to Confirm and the message to Are you sure. A vec! macro builds two lines, the message and the literal text of two buttons. The Paragraph gets a Block with all borders and the title, and is rendered into the area. The buttons are text only; this file does not wire them to events, and any such wiring would be defined elsewhere.

```mermaid
flowchart LR
A[title] --> D[Block title]
B[message] --> C[Line list]
C --> E[Paragraph]
D --> E
E --> F[Frame]
```

## How the crate uses it
Lines: 42-42
The core register module, declared elsewhere, registers this renderer by its pattern name.
