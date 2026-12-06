## What this file is for
Lines: 1-32

This file renders the agent chat feed on Android: a conversation grouped into turns, each with the user's request, the agent's work steps and its replies. It is a molecule renderer in the Compose shell, taking props as JSON, a Modifier and an onEvent callback.

AgentChatFeedRenderer reads the activities, a working flag, an id prefix defaulting to agent-chat and a preference key for showing raw model output. It gets the clipboard from a composition local and keeps a showRaw flag in remembered state keyed on the preference key. Two local functions, isUser and isReply, classify an activity from its type and role fields. A local class Turn holds an optional request, a mutable list of steps, a mutable list of replies and a start time. Classes can be declared inside a function in Kotlin, and they are visible only there.

## Grouping activities into turns
Lines: 33-43

The code loops over the activities and builds the turns list. A user message, or any activity when no turn exists yet, starts a new turn; a reply is added to the current turn's replies; everything else is added to its steps. The timestamp is parsed with toLongOrNull so a bad value becomes zero rather than an exception.

```mermaid
flowchart LR
A[activities] --> B[user message starts turn]
A --> C[steps]
A --> D[replies]
B --> E[Turn]
C --> E
D --> E
```

## Dates and scrolling
Lines: 44-70

Local functions use java.time to turn a stamp into a day, a clock string in HH:mm form, and a day label of Today, Yesterday or a formatted date, with a when expression over dates. The list state and a LaunchedEffect keyed on the activity count and working flag scroll to the last item. When there is nothing to show, an EmptyStateRenderer is drawn with a fixed hint text.

## Drawing each turn
Lines: 71-137

A LazyColumn draws one item per turn. For each turn the code derives the previous turn, whether this turn is live (the last one while working with no reply yet), the visible steps (raw model responses are filtered out unless showRaw is on), counts of tool steps, and a per-turn open flag in remembered state.

Inside, a divider with a day label is drawn when the day changes. The request is drawn with AgentActivityRowRenderer followed by its time. A live turn shows its steps directly; a finished turn with steps shows a ghost button reading how many steps were worked through, and expands to a switch for raw output plus the step rows. Replies follow, each with a time and, for messages, a copy button that puts the content on the clipboard as an AnnotatedString. A thinking row is added at the end while working.

The switch uses a local action, so its toggle changes only the showRaw state in this renderer and does not go to the kernel. The row renderer is in agent_activity_row.kt, and the pattern registry, defined elsewhere, maps the pattern name to this function.

```mermaid
sequenceDiagram
User->>Button: tap Worked through steps
Button->>Turn: toggle open
Turn->>Rows: draw step rows
```
