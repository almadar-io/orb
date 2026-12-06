## What this file is for
Lines: 1-17
This file renders the confirm-dialog pattern, a modal that asks the user to confirm or cancel. It sits in the core molecules folder of the Dioxus renderer crate and builds a tree of specs for the modal, buttons, icon and text, which the registry draws. ConfirmDialogRenderer is a unit struct with a NAME constant. first_string takes a slice of key names and returns the first string found, using find_map, which applies a function and stops at the first Some. It lets the pattern accept both confirmText and confirmLabel.

## Choosing the look and the labels
Lines: 18-55
The variant, which defaults to danger, is matched to a tuple of an icon, a background class, an icon color class and a button variant. The warning, info and default variants have their own tuples, and every other value uses the underscore arm, which is the danger look with a trash icon. Reading the loading flag, the title, the confirm and cancel texts, and the two event names follows. The confirm and cancel texts fall back to translations from crate::i18n::t, and the events default to CONFIRM and CANCEL. The message is read from message or description and cloned, since Option::cloned turns an Option of a reference into an Option of a value.

```mermaid
flowchart LR
A[variant] --> B[icon]
A --> C[colors]
A --> D[confirm button variant]
```

## Buttons and footer
Lines: 55-119
The cancel button is a secondary button spec, disabled while loading, with the cancel event as its action. The confirm button uses the variant from the match, shows the loading text while loading, and sends the confirm event. Both are put in an hstack footer with right alignment. The icon box is a colored box holding an icon spec. The if expression inside the label field picks one string, and the call to into after the block converts it to the type the Value wants.

## Body and modal
Lines: 120-217
The body begins with a title typography spec. A match on the optional message then handles three cases: a string becomes a muted body text, any non-null node is added as it is, which lets a caller pass a whole spec as the message, and other cases add an empty text. The at-style pattern and guard in the second arm check for a non-null node. If an error object is present, its message is shown as an alert text in the error color.

The body is an hstack with the icon box and the content box. The modal spec has isOpen, a size, no close button, and overlay and escape closing turned off while loading. Its close event is the cancel event, so closing the dialog by any other means counts as cancel. The footer and body are attached, then the className and a list of accessibility keys are copied from the props if present. The registry renders the modal spec and returns its Element.

```mermaid
sequenceDiagram
participant R as ConfirmDialogRenderer
participant G as Registry
participant M as Modal
R->>G: modal spec with footer and body
G->>M: render modal
M-->>R: Element
```

Other code, defined elsewhere, can place a confirm-dialog spec in a trait view and listen for the confirm and cancel events it names.
