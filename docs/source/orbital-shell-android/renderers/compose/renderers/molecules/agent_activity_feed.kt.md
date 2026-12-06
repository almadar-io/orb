## What this file is for
Lines: 1-23

This file renders a feed of agent activity on Android: the steps an agent took, shown as a scrolling list with a thinking indicator while it works. It is a molecule renderer in the Compose shell and takes props as JSON, a Modifier and an onEvent callback.

AgentActivityFeedRenderer reads the activities as JSON objects, a working flag and a followLatest flag that defaults to true. It calls almadarActivityFacts, defined elsewhere, which returns a pair for each activity: whether it is settled and a ready count. Computing these facts once per render means each row does not need to look at its neighbors.

## Scrolling and the empty case
Lines: 24-37

rememberLazyListState keeps the scroll position across recompositions. A LaunchedEffect keyed on the number of activities and the working flag runs again when either changes; if followLatest is set and there are activities, it animates the list to the last item. Keys on a LaunchedEffect are how Compose restarts a coroutine when inputs change, and here the scroll happens when something new arrives.

If there are no activities and the agent is not working, the renderer shows an EmptyStateRenderer with a sparkles icon and default title and description text that can be overridden by props. This shows how one renderer composes another by building its props as JSON.

## The lazy list
Lines: 38-49

Otherwise a LazyColumn is drawn, which composes only the rows on screen. Its modifier bounds the page width, fills the width and fills the remaining flex space. The items call gives the count and a lambda per index; each row is an AgentActivityRowRenderer whose props hold the activity and its facts, and whose modifier tags the row with a verification id used by tests. When working, one extra item draws AlmadarThinkingRow.

```mermaid
flowchart LR
A[activities] --> B[almadarActivityFacts]
B --> C[LazyColumn]
C --> D[AgentActivityRowRenderer]
C --> E[AlmadarThinkingRow]
```

The row renderer is defined in agent_activity_row.kt, and the chat feed in agent_chat_feed.kt uses the same row.
