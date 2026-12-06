## What this file is for
Lines: 1-72
This is the unit test file of the signature module in the base crate. It does not define the signature checker; it exercises it. Signature, CallBindings, Actual, Known, Mode, Mismatch and the helper functions come from the parent module through use super::star, and OirType and OirField come with them. The file imports serde_json::json to build operator declarations as JSON literals and from_json_value to turn that JSON into an EmbeddedOperator.

The helper op builds an EmbeddedOperator from a params value, a return type value and an optional maximum arity. It fills in a category and a minimum arity of zero, and unwraps the parse because a test with a malformed fixture should fail loudly. Because every test describes its operator as data, the tests read as small declarations of how an operator signature behaves.

The first two tests show the style. One sets return_semantics to an option-branch string and checks result_with_options with a closure that answers true, false or None, which selects one branch of a union return or keeps the whole union. The other checks bind_shape_literal on an object parameter with optional fields: omission is allowed, a field of the wrong type is refused, and an undeclared field is refused.

## Fixtures for shape literals
Lines: 73-233
A group of small builder functions follows: var, record, list and p return JSON for a type variable, a variable bounded to a record, an array type and a named parameter. s_arr wraps OirType::array. spawn_config declares an operator whose one parameter is a closed object with a union of literal strings, a boolean and a nullable string. shape_check binds a literal object against it field by field, and literal_text, null and boolean build Actual values.

The tests that use them show that a literal object for a closed shape is checked field by field, that a mismatch names the field in its expected text, and that a missing or an unknown field is reported. A parameter that is a plain object or an open object is left to bind, returning None. struct_of builds an OirType::Struct from name and type pairs.

The Rust idea here is the struct update syntax. Actual followed by ..Actual::of_type copies every remaining field from another value, so a fixture only names what differs. Result and Option are compared directly with assert_eq, which works because the types derive PartialEq and Debug.

## The call helper and variable agreement
Lines: 235-453
call is the central helper. It makes a Signature from an operator, creates CallBindings, binds each argument in order with the question mark operator so the first Mismatch returns early, then calls finish and finally result. The test code therefore mirrors how the checker runs one operator call. ty and text build Actual values for a type and for a literal text.

The tests in this stretch check that two arguments bound to one variable must agree, with a Mismatch::Conflict naming both types otherwise. Then they check how unlike tuples join: pairs of unlike value types give a tuple with an absent_slot where they differ, tuples of unlike widths give the shared positions, and a list of one type next to a tuple of that type is a list. A map whose values differ in type becomes a record, and a list literal of unlike tuples is accepted by an operator whose element is a bare variable.

```mermaid
flowchart LR
A[op] --> B[Signature]
B --> C[bind]
C --> D[finish]
D --> E[result]
```

## Records, unions and empty lists
Lines: 455-900
These tests cover joins at the heart of shapes.rs. Records that differ only by int and number fields become one list type, and a field one record lacks becomes optional. A list literal after an argument that already bound its element is checked item by item, a list of unlike items fits a declared union element, and lists of unlike width tuples bound in turn are one list type.

Further tests show that an absent argument binds nothing and passes, that a list element and a bare argument share a variable, that an empty list takes its element type from a sibling, and that the result of a polymorphic call is the concrete type. At run time an empty list is a value, while in static mode with nothing to type it the result is an error called Undetermined.

The reduce tests define reduce_op with a seed variable A and a function parameter, and use a closure stored in the lambda field of Actual. A fold answers the start type when the step answers it, and an optional step or start makes the answer optional. Further tests refuse an unproved optional at a present position in every static mode, and let a string fit a callkey position. Closures that capture and clone state, typed as taking a slice of optional types, play the part of lambda bodies.

```mermaid
stateDiagram-v2
[*] --> Bound : bind
Bound --> Conflict : types disagree
Bound --> Undetermined : nothing types it
Bound --> Result : finish
```

## Bounds and lambda results
Lines: 901-1122
The first test shows that a variable bound to a union of number and string restricts what it binds: two strings are fine, two booleans give a Type mismatch naming number or string, and a number beside a string is a Conflict. Another test shows a function parameter binding the lambda result into a variable, with a RefCell used to record the parameter types the closure saw. RefCell gives interior mutability, so a closure that only holds a shared reference can still push into a vector.

