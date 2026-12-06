## What this file is for
Lines: 1-40
This file defines TabsRenderer, a molecule-tier Compose renderer that draws a strip of tabs and the content of the active one. It follows the standard renderer signature of props, Modifier and onEvent. The semantics imports at the top support accessibility roles and the selected flag.

The function reads items, or tabs when items is absent, as a list of JSON objects, using a safe cast and mapNotNull. Each tab object gets an id, taken from id or value. It reads the variant, the orientation and the tabChangeEvent. The internal active tab is state created with remember, starting at the defaultActiveTab prop, or the first tab marked active, or the first tab. The shown active tab is the activeTab prop when present, so the host can control the selection, and otherwise the internal state. This is controlled versus uncontrolled state, a common UI idea.

```mermaid
flowchart LR
A[props] --> B[tabs list]
A --> C[activeTab prop]
D[internal state] --> E[active id]
C --> E
```

## Building the tab strip
Lines: 41-80
If there are no tabs, a muted No items message is drawn. Otherwise the active tab's content is looked up, and the strip is built as a composable lambda, a value of type function from nothing to Unit with the Composable annotation. Inside it, tabItems loops over the tabs.

Each tab is a Row with optional pill styling, clipped and filled with the primary colour when active. Its clickable modifier uses Role.Tab and is disabled when the tab is disabled. On click it stores the id in internal and then sends the tab change event, and the tab's own event if different, each with a tabId payload. The semantics block marks selection for accessibility. The Row holds an optional glyph, the label and an optional badge. Non pill horizontal tabs get an underline Box in the primary colour when active.

```mermaid
sequenceDiagram
User->>Tab: click
Tab->>internal: set id
Tab->>onEvent: tabChangeEvent
Tab->>onEvent: tab event
```

## Layout and content
Lines: 81-109
The strip is placed in a vertical Column with a muted background for pills, or in a horizontally scrolling Row followed by a divider. The outer layout is a Row for vertical orientation, strip beside content, or a Column for horizontal, strip above content. The active content is drawn by AlmadarNode, a helper defined elsewhere that renders a child description.

The shell picks this function by pattern name. Helpers such as AlmadarText, AlmadarBadge and eventEnvelope are in sibling files of the package.
