## What this file is for
Lines: 1-25

FrameTable stores the kernel's entity frames, one per frame slot, and a version number for each slot's last write. A repaint compares the versions it last saw with the current ones and re-reads an instance's entity only when one moved. SharedEntity is defined in another module.

FrameSlot is a type alias for a tuple of two Strings, visible to the crate only. The struct derives Default, so an empty table is made with FrameTable::default. It has four fields: the frames map, a versions map, a next counter, and an epoch counter that is bumped when something every frame reads changes, such as the registered entity defaults.

The Deref implementation sets the target to the HashMap of frames, so read methods of the map such as contains_key work directly on the table, while writes must go through the table's own methods to keep versions in step.

```mermaid
flowchart LR
A[FrameSlot] --> B[frames]
A --> C[versions]
D[next] --> C
```

## Methods
Lines: 27-63

insert increments next and stores that number as the slot's version, using get_mut with a match so an existing entry is updated in place and a new one is inserted, then stores the frame. remove drops the version and returns the removed frame as an Option. retain takes a mutable closure bound by impl FnMut, filters the frames, then retains only versions whose slot still has a frame, borrowing the frames map immutably while versions is mutably borrowed, which is allowed because they are different fields.

version returns Option of u64, copied from the map. mark_all bumps the epoch and epoch reads it.

## Tests
Lines: 65-104

Three tests in an inline tests module guarded by cfg(test): a write moves its own slot's version and no other, a removed or dropped frame leaves no version so a server keeps none for ended sessions, and mark_all changes the epoch.

```mermaid
stateDiagram-v2
[*] --> Absent
Absent --> Versioned : insert
Versioned --> Versioned : insert again
Versioned --> Absent : remove
```

## How the crate uses it
Lines: 104-104

The table is crate visible only. The kernel holds it to answer repaint questions; how it is called is defined elsewhere.
