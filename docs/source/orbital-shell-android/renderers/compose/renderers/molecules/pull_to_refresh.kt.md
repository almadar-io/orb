## What this file is for
Lines: 1-29
This file defines PullToRefreshRenderer, a container that lets the user pull down to refresh its content. It is a molecule in the Android shell, with the usual signature of props, modifier and onEvent. The OptIn annotation acknowledges that Material 3's pull to refresh API is marked experimental, which Kotlin requires callers to accept explicitly.

The function reads the refresh event name and an optional payload object, using the Elvis operator to fall back to an empty JsonObject. refreshing is state: var refreshing by remember mutableStateOf(false). A LaunchedEffect keyed on refreshing runs a coroutine: when refreshing becomes true it waits five seconds with delay and then clears the flag. The renderer does not know when the program has finished refreshing, so this timeout is how the spinner always ends.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Refreshing : pull or tap
Refreshing --> Idle : five seconds
```

## The refresh box
Lines: 30-47
PullToRefreshBox from Material 3 takes isRefreshing and an onRefresh lambda. The lambda sets refreshing to true and, if an event name exists, sends it through onEvent with an envelope from eventEnvelope carrying the payload. Inside it a Column shows, when an event exists, a right-aligned ghost refresh button that sends the same event and payload, so the action also works without a pull gesture, which helps accessibility. The child nodes of the pattern are drawn through RenderChild at full width.

```mermaid
flowchart LR
A[pull gesture] --> B[onRefresh]
C[refresh button] --> D[onEvent]
B --> D
```

The renderer registry of the shell maps the pull to refresh pattern to this function.
