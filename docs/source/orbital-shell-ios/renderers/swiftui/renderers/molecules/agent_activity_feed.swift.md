## What this file is for
Lines: 1-41
This file draws the agent activity feed on iOS: the list of things an assistant did, grouped by conversation. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. AgentActivityFeedMoleculeView is a struct that conforms to View with the props as an AnyCodable value, defined elsewhere, and an onEvent closure.

The body reads the activities array and a working flag. When there are no activities and nothing is working, it shows an EmptyStateRenderer built from child props, with a sparkle icon and default titles that the props may override. Otherwise it groups the activities, and the body draws earlier conversations in a collapsed list when there is more than one group, then the last group as rows, then a thinking indicator while working. The if and else inside a SwiftUI body work because the body is a result builder, a feature that turns a list of statements into one view value.

```mermaid
flowchart LR
A[activities] --> B[conversations]
B --> C[earlier groups]
B --> D[current rows]
E[working] --> F[thinking]
```

## Grouping and rows
Lines: 43-74
The private conversations method returns an array of tuples with a labelled optional prompt and a list of indices. It walks the activities with enumerated, which pairs each item with its index. A user message starts a new group whose prompt is the message content, and the first activity starts a group even without a prompt. Other activities are appended to the last group by mutating a tuple field through the array subscript.

The rows method asks AtomKit.agentFacts for settled and ready flags for each activity, then draws one AtomAgentRow per index. AtomAgentRow and agentFacts are defined elsewhere. The earlier method wraps rows in a DisclosureGroup, the native expandable control, whose label shows a message icon and the prompt or a default text. When a group has a prompt, dropFirst skips the first index so the prompt is not repeated in its rows.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Active : activities arrive
Active --> Working : working true
Working --> Active : working false
```

## The thinking row and the entry point
Lines: 76-93
The private thinking property is a computed view: a spinning loader icon and a muted Thinking text, combined into one accessibility element with the updatesFrequently trait, so VoiceOver treats it as live. AgentActivityFeedRenderer is a ViewBuilder function that wraps the molecule in AnyView; its signature is the same as every renderer in this folder, so a registry elsewhere can call it by pattern name.
