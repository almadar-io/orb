## What this file is for
Lines: 1-3
VerificationIds.kt defines the naming scheme for the test and verification identifiers the Compose renderers attach to their nodes. It is in the package generated.patterns.core and holds a single object, VerificationIds. In Kotlin an object is a singleton, a good fit for a group of pure helpers with no state.

## The id builders
Lines: 4-24
ACTION_OVERFLOW is a const val, a compile time constant, with the value action-overflow. Each function builds an id by joining a fixed prefix to a name with string concatenation. action gives action- followed by an event key, longPress gives action-long-press: and the key, and swipeLeft and swipeRight work the same way for swipe gestures. pattern, row, field and slot give pattern-, row-, field- and slot- ids.

ids takes a vararg of strings, which Kotlin packs into an array, filters out the empty ones and joins the rest with a space. It exists for a single element that dispatches several actions, such as a tap plus a gesture.

```mermaid
flowchart LR
A[Event key] --> B[action]
A --> C[longPress]
A --> D[swipeLeft]
A --> E[swipeRight]
B --> F[ids]
```

## How the crate uses it
Lines: 24-24
AtomKit.kt calls VerificationIds.action, longPress and field through its almadarActionId and almadarFieldId helpers, and CorePatternRegistry uses VerificationIds.pattern to tag every rendered pattern. Those ids reach the semantics tree as test tags, so a verifier can find an element by the event it dispatches.
