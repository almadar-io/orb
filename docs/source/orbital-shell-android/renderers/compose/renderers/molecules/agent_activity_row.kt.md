## What this file is for
Lines: 1-13

This file renders one row of agent activity on Android. It is the smallest piece of the agent feed family in the molecules folder of the Compose shell, and it takes the usual props as JSON, a Modifier and an onEvent callback.

## The row
Lines: 14-25

AgentActivityRowRenderer reads an activity object from the props with jsonObject, a helper defined elsewhere that returns null when the field is missing, and falls back to an empty object using the elvis operator. It also reads an optional facts object. A Box wraps the content, and inside it AlmadarActivityItem, defined elsewhere, draws the activity with two values taken from the facts: whether the activity is settled, defaulting to false, and a ready count, defaulting to 0. The safe call and elvis pair is how Kotlin supplies defaults for absent data without a null check at each step.

The renderer does no layout beyond the Box, and sends no events, so all appearance decisions sit in AlmadarActivityItem.

```mermaid
flowchart LR
A[props] --> B[activity and facts]
B --> C[Box]
C --> D[AlmadarActivityItem]
```

Both the activity feed in agent_activity_feed.kt and the chat feed in agent_chat_feed.kt build the props for this row. The feed passes facts it computed for the whole list; the chat feed sometimes passes only the activity.
