## What this file is for
Lines: 1-21
This file renders the agent-activity-feed pattern, a list of what an agent did in a conversation. The header says text comes from the English catalog of the web version. It sits in the core molecules folder of the Dioxus renderer crate and leans on helper functions from the sibling file agent_activity_row, such as activity_row, accordion, thinking_row and typography, whose bodies are defined there.

AgentActivityFeedRenderer is a unit struct.

## Grouping activities
Lines: 16-50
Conversation is a private struct with an optional prompt, a start time and a list of activities. group_into_conversations takes a slice of Value, which is a borrowed view of a list, and returns a Vec of Conversation. It loops over the activities. A user message, or any activity when no group exists yet, starts a new group. Bool::then builds the Option for the prompt, so the text is only computed when the flag is true. Other activities are pushed onto the last group, found with last_mut, which gives a mutable reference to the final element.

conversation_rows asks activity_row_facts for per-row facts, zips the activities with them, and renders each row through activity_row. The returned Element holds a for loop inside rsx.

```mermaid
flowchart LR
A[activities] --> B[group into conversations]
B --> C[earlier groups]
B --> D[current group]
D --> E[conversation rows]
```

## Empty state and split
Lines: 52-100
The renderer reads the activities and a working flag. When there are no activities and the agent is not working, it returns an empty-state pattern built with render_pattern, with titles from props or from crate::i18n::t translations.

Otherwise the groups are split with split_last, which returns an Option of the last item and a slice of the rest. The match gives a pair of the earlier groups and the current group. In the None case, an empty slice from indexing with the range up to zero is used, a way of getting an empty slice with the right type.

## Earlier conversations as an accordion
Lines: 101-187
When earlier groups exist, each becomes an AccordionEntry. Its header is a box spec with a message icon and a truncated text, the prompt or an Earlier activity label. Its content is a vstack of row specs. Rows skip the first activity when the group starts with a prompt, using a slice from index one. All specs are made with pattern_spec, defined elsewhere, which means the feed composes other patterns instead of drawing elements itself.

The entries are collected into a Vec by collect with the type inferred from the entries variable use. A title shows the count and the accordion helper draws the entries.

## Final markup
Lines: 188-199
The current group rows, or an empty vector, are drawn after the earlier block, and a thinking row is added when working. The registry, defined elsewhere, chooses this renderer when a spec names agent-activity-feed.

```mermaid
sequenceDiagram
participant R as Renderer
participant H as Row helpers
participant G as Registry
R->>H: group and facts
H-->>R: Conversation list
R->>G: render spec for accordion
G-->>R: Element
```
