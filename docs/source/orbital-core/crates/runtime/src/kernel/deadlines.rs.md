## What this file is for
Lines: 1-16

This file implements deadline ticks (EXEC-TICK-9). Each armed row of a deadline tick holds the instant it is due, and the kernel reads it again whenever a dispatch that stepped the row ends. A host then runs the tick only once an instant has come, so it never polls. A bounded state's tick, with afterEntryMs, is due at the row's entry plus the bound (EXEC-TICK-8).

The Deadlines struct is crate-visible and derives Default. It holds two Mutex-wrapped maps. rows maps a pair of trait and tick to a BTreeMap from a pair of state entity and entity id to a due instant. fired remembers the instant each row last fired at, so a row fires once per instant. The BTreeMap keeps rows in sorted order, which makes the order of taken rows deterministic. The mutex is the crate's own orbital_core_base::sync one.

## Re-arming after a dispatch
Lines: 18-64

rearm_deadlines takes the dispatch outcomes and collects the rows stepped by traits that have a deadline tick, without duplicates, as tuples of an Arc of the definition and two strings. It drops the read guard on the definitions explicitly with drop before taking other locks, which avoids holding two locks at once. It enters a program session guard bound to a name with an underscore prefix, so the guard lives to the end of the function.

For each deadline tick of each touched row it computes the due instant. A match on a tuple of the due option and the last fired value sets due to None when the instant equals the last fired one, and otherwise forgets the fired mark. It then inserts or removes the row in the armed map with entry and or_default.

## Computing a row's due instant
Lines: 66-97

row_deadline returns an Option of f64. The question mark on get_state returns None when the row holds no state. It returns None when the tick has an applies_to list that excludes the current state. The entered instant is entry time plus after_entry_ms, and the at instant is evaluated from the tick context with instant_of. When both exist, the later of the two wins with max, otherwise whichever exists, using Option or.

## Taking due rows and reading the table
Lines: 99-136

take_due_rows removes rows whose instant is at or before now, records each as fired, and returns them in row order. due_deadline_ticks lists the trait and tick pairs with a due row, sorted, and next_deadline_ms finds the earliest instant with flat_map and reduce using f64::min, since f64 is not Ord and min cannot be used directly. That tells a host's driver how long it may sleep.

```mermaid
stateDiagram-v2
[*] --> Armed : rearm deadlines
Armed --> Taken : take due rows
Taken --> Armed : rearmed for another instant
Taken --> [*] : none due
```

## How the crate uses it
Lines: 137-137

The dispatch code calls rearm_deadlines after each dispatch, and a host's tick pass calls due_deadline_ticks, take_due_rows and next_deadline_ms. The tick definition type and clock_now are defined elsewhere.
