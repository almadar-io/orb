## What this file is for
Lines: 1-7

This test module pins the shape of the payload that a fetch effect emits on success. The module comment says it follows the TypeScript wire: an object with data and totalCount, where totalCount is counted after the read policy and the filter and before offset and limit, and a lookup by id carries the row itself as data.

## The loaded helper
Lines: 8-50

loaded takes one fetch effect as a JSON value and returns an Option of Value. It builds a schema with an Item entity holding three instances, a and c of kind x and b of kind y, and a Loader trait whose GO transition runs the given effect. It creates a RuntimeKernel for the Server environment with an InMemoryEntityCache, registers the schema and dispatches GO.

It then digs the answer out of the outcomes with nested find_map calls. The inner match uses a pattern with a guard, Effect::Emit with event equal to LOADED, to return a clone of the payload. Option and find_map give a clean way to say there may be no success event at all.

```mermaid
sequenceDiagram
participant T as Test
participant K as Kernel
participant L as Loader
T->>K: dispatch Loader GO
K->>L: run fetch effect
L->>K: emit LOADED payload
K->>T: outcomes
```

## Small accessors
Lines: 52-63

field borrows into an optional payload and returns an optional reference to one key of the object, with an explicit lifetime a that ties the returned reference to the input. rows returns the length of the data array, using usize::MAX when data is not an array so a wrong shape fails any count assertion.

## The tests
Lines: 65-111

Five tests cover the contract. A limit of two returns two rows while totalCount is three. A filter on kind equal to x gives two rows and a total of two. An offset of five, past the end, gives zero rows but still reports three. A fetch by id b returns the row itself with total one. As a control, an id that does not exist emits no success event, so the payload is None.

```mermaid
flowchart LR
A[limit] --> E[totalCount]
B[filter] --> E
C[offset] --> E
D[by id] --> E
```

## How the crate uses it
Lines: 111-111

The file is test only. It guards the fetch effect implementation elsewhere in the kernel so the payload stays compatible with the TypeScript executor.
