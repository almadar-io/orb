## What this file is for
Lines: 1-25
This file defines useInlineTextEdit, a hook that lets a user double-click a piece of rendered text and edit it in place. The header comment gives the rules: only elements marked with the data-inline-text attribute qualify; Enter or click-away saves the text as a local UI:PROP_CHANGE event for that prop of that element; Escape cancels; and values bound to data, such as an expression starting with an at sign, are not editable, and a notice is shown instead.

The address of the element comes from the rendered DOM through deriveEditFocusFromElement, so one editor serves canvas cards and a live preview. The imports come from the renderer's core module (event bus, translation, the attribute name constant) and from lib helpers whose bodies are defined elsewhere.

InlineTextEditOptions has the rendered schema, which may be null or undefined, an enabled flag, and an optional node object naming a trait and transition event the host knows better than the DOM.

## Setting up the handler
Lines: 27-35
The function returns a handler of type (e: React.MouseEvent) => void, built with useCallback. It reads the event bus emit function, the translate function t, and an access value from a React context, ElementEditAccessContext. The node's two names are copied to plain variables so the dependency list holds strings, not the node object.

## Finding what was double-clicked
Lines: 36-54
The handler returns at once unless editing is enabled, a schema exists, and the click target is an Element, which narrows the type for the compiler. It climbs from the target with closest to the nearest element carrying the inline-text attribute, reads the prop name from that attribute, and climbs further to the pattern element carrying a data-pattern-path or data-orb-path attribute. The instanceof HTMLElement checks guard against null and prove the types.

deriveEditFocusFromElement turns the pattern element into a focus, and withNodeTransition overrides its trait and transition with the host's. If the focus lacks a trait, transition or path it returns without doing anything. Past that point it calls preventDefault and stopPropagation. propAccessAt answers whether the prop is editable. If not, it picks a message by reason, fixed, loading or bound, translates it, and emits UI:NOTIFY with severity info.

## Checking the value is a literal
Lines: 55-68
resolvePatternConfig looks up the pattern's configuration object in the schema, using the orbital, trait, transition and path of the focus. The current prop must be a string that does not start with an at sign; otherwise the bound-value notice is emitted and the handler stops. This is the rule that only literal text is editable.

The original text and a selection object are captured. The selection spreads the slot only when present, using a conditional spread of an object, a compact way to add an optional key.

## Editing, saving and cancelling
Lines: 69-102
A done flag makes finish run once. finish removes the two listeners, removes contenteditable, reads the new text, restores the original on cancel, and on save emits UI:PROP_CHANGE with scope local when the text actually changed. onKey is declared after finish yet used inside it; that is fine because finish only runs later, after both consts exist. Enter without Shift saves, Escape cancels, and every key stops propagating so global shortcuts do not fire during typing. Blur saves.

The element then becomes contenteditable, gets the listeners, takes focus, and its whole content is selected through a Range and the window selection.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Editing : double click
Editing --> Saved : Enter or blur
Editing --> Cancelled : Escape
```

Other files call this hook to get a double-click capture handler; the UI:PROP_CHANGE event is consumed elsewhere.
