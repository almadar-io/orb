## What this file is for
Lines: 1-49
This file performs symbolic execution of an effect list for the prover. It sits under the obligations module of the proof directory in the eval crate and imports its names through use super::*. Instead of running effects against real data, the code walks them and records what they would do: which entity fields get set, which branch conditions were taken, and which rows are written. Each possible route through the effects is a Path.

Three small types describe the result. WriteOp is a Copy enum with Create, Update and Upsert. Data is an enum with three shapes of stored data: Fields, a map from field to expression; Whole, one expression for a whole record; and Merge, a record merged with literal keys. Write is a struct with the operation, the entity, an optional id, the data and a description of where it happened. The pub(super) marking makes all of them visible only to the obligations module and its children.

Path holds the frame, which maps entity fields written by set to their values over the starting state, the branch conditions, the writes, the evaluated values and notes. It derives Default, so Path::default is an empty path. Its read method uses subst_fields from the helpers file to rewrite an expression so that a field already set reads the set value. This models that later effects see earlier set effects.

## Running effects and branching
Lines: 51-146
run starts with one empty path and applies each effect in turn. For every current path it calls exec and extends the next list with the paths that come back. If the number of paths passes MAX_PATHS, the function returns an Err with a message. The result is a Result with a String error, and the question mark operator forwards errors upward.

exec takes the effect, a Path by value, a description of the site, the trait definition, an optional event and the Program. A path passed by value can be moved into the result without cloning. A let-else returns the path unchanged for anything that is not an array with a string head. A local closure named seq runs a list of effects in sequence by calling exec recursively. Recursion handles nested effects.

A match on the head string picks the behavior. For do it runs the body in sequence. For if and when it reads the condition through the current frame, clones the path for the yes branch and adds the condition, and adds a not of the condition to the no branch. It then selects the then and otherwise slices; Option::map with std::slice::from_ref turns one expression into a one-element slice. Each branch runs and the results are joined. For let it builds sequential bindings, substitutes each value into later ones and into the body using substitute_var from the witness module, using fold over the reversed values.

```mermaid
flowchart LR
A[effect list] --> B[run]
B --> C[exec]
C -->|if when| D[two paths]
C -->|do let| E[seq]
D --> F[Path list]
E --> F
```

## Set, persist and fetch
Lines: 147-285
For set, if the target is a top-level entity field written as a literal, the value is read through the path, pushed to evaluated and stored in the frame. Otherwise a note is added. Notes later explain why an obligation may be inexact.

For persist, the code finds the linked entity and removes trailing emit options with strip_trailing_emit_options. A closure named unknown records a write to an unknown target. It matches the first argument. A batch with literal tuples produces one Write per tuple, with create, upsert or update decided by a match whose fallback arm is continue. A batch built at run time still yields writes for the entities it names, with unresolved data, or an unknown write. A single create, update or upsert resolves the target entity with target_entity, finds the id, and builds the data with data_of. The binding pattern action @ ("create" | "update" | "upsert") shows an or-pattern with a name binding.

For fetch of the trait's own entity, the code adds a note and fills the frame with values read from the fetched row, because the fetch may rebind the entity.

## Data, write reach and lookups
Lines: 287-439
data_of decides what a write stores. A literal object becomes Fields. The word @entity written whole becomes the linked entity's fields as the frame holds them now. An object/merge call with a literal object becomes Merge. Anything else becomes Whole. The match uses guards with matches! to test nested shapes.

WriteReach answers what an effect list can write without listing its paths. It stores a set of entity names and two flags. The of function walks the effects with for_each. may_write reports whether a persist can write a row of an entity; an entity with the Runtime persistence is never reached, which the comment ties to EXEC-INVARIANT-1. walk recurses through all nested items, and persist records the entities or sets the unknown flag.

target_entity returns an entity name that is a literal or comes from an @config knob read through the trait's resolved config. The question mark operator on Option makes the chain short. batch_tuples classifies batch operations through classify_ops and collects op tuples; collecting an iterator of Options into one Option returns None if any element is None. fields_set_anywhere defines a nested function walk and scans every transition and tick for set effects to build a BTreeSet.

```mermaid
classDiagram
class Path
class Write
class Data
class WriteReach
Path --> Write : writes
Write --> Data : stores
```

## How the rest of the crate uses it
Lines: 439-439
The program submodule calls run to get the paths of a transition, and uses WriteReach, target_entity and fields_set_anywhere when it decides which obligations are owed. The Program type and the helper functions are defined in the sibling files.
