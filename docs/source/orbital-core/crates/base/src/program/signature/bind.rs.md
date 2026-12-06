## What this file is for
Lines: 1-45
bind.rs is where a call's arguments are matched against the formal types of an operator's signature. It is a submodule of the signature module, and its glob import of super brings in Signature, CallBindings, Actual, Known, Mode and Mismatch, all defined in mod.rs, plus helpers from the sibling files records, shapes, paths, describe and resolve. The method Signature::bind in mod.rs calls bind_type here.

bind_type takes a formal type, an Actual argument, a mutable CallBindings and a Mode, and returns Result of unit and Mismatch. The mutable reference to the bindings is the Rust idea to note: the function records what it learns about type variables in place. Early returns come first. An argument of no known type goes to bind_unknown. An absent value, the null literal, passes every declared type and only marks the variables it reaches as nullable through note_absent. A void value goes to bind_void, and an object literal with null values to bind_record_with_nulls.

In Proof mode, a union argument at a position that binds no variable fits only if each variant does. The code clones the bindings into a trial, checks each variant, and commits the trial by assigning to the reference only on success. That clone-then-commit idiom appears throughout the file so a failed attempt leaves no trace.

```mermaid
flowchart LR
A[bind_type] --> B[bind_unknown]
A --> C[bind_void]
A --> D[bind_record_with_nulls]
A --> E[bind_key]
A --> F[bind_nominal]
```

## Primitive, union and literal formals
Lines: 46-145
The main match is on the shape of the formal. A Primitive name is first mapped to a concrete type by checkable. If the name is not checkable, Proof mode defers to bind_nominal and other modes accept. Otherwise the argument must fit the expected type: an uninformative type such as json is a loose error in Proof mode, a fitting type is accepted, a string given where a date is expected gets a specific message that points to time/parse, and anything else is a type mismatch. The match arms use guards, written with if, to pick the case.

A Union formal first unwraps an optional actual when the formal admits null, and handles a union actual by checking each variant. Then it tries each member in turn on a fresh trial copy. The first success commits. Errors are classified: an Undetermined error is remembered with get_or_insert, an error from a key-of member is remembered separately, and any other is dropped. If nothing fits, the remembered finding is returned in preference to a generic mismatch. The member check skips function members when the argument is a literal text.

A Literal formal compares a literal value with the argument's type: a null literal never fits, a string literal fits a string whose text is unknown or equal, and bool and number literals need a matching type.

## Lists, tuples, maps and objects
Lines: 146-317
The Array formal is the longest arm. An empty list notes that its element is untyped. A typed list binds the element type against the declared element. For a tuple actual there are several cases in order: a position that binds each item afresh checks items one by one, a position that binds no variable accepts unlike items if each fits, and otherwise the code tries to treat the tuple as a list. A tuple of one type is a list of it, unlike tuples may share a shape or join, an earlier binding can admit each item, and a widened item type may apply. Helper functions shared_tuple, joined_tuples and widened_items are defined elsewhere. The guards on match arms with Some of underscore carry the order of preference.

Tuple formals check each slot, skipping slots that are absent. Map formals read the argument as a record: a uniform record binds key and value types, a closed record binds string keys and the join of its field types, and an opaque record is checked variant by variant, or reported as undetermined. Record and Object formals bind the declared fields found in the argument's record and demand a record type otherwise.

## Type variables
Lines: 318-403
The Var formal is where type variables get bound. If the variable has a bound, bind_bound checks the argument against it first. Then the argument's type is read. A type that tells nothing, such as json, is undetermined unless it is a held program. A variable declared with each binds every argument afresh and pushes each type onto a list. A variable that holds void conflicts with a typed argument.

Otherwise the code compares with the prior binding. If the types disagree, it tries merge_list_shapes. If they still disagree, it returns a Conflict error naming both types. An earlier empty list is replaced by a later typed one. A compatible prior binding may be widened: an int later seen as a number becomes a number through widened_number, or empty slots are filled with fill_empty_list_slots. With no prior binding, the type is inserted, and an empty list is flagged in empty_lists so finish can later report it if nothing types it.

```mermaid
stateDiagram-v2
[*] --> Unbound
Unbound --> Bound : first argument
Bound --> Bound : agrees or widens
Bound --> Merged : list shapes merge
Bound --> Conflict : types disagree
```

## Remaining formal kinds
Lines: 404-487
Entity formals in Proof mode accept a string or a record. Function, event key, UI slot and pattern type formals accept anything here. Binding and Sexpr formals recurse into their inner shape when there is one. KeyOf formals go to bind_key. FieldOf formals record when a never-null default is supplied, store the type of a default for a field the record does not declare, and otherwise check the argument against the declared field type when both are informative. Pick, omit, merge and children formals accept anything here, since other code resolves them.

The Shape formal takes a literal type name, storing it in the bindings through DeclaredShape::name_of from the ir module, with into_owned to turn the Cow into a String. At runtime it accepts a string value, and in static modes it demands a literal type name.

## Unknown arguments, nominal types and void
Lines: 488-686
bind_unknown handles the checks that need no value: a lambda's result, a literal key, a declared type name. In Proof mode an argument with no type where a type is demanded is undetermined with the reason NO_TYPE. For a Fn formal it calls the lambda with the types of its parameters, found through resolve, and binds the result to the declared return. If a parameter is a children-of parameter, the lambda is read a second time with that parameter typed, and a result that disagrees with the first reading is a type error. For a Union formal it tries the function members first when the argument is a lambda. For key-of and array-of-text formals it binds literal strings through bind_unknown or bind_key.

bind_nominal checks the nominal std types a strict call checks: message keys, sealed types and a short list of names such as bytes, vector and point. nominal_type is a public function that maps CallKey to its type. bind_void accepts an effect only at a variable or an expression position, marking the variable voided and reporting a Conflict if it already has a type.

## Records with nulls, absent values and keys
Lines: 687-896
bind_record_with_nulls handles an object literal whose values include null. A Map formal accepts the null values only if the value type admits null, then binds the key and each typed field. A Union formal finds its Map member and recurses. note_absent marks every variable named by a formal as nullable, recursing into unions with for_each.

element builds an Actual of a type with a static lifetime. bind_bound checks an argument against a variable's bound in a scratch CallBindings so the main bindings stay untouched, and rewrites a Type mismatch to show the bound as expected. bind_literal_keys binds each literal string of a list as a key. bind_key is the key-of check: it verifies that a non-string non-number argument is a string, finds the record the variable is bound to, and in static modes walks each key path through walk_path_in from paths.rs. A path whose field has the wrong type is a Type error, and a path that is Missing or Impossible is stored in the absent map so finish can decide later whether a default excuses it. key_value reads the declared value type of a key-of formal.

## Number widening and how the module uses this file
Lines: 906-906
widened_number widens an integer binding to number when a later number is bound, keeping the optional wrapper if there was one. It is how an if expression with an integer literal and a number variable gets type number and not int.

The signature module's Signature::bind in mod.rs is the only public entry; it calls bind_type, and the resolver in resolve.rs reads the bindings that this file fills.
