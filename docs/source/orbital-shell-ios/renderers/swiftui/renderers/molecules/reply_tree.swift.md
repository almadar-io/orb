## What this file is for
Lines: 1-24
This file renders a threaded reply tree, a nested comment view with voting, replying, flagging and collapsing. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

ReplyTreeNodeView is a struct conforming to View that draws one node and, recursively, its replies. It stores the owner props, the node, the depth and an onEvent closure. State properties hold collapsed, seeded from the node by a custom init, composing and draft text. The nodeId property reads the node's id as text.

## The node body
Lines: 26-60
The body reads the replies and the author. An HStack puts a narrow gutter on the left and the content on the right. The gutter shows a chevron button that toggles collapsed when replies exist, or a spacer when not, plus a thin vertical line when the replies are expanded. The content shows an avatar, author name and post time, the message, then actions when showActions is true, a composer when composing, and the child replies when expanded. A verification container id uses the node id.

```mermaid
flowchart LR
A[Gutter] --> B[Header]
B --> C[Content]
C --> D[Actions]
D --> E[Composer]
E --> F[Child replies]
```

## Actions and composer
Lines: 62-121
The actions function shows a VoteStackRenderer, defined elsewhere, a Reply button and a Flag button. The vote closure reads the next vote from the envelope payload and sends the owner's voteEvent with the node id and the vote. Reply toggles composing locally. Flag sends the owner's flagEvent with the node id.

The composer function shows a textarea InputRenderer whose local callback stores draft text, plus Send and Cancel buttons. Send is disabled while the trimmed draft is empty. Its closure trims the text, uses guard to skip empty text, sends the replyEvent with the parent node id and content, then clears the draft and closes the composer. Cancel just clears and closes.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Composing : tap Reply
Composing --> Idle : Send
Composing --> Idle : Cancel
```

## Recursion and depth
Lines: 123-140
The children function is a ViewBuilder. If the depth has reached the maxDepth prop, default six with a floor of one, it shows a Continue thread button that sends continueThreadEvent with the node id, instead of drawing more levels. Otherwise it draws a ForEach of ReplyTreeNodeView values with depth plus one. A struct can create more instances of itself inside its body because the nested views are values built on demand, not stored fields. The depth cap keeps the layout from sliding off the screen.

```mermaid
sequenceDiagram
participant N as Node at depth d
participant C as children
participant M as Child node
N->>C: replies
C->>M: depth d plus 1
C->>N: Continue thread at max depth
```

## The public renderer
Lines: 142-156
ReplyTreeRenderer reads the root nodes with AtomKit.rows, defined elsewhere, and returns a VStack of ReplyTreeNodeView values at depth zero, wrapped in AnyView and grouped for accessibility. It is called by the registry defined elsewhere in the shell.
