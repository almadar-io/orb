## What this file is for
Lines: 1-62

This file defines ReplyTree, a recursive renderer for nested comment threads. Each node can be collapsed, voted on, replied to inline and flagged. It sits in the web renderer's molecules folder and composes the VoteStack molecule from a sibling file with Avatar, Typography, Button, Box and Input atoms.

ReplyNodeRow describes the fields read from each node: author name, content, optional avatar url, posted time, vote count, the user's vote, a collapsed flag, and replies. The replies field has the same row type nested inside EntityWith, a core type that adds an id, so the interface refers to itself and describes a tree of any depth. VoteValue is imported from VoteStack with an inline type modifier.

ReplyTreeProps extends A11yProps with the nodes, a maxDepth, four direct callbacks and four matching event props, each typed EventEmit with a payload shape, plus showActions and className. ReplyTreeNodeProps is the private props type of the recursive node component. It carries the same callbacks and events, the node itself as an EntityRow, the depth, and the collapsed set with its toggle function.

```mermaid
classDiagram
ReplyNodeRow --> ReplyNodeRow : replies
ReplyTreeProps --> ReplyNodeRow : nodes
ReplyTreeProps --> VoteValue : vote events
```

## One node: values and handlers
Lines: 63-138

ReplyTreeNode is a private React.FC. It reads the event bus and translation, then pulls fields off the loose EntityRow with casts such as as string and as VoteValue or undefined. The comment on the file's types explains the row is typed loosely, so the casts restore the shapes.

hasReplies is a double negation to boolean. isCollapsed asks the shared Set whether this id is in it. atMaxDepth compares depth to maxDepth. Two useState hooks hold whether the inline reply composer is open and the draft text.

handleVote calls onVote and emits the vote event with the node id and vote. handleReply notifies the host and toggles the composer, and does not emit the reply itself. handleSubmitReply trims the draft, returns on empty text, emits the reply event with parentNodeId and content, and resets. handleCancelReply, handleFlag, handleContinue and handleToggle follow the same pattern. Each handler is wrapped in useCallback with its dependency list.

```mermaid
stateDiagram-v2
[*] --> replyOpen : handleReply
replyOpen --> [*] : handleSubmitReply
replyOpen --> [*] : handleCancelReply
```

## One node: markup and recursion
Lines: 139-286

The node is a row with a narrow gutter and a main column. The gutter shows a collapse Button with a chevron and an aria-expanded value when there are replies, and a thread line below it when expanded. The main column shows the avatar, author and time, the content with whitespace preserved, and, when showActions is true, a VoteStack, a reply Button and a flag Button, with ARIA labels that include the author.

When the composer is open, a textarea Input and send and cancel Buttons appear, and send is disabled while the trimmed draft is empty.

The recursion is at the end. When there are replies and the node is not collapsed, a ternary checks depth. At the maximum depth it shows a continue thread Button that calls handleContinue, so very deep threads move to another view instead of nesting forever. Otherwise it maps each child to another ReplyTreeNode with depth plus one and all the same props. A component rendering itself is how a tree of unknown depth is drawn. The non-null assertion replies! is safe because hasReplies already checked.

```mermaid
flowchart TD
A[ReplyTreeNode] --> B[atMaxDepth]
B --> C[handleContinue]
B --> D[replies]
D --> A
```

## Top-level component and use
Lines: 287-365

collectInitiallyCollapsed is a recursive function that walks the nodes, adds the id of every node whose collapsed flag is true into a Set passed as an accumulator, and recurses into replies. It returns void and mutates the accumulator.

ReplyTree defaults maxDepth to six and showActions to true. nodeList normalizes a single node, an array or nothing into an array. The collapsed Set is created with a lazy initializer function in useState, so the walk runs only once. toggleCollapse uses a functional update that copies the Set before changing it, because React state must not be mutated.

With no nodes it shows a translated empty message. Otherwise it maps each root node to a ReplyTreeNode at depth zero. The component is exported by name with a displayName, and its parents are defined elsewhere.
