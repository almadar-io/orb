## What this file is for
Lines: 1-31

This file defines InMemoryPersistence, an in-memory store that acts as both a persistence handler and a fetch handler. The comment calls it a handler for testing. It is a child module of the executor, and it starts with a use of everything from the parent.

The struct derives Debug and Default. It holds the rows in a read-write lock around a HashMap from entity type to an IndexMap from id to row. An IndexMap keeps insertion order, which the comment says matches the JS store's Map. It also holds an AtomicU64 counter for ids and an optional shared table of entity policies. The fields are pub(super), so the executor module and its children can reach them, but nothing outside.

new calls Self::default, which works because every field has a default. with_entity_policies is a builder style method that sets the policy table. generate_id uses fetch_add on the atomic with SeqCst ordering and formats an id of the form id followed by a number. An atomic counter gives unique ids without locking.

## The PersistenceHandler impl
Lines: 32-113

create takes a write lock and finds or creates the collection with entry and or_default. It looks for an id in the data, using an if let that returns an Option, and falls back to a generated id with unwrap_or_else. It clones the data, inserts the id into the object, stores the record and returns it.

read takes a read lock, finds the collection and then the row, clones it, and turns a missing row into an error with ok_or_else, so the error message is built only when needed. find is overridden to return Ok of an Option, with no error for a miss, which fits the trait's distinction between a miss and a failure.

update finds the collection and the row, or returns a collection not found or entity not found error. It merges the new fields into the existing object, with a tuple pattern that matches only if both are objects, and returns a clone. delete uses shift_remove on the IndexMap, which removes an entry and keeps the order of the rest. list collects the row values into a Vec, with unwrap_or_default for a missing collection. The lock guards drop at the end of each function, which releases the locks.

## The FetchHandler impl and filter interpolation
Lines: 115-201

fetch copies the rows for an entity type, either the one row for an id or every row, inside a block so the read lock ends before the next step. It looks up the entity's read policy, but skips it when a program step scope is active, because a program step is not subject to the policy. It then calls scope_fetched_rows, a helper imported in the parent file, which applies the policy, filter, offset and limit to the rows in place and returns the total before paging. The result is a FetchPage.

interpolate_filter_trait_refs walks a filter value. A string that names the entity or a field of it is resolved against the issuing trait's context, with Null if it does not resolve. A config knob whose value is itself an entity binding is followed one step, since the knob should read the issuing trait's entity, not the candidate row. An array that is the row-scoped object get on the entity is kept as it is. Other arrays are mapped recursively with collect, and everything else is cloned. The fetch module in the same directory calls it before sending a filter to a handler.

```mermaid
classDiagram
PersistenceHandler <|-- InMemoryPersistence
FetchHandler <|-- InMemoryPersistence
InMemoryPersistence --> IndexMap : rows
InMemoryPersistence --> EntityAccessTable : policies
```

## How the crate uses it
Lines: 201-201

InMemoryPersistence is re-exported publicly through the executor and effects modules, so tests and simple hosts can plug it into an EffectExecutor as both handlers. Real servers supply their own stores, and the traits they implement are defined in the parent file.
