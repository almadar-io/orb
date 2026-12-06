## What this file is for
Lines: 1-41
This child module of the kernel works out which fields of each frame a browser actually reads, a rule cited as EXEC-DIST-8. A session's frame delta is narrowed to those fields before it is sent, so a browser is not sent data its client code never touches. The facts are built once per registration from the trait definitions, and the function client_view in a sibling module narrows deltas using them.

The file starts with use super::*, which brings in the kernel's imports such as HashMap, HashSet, Arc, TraitDefinition and DispatchMode, then imports the frame delta types and the residence helpers. LIFECYCLE lists the four lifecycle event names. BrowserFacts is a pub(super) struct with a map from frame key to the fields read and a set of event names that some pattern prop names. BrowserFields is a public enum of two variants: All, and Named holding a set of field names. Its keeps method says whether a field is kept, and a Named set always keeps the id field. union merges two values with a match on the pair of references, where All absorbs anything and two Named sets are extended. The match shows how Rust's tuple patterns express a small decision table.

## Part, the expression walker
Lines: 43-127
Part collects what the browser-site portion of an expression reads of @entity. It has a set of field names, a whole flag for a bare @entity, a list of events the part emits, and a flag for an emit whose event is computed. It derives Default.

read_text scans a string for every @entity token using match_indices. It skips a match preceded by an identifier character, then looks at the byte after the token. A dot followed by an identifier records a field name, an identifier character directly after means a longer name and is ignored, and anything else counts as reading the whole row. A closure named ident captures the character class.

walk is a recursive function over the SExpression type, which is an enum of String, Array, Object and others. For a string it reads text. For an array, it looks at the head as an operator and returns early when the effect runs on the server, so server-site effects are the host's and not counted, except render-ui. It then decides how many leading items to skip with a match on the head and second item. A set on an @entity field reads that field, so a carried row keeps it. An emit with a literal event records the event, and an emit with an expression sets any_emit. For an object, it records completion routes in an emit field, then walks every value.

```mermaid
flowchart LR
A[Part walk] --> B[read_text]
A --> C[emits list]
A --> D[BrowserFields]
```

## Helpers
Lines: 129-149
renders collects every render-ui expression wherever it sits. The lifetime parameter 'e ties the references stored in the output vector to the expression borrowed from, so the function returns pointers into the input without copying. listen_source_matches says whether a listener's declared source accepts an emitter trait, where no source or Any matches everything.

## Building the facts
Lines: 151-327
browser_facts is a cache. It reads the stored Option under a read lock, and on a miss it builds BrowserFacts and stores it under a write lock. The cache is dropped when a trait registers. build_pattern_events serializes each transition and tick effect to JSON and calls a helper that finds events named by pattern props.

build_browser_reads is the main computation, in stages. First, for each trait, it walks its render-ui effects to learn what rendering reads and which events the UI names, and it builds a Part for each transition from its guard, effects and ensures, plus a list of listens. Second, it computes which transition events are reachable in the browser. A trait that runs in the client, or has dynamic UI, counts all its events. Others count lifecycle events and those the UI names. A work list then follows emits through listeners: a closure named follow marks each emitted event and its listeners' triggered events as reachable, with a special case for an emit whose event is computed. The loop uses while let with pop until the list is empty, which is a standard fixed-point search.

Third, for each trait it unions the fields read by rendering, by each reachable step, by client ticks, by reachable listens and by state holds. Last, it fills a table keyed by both the frame key and the trait name. The closures here mutate captured sets, so they are declared with let mut and called with explicit extra arguments to avoid borrowing conflicts.

## Narrowing a delta
Lines: 329-356
browser_frames takes a mutable FrameDelta and returns early unless it belongs to a session, because an unversioned delta is the state a stateless host's browser carries back. It looks up the facts, defines a closure that finds the frame's key by splitting at a separator character and retains only the kept fields of a map, and then matches each FrameOp: Put narrows one frame, Set narrows each frame in a list, and Del and Clear are left alone. It finally drops Set ops whose frames are all empty and removes empty frames from the remaining Set ops. The delta is narrowed in place, so no new allocation is needed. The kernel calls this when it prepares a client's view of a dispatch result.
