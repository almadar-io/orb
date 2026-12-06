## What this file is for
Lines: 1-15
This file is the smallest wrapper in the molecules folder of the SwiftUI renderers on iOS. The comment says a molecule is a grouped container styled by tokens only. AgentActivityRowRenderer is a free function marked ViewBuilder that takes props as an AnyCodable value, an optional modifier and an escaping onEvent closure, and returns AnyView. It draws one row of the agent activity list, and the row view itself, AtomAgentRow, is defined elsewhere.

The function reads the activity and facts dictionaries from the props. Each lookup uses optional chaining and the nil-coalescing operator to fall back to an empty dictionary, so a missing prop never crashes. It then reads a settled flag and a ready count from the facts and builds an AtomAgentRow. The two facts are the same kind of values the activity feed computes with agentFacts for each row, so this renderer lets a single row be placed on its own.

```mermaid
flowchart LR
A[props] --> B[activity]
A --> C[facts]
B --> D[AtomAgentRow]
C --> D
```

## How the shell uses it
Lines: 15-15
A registry elsewhere in the shell maps the agent activity row pattern to this function, which has the same signature as every renderer in this folder. The activity feed and chat feed draw AtomAgentRow directly rather than going through this function.
