## What this file is for
Lines: 1-39
This file defines ReplyTreeRenderer, a threaded comment tree with collapse, vote, reply, flag and continue thread controls. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. The OptIn annotation covers FlowRow.

The function reads the root nodes with almadarRows, a maximum depth of six, a flag for showing actions, and four event names. To know which nodes start collapsed, it declares a mutable set and a lambda collect. collect walks the tree without recursion: it makes an ArrayDeque from the start nodes, removes from the front, adds the node id when its collapsed flag is true, and appends the node's replies to the queue. That is a breadth first walk using a queue.

```mermaid
flowchart LR
A[roots] --> B[collect]
B --> C[initialCollapsed]
C --> D[collapsed state]
```

## State
Lines: 40-43
Three pieces of remembered state follow. collapsed is an immutable set of ids that starts from the walk. composing holds the id of the node whose reply box is open, or null. draft holds the reply text. Sets are replaced rather than modified, with the plus and minus operators, so Compose sees a new value each time.

## One node
Lines: 44-90
Node is a composable local function with a depth parameter. It reads id, author and replies. The left column holds a collapse button when there are replies, and a thin vertical line drawn with a Box when expanded, so the thread line appears. The right column shows an avatar, the author, the time and the text. When actions are shown, a FlowRow holds a VoteStackRenderer whose callback reads the next vote from the envelope and sends the vote event with the node id, a local Reply button that toggles the composer, and a Flag button that sends the flag event.

## Reply composer and children
Lines: 91-123
When composing equals this node's id, an input field and two buttons appear. Send is disabled while the draft is blank. It sends the reply event with the parent node id and the trimmed text, then clears the draft and closes the composer. Cancel just clears. When there are replies and the node is not collapsed, then if the depth has reached the maximum, a Continue thread button sends an event instead of drawing more levels. Otherwise Node calls itself for each reply with depth plus one. Recursion handles trees of any shape, and the depth limit protects the layout.

```mermaid
stateDiagram-v2
[*] --> Expanded
Expanded --> Collapsed : toggle
Collapsed --> Expanded : toggle
Expanded --> Composing : Reply
Composing --> Expanded : Send or Cancel
```

## Top level
Lines: 124-131
If there are no roots, a muted text says No replies yet. Otherwise a Column calls Node for each root at depth zero. The renderer registry of the shell maps the reply tree pattern to this function.
