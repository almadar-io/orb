## What this file is for
Lines: 1-48
This file draws the agent chat feed on iOS: a scrolling conversation of user requests, tool steps and assistant replies. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. AgentChatFeedMoleculeView is a struct that conforms to View with the props as an AnyCodable value, defined elsewhere, and an onEvent closure.

It keeps three pieces of state. showRaw uses AppStorage, a wrapper that persists a value in user defaults under a key, and the init builds it with the key named by the rawLlmPreferenceKey prop through the underscore wrapper name. openTurns is a State set of expanded turn numbers, and copied remembers which reply was just copied.

A private struct Turn holds an optional request index, step indices, reply indices and a start time. Nesting a type inside another keeps it private to the view. isUser and isReply classify an activity by its type and role. The turns method walks the activities and starts a new Turn at each user message, or at the first item, and appends replies and steps to the last turn by mutating the array element.

```mermaid
flowchart LR
A[activities] --> B[turns]
B --> C[request]
B --> D[steps]
B --> E[replies]
```

## The body and scrolling
Lines: 50-87
When there are no activities and nothing is working, the body shows an empty state. Otherwise it groups the turns and draws them inside a ScrollViewReader, which gives a proxy that can scroll to a view by id. The content sits in AlmadarBoundedScrollView, a helper defined elsewhere, and a ForEach calls the turn method for each group. While working, a spinning loader and a Thinking text appear. A nearly invisible view at the end carries the id chat-end, and two onChange modifiers scroll to it with animation when the number of activities or the working flag changes. The scroll view is labelled Conversation for accessibility and gets a verification id from the id prefix prop.

```mermaid
sequenceDiagram
participant P as Props
participant V as Feed view
participant S as ScrollProxy
P->>V: new activity
V->>V: onChange fires
V->>S: scrollTo chat-end
```

## Dates, turns and steps
Lines: 89-175
The day method turns a millisecond timestamp into Today, Yesterday or a medium date, using Calendar and DateFormatter. clock formats a short time. The turn method is a ViewBuilder that draws one turn. It shows a day divider when the day changes, the user request on the right with its time, and then the steps. A live turn, the last one while still working with no replies, shows its step rows directly. Otherwise a ghost button reads Worked through some steps and toggles the turn's index in openTurns; opening it shows an optional Raw LLM switch bound to showRaw and the step rows beside a vertical border line. Both controls are built as child renderers, ButtonRenderer and SwitchRenderer, and their closures update local state.

Each reply shows an AtomAgentRow and its time. For messages a copy button writes the content to UIPasteboard and remembers the key, so the icon changes to a check. The stepRows method asks AtomKit.agentFacts for settled and ready flags and draws one AtomAgentRow per step, both defined elsewhere. Values like local true in the child props keep these actions inside the view instead of sending them to the kernel.

## The renderer entry point
Lines: 178-185
AgentChatFeedRenderer is a ViewBuilder function that returns the molecule inside AnyView and ignores the modifier. It has the same signature as every renderer in this folder, so a registry elsewhere can look it up by pattern name.