The tree fold tests build tree_fold_op, whose step receives a value and a childrenOf kind. tree_type builds a recursive record with TypeRef children. fold binds the shape text first, then the value, then the step. children_of is tested directly: a reference needs a declared alias, required children stay required, and optional or nullable children may be absent. Alias chains that loop back on themselves give an empty record, which shows cycle safety in the lookup.

## Fold steps and union children
Lines: 1124-1341
Further tree tests check that a child declared optional comes back optional in a list or a map, that a fold step reads children typed by its own result, and that a step whose result changes with its children is a Type mismatch mentioning childResults. A non recursive type gets no children, a fold over a tagged union types the children of every variant, and without the shape argument the children stay untyped.

walk_path returns a Path value, matched with let else on Path::Found. A union member read whose variants differ is their union, and one whose variants agree is one type. After these come two lambda tests: a predicate lambda must return a boolean, and the group-by test from gap G-ORB-594 refuses a key that is not text, both for a function returning a boolean and for a boolean field name.

## Reading fields with get
Lines: 1343-1662
get builds the operator that the checker treats as a field read, with obj bound to a record variable R, a keyOf path and a fieldOf default and result. These tests pin the rules: a key names a field and the result is that field's type; a read through a maybe missing record is the field type made optional, unless a default answers it; an unknown field is a NoField mismatch; a dotted key walks through a declared name; a tuple is addressed by index; and a tagged union member read gives the field its variants declare, optional when only some declare it.

Map keys get careful rules: any non empty segment is accepted, a trailing dot or empty first segment is an undeclared path even with a default, and the empty key reads a map entry whole. A name on a list, or a segment past a scalar, is an error even with a default. A default must have the field's type, but a default for an expression field may be any literal. A map may not hold a key, so the read is optional (gap G-ORB-619) unless a default is given.

```mermaid
flowchart LR
A[get] --> B[keyOf path]
A --> C[fieldOf default]
B --> D[Path]
D --> E[Found or NoField]
```

## Joins of branches and computed keys
Lines: 1664-1920
Branch tests set return_semantics to branch-union. A record list field keeps members from both element shapes, optional if only one declares it, and a concat of record lists shares the canonical optional field join. A computed key over a record of alike members is their join, nullable because the key may name no member; unlike members join as a union with members named by index, an empty record yields None, and a scalar member list is the member type.

A missing field read with the empty list default is typed by what it is handed to. A computed key on a map gives the optional value type, on a closed record the union of its field types, and on a list its element type. At run time a key is not checked but the record is.

## Additional members, pick, omit and merge
Lines: 1922-2252
A struct may carry an additional type, which acts like a typed catch all member. These tests verify that fill_empty_list_slots and children_of preserve the same slot, that paths and pick and omit keep presence distinct, and that unify_structs on two typed branches covers both extra types, using sub from type_compat as the check. Omit with literal keys is exact, and with computed keys makes each field optional. A map position accepts a mixed closed record and hands back optional fields, and accepts a union of a map and empty records as the map.

Some tests guard against overclaiming: an unknown branch does not claim a missing named field, and an unknown merge cannot overwrite known members unnoticed. Both return Undetermined or None. The pick and omit tests supply literal keys through the texts field of Actual, and show that keys known only at run time drop any subset.

```mermaid
flowchart LR
A[pickOf] --> D[Struct]
B[omitOf] --> D
C[mergeOf] --> D
D --> E[optional fields]
```

## Merge, rest, shape and union arguments
Lines: 2254-2552
A literal key list that also has a type still names its keys. A merge is the fields of every operand with later ones winning, a merge of maps is a map of the shared value type, and operands of different kinds give None or an error. A rest parameter such as arrs covers every further argument. A shape argument names the result type, so the text Program gives TypeRef Program, and at run time a shape argument is just a string.

Nominal std types such as tensor are not checked, while a date takes a string and no number. A union parameter binds the member that fits, and a union argument binds when every variant fits a union parameter; a variant no member fits is refused. A nullable result is optional, and a failed bind leaves the bindings untouched, so a later correct bind still works. A literal sequence is a list of one type or a tuple of many.

## Undetermined values and nth
Lines: 2554-2784
The helpers undetermined, absent and is_undetermined build and recognize arguments with no known type and the Undetermined mismatch. The tests state that a literal sequence with an undetermined item is an error, as is a variable handed an undetermined or opaque value, including the json like erased type and heterogeneous tuples. nth_operator accepts a union of two list forms, so an unlike pair is addressable by array nth while a list still types its element.

