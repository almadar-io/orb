## What this file is for
Lines: 1-37
This file reads the static shape of a persist batch effect: one effect that writes many rows. The header gives the IR form, a persist, the word batch, an ops argument and an optional emit block. The ops argument evaluates to an array whose elements are create, update, delete or upsert tuples. The module is the one place that reads which op tuples are written out literally, and so which entities the batch is known to touch. Placement, validation and code generation all ask here.

The imports are Residence from the runs_on module and SExpression from the schema. BATCH_ACTIONS is a constant array of four action names. batch_op_arity returns the element count of an op tuple, three for create, delete and upsert and four for update, with None for an unknown action.

BatchOps is an enum with a lifetime 'a, because its variants borrow slices of the expression. Literal is a list with each element in place, Mapped is a map call whose lambda body is one op tuple, and Expression is anything else, where only the array-ness can be checked.

```mermaid
classDiagram
BatchOps <|-- Literal
BatchOps <|-- Mapped
BatchOps <|-- Expression
```

## Reading the ops argument
Lines: 38-118
as_items returns an array's items, with a literal list marker stripped by strip_literal_list_marker, and None for anything else. op_tuple filters that to an array whose first item is one of the batch actions, using filter, first and and_then. is_op_tuple turns it into a bool. lambda_body returns the last item of a function expression of the form fn, parameters, body, using the question mark operator to bail out on a missing part and a match guard on the length.

classify_ops decides which BatchOps variant an argument is. A let else returns Expression for a non-array. A match on the first item handles an empty list, a list marker, a string head that might be a map call, and a list whose first element is not a string, which is a literal list. A match guard, Some(body) if is_op_tuple(body), checks that the lambda body is one op tuple. mapped_body reads the body of an array/map call with exactly three items.

op_entity returns the entity named by a tuple, only when it is a literal and does not start with an at sign. batch_entities collects the distinct entities in first-seen order. It builds the tuples through a match on the classification, then pushes unseen names with a contains check.

## Following list builders
Lines: 119-182
batch_written_entities finds every entity a batch can create, update or upsert. It follows the list builders a program uses, and returns None when some element comes from something it cannot follow, in which case the batch may write anything. The function holds two nested helper functions, element and list, each with a lifetime 'a and a mutable BTreeSet of names. They return Option of unit, so the question mark operator ends the whole analysis when either side fails, and try_for_each applies that to every item.

element handles one element: an op tuple adds its entity unless it is a delete, and an if with four items checks both branches. list handles an empty list, a list marker, array/concat, array/prepend and array/append, array/filter, array/map, array/flatten, array/take, if and let. A take of a literal zero writes nothing, which a match guard on the number detects. Any other form gives None. Using None as the unknown answer follows the design in the emit contract file, where unknown never gives false findings.

```mermaid
flowchart LR
A[batch written entities] --> B[list]
B --> C[element]
B --> D[array concat]
B --> E[array map]
B --> F[if and let]
```

## Writes and placement
Lines: 183-321
BatchWrite is a Copy struct with an action, an entity and optional data, all borrowed. batch_writes returns every statically readable write, so analyses that read a single persist can read a batch the same way. It uses filter_map with the question mark inside the closure. The data is the third item for create and upsert, the fourth for update and None for delete. op_tuples gets the tuples, also reading through an array/concat of parts, which it does with a slice pattern, Some([SExpression::String(head), parts @ ..]), that binds the rest of the items to parts. batch_ops_arg returns the ops argument of a persist call when the action is batch.

BatchPlacement is a Copy enum with Client, Server, Mixed and Undetermined. installed_operator_return reads the operator registry for a name, with try_operators and the question mark on both Result and Option. batch_touched_entities finds every entity a batch can touch, including deletes, following value sources through the declared return semantics of the installed operators. It builds a ValueWalk with a reference to the lookup function. value_sources walks the declared slots of an expression, either an argument or a lambda body, and stops at an op tuple. batch_placement counts how many touched entities are browser-stored through Residence and matches on the pair of total and client counts: all client gives Client, none gives Server, and a mix gives Mixed. A guard (n, c) if c == n puts the equal case first.

```mermaid
stateDiagram-v2
[*] --> Undetermined
Undetermined --> Client : every entity client
Undetermined --> Server : no entity client
Undetermined --> Mixed : both kinds
```

## Tests and how the crate uses the file
Lines: 322-516
The tests build S-expressions from JSON. They check that a flattened batch of branches names each branch's writes, that a take of zero writes nothing, that anything it cannot follow gives None, that a built batch with concat, map, filter and prepend names its entities, that a let around deletes writes no row, that literal lists, list markers and mapped bodies are classified as expected, that binding entities are not static, that batch_writes reads literal lists, mapped lists and concats, that the arity table is right, and that an upsert tuple is an op and carries its row.

The rest of the crate uses this file in several places. The effect_row file calls batch_ops_arg and batch_entities to record one use per entity, and the header names placement, validation and code generation as other callers, which are defined elsewhere.
