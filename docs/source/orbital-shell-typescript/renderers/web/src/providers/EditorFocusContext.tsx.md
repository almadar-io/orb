## What this file is for
Lines: 1-6
This file provides, as React context, which editor holds keyboard focus. Its header says a focusable editor, such as CodeBlock, reports its own focus and blur here, and the keyboard router reads it to pick the capture-table entry a keydown belongs to. It imports React, createContext, useContext and useMemo.

## The EditorFocus interface and its factory
Lines: 8-23
EditorFocus has three members: focused, which returns the focused editor's id or null, focus, which takes an id, and blur, which takes an id and releases focus only when that id still holds it, so a late blur never clears a newer focus. createEditorFocus keeps a variable current in a closure and returns an object whose methods read and write it. A closure keeps the state private, so nothing outside the three functions can change it.

```mermaid
stateDiagram-v2
[*] --> None
None --> Held : focus id
Held --> Held : focus other id
Held --> None : blur same id
Held --> Held : blur other id
```

## Context and provider
Lines: 25-33
INERT_EDITOR_FOCUS is a constant object whose focused returns null and whose other two do nothing, so a component outside any provider can call the methods safely. The context uses it as its default value. EditorFocusProvider is a React.FC that creates the focus object once with useMemo and an empty dependency list, and provides it to the children. Its displayName is set for developer tools.

## useEditorFocus and how the crate uses it
Lines: 35-38
useEditorFocus returns the context value. Outside a provider nothing is ever focused, and the comment says the router then targets the shell. CodeBlock and the keyboard router are defined elsewhere, and they use this context to agree on where a keystroke goes.

```mermaid
sequenceDiagram
participant Editor as CodeBlock
participant Focus as EditorFocus
participant Router as keyboard router
Editor->>Focus: focus id
Router->>Focus: focused
Focus-->>Router: id
```