Tuples of unlike widths are one list, as the batch operation tuples of persist show: a delete tuple of three and an update tuple of four fit the same list, but a list of booleans takes no tuple without a boolean slot.

## Held programs, effects and sequences
Lines: 2786-3024
A held program, the SExpr type, can be bound by a variable but nothing can be read from it: a field read out of one is Undetermined, with or without a default, while a map of held programs is read by key. The null value binds nothing and makes the result optional.

The run helper returns the result type and whether the result is void, using result_is_void. An effect is void and a conditional of effects is void; an effect and null are still void, but an effect and a value are a Conflict. A sequence is the type of its last expression. An effect is not a value at a typed position, while an operator can return void, checked with returns_void.

```mermaid
stateDiagram-v2
[*] --> Effect : void
Effect --> Void : both branches effects
Effect --> Conflict : beside a value
```

## Empty lists and folds
Lines: 3026-3189
The empty helper makes an empty list argument. The tests say an empty list takes its type from a sibling binding and never from nothing: two empty lists alone are Undetermined in static mode but two values at run time, and the length of an empty list has no element type to bind, unless the slot itself declares its element. A fold from the empty list is the list its body builds, and a fold whose body also builds only empty lists is untyped.

A fold with a present start answers the start type, and a nullable step or start makes the answer optional, written with a local closure that wraps a type in OirType::Optional. At run time a value always has a kind, so an absent value passes.

## Semantic strings and language values
Lines: 3191-3280
Email, Url, Uuid and a Reference to an entity all count as strings at a string position, while a number is refused. A union position of string and number accepts a number but not a boolean or an array of strings.

The test about orbital, trait and behavior values reads members through get. The installed language declares these records, so reading behavior from an orbital gives a string, pages gives an optional map, and an unbound optional orbital reads an optional member (gap G-ORBITAL-CORE-060). Unknown members are errors unless a default stands in, and the app member is held as program data, a map of SExpr.

## Field projection contract
Lines: 3282-3458
The nested module field_projection_contract has its own use super::star and tests Signature::field_projection, which returns the positions of the source, key and optional default arguments. The tests show it uses the existing declared get relationship: a fieldOf return, a record bound source and a keyOf key. It ignores names, categories and the positions of parameters, so an operator with any name and reordered parameters still projects.

Many tests refuse a projection and expect None: a return that is not a direct fieldOf, a mismatched source variable, key variable or return variable, two sources, two keys or two defaults, and nested formals such as a list of records. The module shows how grouping tests under a mod keeps names short and scope local.

## Proof mode
Lines: 3460-3600
union_of builds a union with generated names. The G-CROSS-335 test states that Mode::Proof binds only an argument every value of whose type fits, while Mode::Static stays lenient. A union of string and number is refused at a string position, a date stays a string at rest, and a string at a date position is refused with a message naming time/parse and saying to declare the field date. An optional string is refused where null is excluded, and a union whose variants all fit is accepted.

Further tests check each list element variant and a bounded variable. strict_bind runs one binding in proof mode and the following tests show that a loose value at a concrete position is Undetermined and a narrowed one binds. A value of unknown type is Undetermined at every declared type in strict mode, though the lenient binder lets it pass, and a function position accepts it. Nominal std structs such as vector and bytes, and entity names, are checked.

## Optional formals, paths and results
Lines: 3601-3780
Optional values bind only where the formal admits null. A loose union at a concrete position asks for narrowing but binds to a variable whole. A number path is an index only into a list or tuple; a map needs a string key and a record needs a name. result_without_null keeps an optional that the variable itself binds when the declared return has a null alternative.

A null in a record literal fits a map whose value type admits null, using the RecordWithNulls variant of Known. A branch of a record and null is the optional record either way round. Declared union results resolve as a union of members, with a nullable one optional, and a sealed type such as Verified binds only a real Verified, never text, a record of the same fields or an object literal. The last tests confirm that int is the checked integer primitive through the records module's concrete and checkable functions, and that a File value reads url, name, mimeType and sizeBytes through type_at_path and walk_path.

The rest of the crate does not call this file. It is compiled only under cfg test, and it protects the behavior implemented in the sibling files resolve.rs, shapes.rs, records.rs and small.rs, so a change to how types join or bind shows up here first.
