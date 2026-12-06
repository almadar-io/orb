## What this file is for
Lines: 1-17
This file counts held memory. The doc comment says it counts the bytes of value data a table holds: string and byte contents, list and record slots with their keys, and each shared allocation header, with every allocation counted once however many holders reach it. Allocator and hash index overhead is not counted. It is gated by the std feature in the crate root, because it uses HashSet and Arc from the standard library.

ARC_HEADER is a constant of twice the size of a usize, the two counters that an Arc allocation carries. HeldBytes is a struct with a HashSet of seen addresses and a running total. It derives Default, so a fresh counter is HeldBytes default.

## Counting one value
Lines: 19-69
bytes returns the total and since subtracts a starting total, so one table of a larger walk can be measured while the seen set is shared. The private method first takes a raw pointer of any type T, casts it to usize and inserts it into the set; insert returns true only when the address was new. A raw pointer is an address with no ownership or lifetime, which is enough here because the code only compares addresses.

value is a match over the Value enum, from the value module. Null, Bool, Number, Int and Blob add nothing. Bytes and String count their header, the size of the container and its capacity, only if the address is new. Array adds the header, the Vec size and capacity times the size of one Value, then walks the items. Object adds a header and calls record. Lambda and Sealed use Arc as_ptr and size_of_val on the dereferenced value, which measures the size of the thing behind the pointer. Capacity rather than length is counted, since the memory is held whether it is used or not.

```mermaid
flowchart LR
A[value] --> B[string]
A --> C[array items]
A --> D[record]
D --> B
D --> A
```

## Rows, entities and records
Lines: 71-111
shared_value counts a value held through its own Arc, such as a stored row. entity looks at a SharedEntity, from the shared_entity module, takes its fields if it has any, and counts the field table, then each key and value. string counts a Shared of String. raw adds bytes a table holds outside any value, such as an arena capacity. record adds the map capacity times the slot size and walks keys and values. Because every method checks first before adding, a string reachable from many records is counted once.

## Tests and how the crate uses it
Lines: 113-153
The tests check that a shared string in two array slots is counted once, with the array overhead computed from the same constants. They check that a string is counted by capacity, using a String with capacity 100, and that scalars count as nothing. A third test shows that two equal strings in separate allocations count as two, since the identity is the address and not the content.

The doc comment cites EXEC-COST-2, a rule in the execution semantics document that other code in the crate follows when it reports table sizes. The callers that build a HeldBytes and feed it tables are defined elsewhere.
