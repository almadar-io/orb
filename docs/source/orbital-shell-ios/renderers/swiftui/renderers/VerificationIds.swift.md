## What this file is for
Lines: 1-4
VerificationIds is a small Swift enum with no cases, used as a namespace for the accessibility identifier strings the iOS renderers attach to their views. A verifier can then find elements by these stable names. The file imports Foundation only.

## Action identifiers
Lines: 4-25
The static constant actionOverflow is the string action-overflow. The functions action, longPress, swipeLeft and swipeRight each take an event key and return a prefixed string, such as action- plus the key or action-long-press: plus the key. Swift's plus operator concatenates strings.

The function ids takes a variadic parameter, written with three dots, which arrives as an array of strings. It drops empty entries with filter and joins the rest with spaces. The doc comment says this gives one identifier to an element that dispatches several actions, such as a tap and a gesture. The closure uses the shorthand argument name dollar zero.

```mermaid
flowchart LR
A[Event key] --> B[action]
A --> C[longPress]
A --> D[swipeLeft]
A --> E[swipeRight]
B --> F[ids]
```

## Structure identifiers and how they are used
Lines: 27-42
The functions pattern, row, field and slot return strings prefixed with pattern-, row-, field- and slot-. They name a rendered pattern, a row, a form field and a layout slot.

CorePatternRegistry uses pattern to tag every rendered view. The other renderers use the rest through the verificationId and verificationContainer view modifiers from RenderersCommon.swift. Keeping every prefix in one place means a verifier and the renderers cannot drift apart.

```mermaid
flowchart LR
A[Renderer] --> B[VerificationIds]
B --> C[accessibility id]
C --> D[Verifier]
```
