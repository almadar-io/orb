## What this file is for
Lines: 1-33

ChoiceButton is a small game atom: one selectable answer or branch in a dialogue or quiz, drawn as a wide button with an optional index number, sprite or icon, and a text. It sits in the game atoms folder of the web renderer.

The imports are the namespace form of React, the cn helper, resolveIcon and the IconInput type, Button, Box, Typography, GameIcon, the A11yProps, Asset and EventKey types from the core package, domPassthrough and the translation hook. This file has no 'use client' directive, unlike many sibling files.

ChoiceButtonProps extends A11yProps and lists the text, an optional index, an optional sprite asset that takes precedence over an icon, an icon, disabled and selected flags, an onClick callback, a declarative action as an EventKey, a payload and a class name. The payload type is a Record from string to string, number or boolean, so only simple values can travel with the event, and the doc comment gives the example of a next node id and a choice index for a branching story.

## The component
Lines: 35-95

ChoiceButton is a plain function component. It takes the text prop and renames it to textProp, then falls back to a translated default with the nullish coalescing operator, so an absent text still shows a label.

It renders a Button in the ghost variant and passes the action as the Button's action prop and the payload as actionPayload, so the Button itself emits the bus event on click, and the choice also supports a plain onClick. aria-pressed carries the selected state. The domPassthrough attributes are spread after, then the class names are joined with cn: a selected style with an accent color, an unselected style that reacts to hover, a dimmed style when disabled, and the caller's class.

Inside, an optional index prefix is drawn as a monospaced span with a trailing period. A sprite asset, if given, is drawn with GameIcon. Otherwise an icon is drawn: a string icon name is resolved with resolveIcon and rendered if found, and a component icon is rendered directly. These are written as immediately invoked arrow functions so a local variable with a capital letter can be used as a JSX tag; JSX needs a capitalized name to treat a value as a component. The text itself comes last. displayName is set at the end.

```mermaid
flowchart LR
A[ChoiceButtonProps] --> B[ChoiceButton]
B --> C[Button]
B --> D[GameIcon]
B --> E[resolveIcon]
```

How the crate uses it: it is listed in the generated component registry under its own name, so a program can render it as a pattern, and other game molecules such as dialogue views can compose it.
