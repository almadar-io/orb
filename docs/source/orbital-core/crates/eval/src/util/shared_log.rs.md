## What this file is for
Lines: 1-6
This file defines SharedLog, an append-only log whose clones share one chain of nodes. The module comment explains the use: both push and clone take constant time, so a dispatch can keep each step's view of the previous events and previous states without every view owning a copy of the log. It is tied to gap G-CROSS-288. The file uses Arc from std::sync for shared ownership, and adds the std prelude when the std feature is off.

## The linked chain
Lines: 8-30
Node is a private struct with a value, an optional link to the previous node held in an Arc, and the length of the chain up to this node. SharedLog is a struct with a single field, head, which is an Option of Arc of Node. It is a persistent linked list, in which each node is immutable and points backward, so two logs can share all the nodes they have in common.

Default and Clone are written by hand and not derived. A derive would add a bound that T must be Default or Clone, but an empty log and a clone of the head pointer need no such thing. Writing the impl directly keeps the bounds off the type parameter. The clone just bumps the reference count of the head Arc.

```mermaid
classDiagram
class SharedLog
class Node
SharedLog --> Node : head
Node --> Node : prev
```

## Reading and appending
Lines: 32-74
len reads the length stored in the head node with map_or, or zero for an empty log. is_empty checks whether there is a head. push takes the old head out with Option::take, computes the new length, and sets the head to a new Arc of Node pointing at the old head. Because only the head pointer of this log changes, any clone holding the old head still sees the old prefix.

iter walks from the head back along the prev links, collects references into a Vec with a reserved capacity, reverses them so the oldest comes first, and returns the vector's into_iter. Its return type is impl DoubleEndedIterator<Item = &T> + ExactSizeIterator, which names the capabilities of the result without naming its type. to_vec clones the items and requires T: Clone through a where clause on that one method. FromIterator lets a log be built with collect, by pushing each item.

## Dropping a long chain
Lines: 76-87
A custom Drop implementation unlinks the chain one node at a time. The default drop would free the head, which frees its prev, and so on recursively, and a log with a million nodes would overflow the stack. The loop takes the head, then uses Arc::try_unwrap to take the node out only when this is the last owner, and moves to the previous node. If another clone still shares the node, try_unwrap fails and the loop stops, leaving the rest to that owner. This is a common technique for long linked lists in Rust.

## Tests and how the crate uses it
Lines: 89-123
The tests check that a clone keeps its prefix while the original grows, that appending never copies the values, shown with Arc::strong_count on a held value across 100 views, and that dropping a log of one million items does not overflow the stack. The util module re-exports SharedLog, and the evaluator uses it for the previous-events and previous-states views of a dispatch.
