## What this file is for
Lines: 1-42
This file renders the reply-tree pattern, a threaded comment view where each reply can have its own replies. The comment says text is the English catalog of the web version. It reuses helpers from the sibling agent_activity_row module: field, plain_text_of, render_pattern and typography.

Three types describe the data flow. TreeConfig holds the four optional event names, a show_actions flag and a max_depth. NodeProps holds one node Value, its depth, the config, a Signal<Vec<String>> of collapsed ids, the owned view and the registry. TreeProps holds the top level props. A Signal is a Copy handle to shared reactive state, so passing it as a prop gives every node access to one list.

```mermaid
flowchart LR
A[ReplyTreeRenderer] --> B[Tree]
B --> C[ReplyNode]
C --> C
C --> D[collapsed signal]
```

## Helper functions
Lines: 43-66
node_list matches on the nodes field: an array becomes a Vec of cloned items, a single object becomes a one item Vec, and anything else is empty. The binding node at Value::Object(_) names the whole matched value. collect_collapsed walks the tree recursively with a mutable Vec passed by &mut, pushing ids whose collapsed flag is true. event_name reads an event field and drops empty strings. TEXTAREA_CLASS is a long class constant.

## The ReplyNode component
Lines: 67-130
ReplyNode reads the author, avatar, content, time, vote and replies. A signal reply_open tracks the reply box, and draft holds the typed text. Whether the node is collapsed is found by calling contains on collapsed.read(). at_max_depth compares the depth with the config.

The collapse toggle is a button spec with the action name __local_collapse, rendered with render_with_local_sink. The closure ignores other names, then writes to the shared list: it removes the id if present, or pushes it. list.write gives a mutable guard to the Vec. The avatar is rendered with render_pattern.

## Local sinks for votes and buttons
Lines: 131-282
The vote stack is a vote-stack spec with a local event. The closure takes the next vote from the payload and sends the configured vote event to the real sink with the node id and vote. The flag button uses the configured event and a payload directly when one exists. The reply button toggles reply_open. The send button uses the configured reply event as its action, disabled while the trimmed draft is empty, and its closure clears the text and closes the box, returning true only when there is no configured event, which means the event was handled locally. The return value tells the host whether the event is consumed. Cancel clears and closes. A continue button leads to deeper threads.

```mermaid
sequenceDiagram
participant B as vote button
participant L as local sink
participant S as sink
B->>L: __local_vote
L->>S: voteEvent with nodeId
```

## The rsx and recursion
Lines: 283-347
The tree draws a left column with a toggle and a vertical line, and a right column with the avatar, author, time, content, actions, an optional reply box and the children. When there are replies and the node is not collapsed, it either shows the continue button at the max depth, or renders each child as another ReplyNode with depth plus one. A component calling itself is recursion, and the key attribute keeps each child tied to its id.

## Tree and renderer
Lines: 348-411
Tree makes the collapsed signal once with use_signal, seeded by collect_collapsed. With no nodes it returns a no replies message early. It builds a TreeConfig, with max_depth from maxDepth defaulting to 6, and renders each top level node at depth zero. The impl of DioxusPatternRenderer names the pattern reply-tree and wraps Tree. The registry maps the name to this renderer.
