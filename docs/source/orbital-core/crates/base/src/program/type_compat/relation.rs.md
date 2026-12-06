## What this file is for
Lines: 1-33
This file holds the structural relation that decides sub over every OirType variant. It is the engine behind the sub, sub_with_named and checked_sub_with_named functions of the type_compat module, which build a Relation value and call its sub method. It begins with use super::star, so Coercion, WidenKind and the family predicates come from the parent.

NamedTypeResolver is a type alias for a reference to a trait object, dyn Fn from a string slice to an optional OirType, with a lifetime a. Relation is a struct with three fields: resolve, an Option of that resolver; aliases, a vector of triples of source type, destination type and a progress counter, used to detect cycles through named types; and checked, a bool for the stricter mode. All items are pub(super), visible only inside type_compat.

The method sub takes a mutable self, a source, a destination and a progress number. It calls sub_inner, and in checked mode it refuses a witness that needs a runtime conversion: Explicit, Refine, Unwrap, and the string to date widenings. The question mark after sub_inner returns None early.

```mermaid
flowchart LR
A[sub] --> B[sub_inner]
B --> C[Coercion]
A -->|checked mode| D[refuse runtime conversions]
```

## Optionals, sealed types and aliases
Lines: 35-122
sub_inner is one long function that tries cases in order. First, optionals: two optionals compare their inner types and wrap the answer in Coercion::Wrap; an optional destination wraps; an optional source gives Unwrap, which later requires a cast. The recursion goes through self.sub, passing the same progress.

Sealed types, which only an identical sealed name may fill, are handled through the sealed module, defined elsewhere. A sealed source is read as its record unless the destination is a union, which tries its variants first. Equal types give Identity, though in checked mode container types are compared structurally instead. A Reference into a String is an Erase, because a relation read is the row id at rest.

Named types are expanded through the resolver when one is present. To avoid endless recursion on recursive aliases, the aliases vector records the pairs being compared; meeting a pair again answers Identity only if progress has advanced since, so alias expansion alone never proves a recursive structural match. The pair is pushed before the recursive call and popped after it, a stack discipline on a Vec.

## Enums, unions and field references
Lines: 123-200
Two enums written as closed string sets are compared by membership: every source member must appear in the target. In checked mode, an unresolved TypeRef is refused, and identical empty struct or reference types pass.

A union source succeeds only when every variant fits, collected with collect into Option of Vec. If any variant needs a cast the result is Explicit; otherwise it is an Erase. A union destination accepts the source if some variant fits without a cast, answering Widen with ToUnionMember, or Explicit if only casts exist. The empty union is skipped.

FieldRef types compare their record and optional value types with progress increased by one; a FieldRef and a String are identity in both directions, because a field name is a string at run time.

```mermaid
stateDiagram-v2
[*] --> Optional : strip wrappers
Optional --> Alias : expand named type
Alias --> Union : try variants
Union --> Structural : struct map array
Structural --> Kinds : final match on dst
```

## Structs and maps
Lines: 201-339
The structural arms compare records. For two structs, each expected field must be found in the actual struct. A required expected field that the actual field leaves optional without a default fails. The found type is unwrapped from Optional when neither side requires the member. Unknowable types are skipped in lenient mode. A missing optional field may be filled by the actual's additional type. Extra actual fields must fit an expected additional type. The result is Explicit if any piece required a cast, else an Erase that remembers the source type. The accumulator explicit is combined with the or assign operator on a bool.

Map to map compares keys and values. Struct to map and map to struct compare every field with the map value type, with extra rules in checked mode for required fields without defaults. In each arm the match guard keeps empty schemaless structs out, since they are treated by the later family rules.

## Checked mode and the final kind match
Lines: 340-459
In checked mode some assignments are refused outright: anything into an Enum, and anything non object into a Struct, Map, Union, File or Row, except that an empty schemaless struct accepts the object family.

Then comes a match on the destination, exhaustive over OirType. Enum and Trait accept string kinds. Orbital and Behavior accept nothing else. String accepts string kinds and semantic strings. Number accepts Integer, Money and narrower widths through widens_by_width. Integer and Sized accept only narrower widths. Date and DateTime accept string kinds as widenings, and DateTime accepts an Instant. Email, Url, Phone, Uuid and Image accept string kinds as a Refine with the semantic kind. CallKey accepts a string kind only through Explicit. The comments in the file explain each rule. The unreachable macro marks the Optional arm, which cannot happen because optionals were stripped above.

Struct, Union, Map, File, TypeRef, Row and SExpr accept the object and json families as an Erase, program data into SExpr, and primitive union members. Node accepts scalars, arrays and the object family.

## Arrays, tuples, references and variables
Lines: 460-544
For an Array destination, an array source compares element types, wrapping the answer in Coercion::Element. In lenient mode an unknowable element erases. The empty tuple is identity, because the slot supplies the element type. A non empty tuple source must fit with every slot, using iterator map and collect to Option of Vec.

A Tuple destination accepts a same arity tuple slot by slot, an array of unknowable elements as an Erase, or an array whose element fits every slot in lenient mode. A Reference destination accepts an object family row or a string id. A Var destination accepts only an erased value, or any object, json or variable value when the destination itself is erased.

## How the crate uses it
Lines: 544-544
Relation is private to type_compat. The three public functions in mod.rs build it and call sub, and the rest of the crate, including the signature module and the lolo and compiler checks, reaches it through sub, sub_with_named, assignable and the kind helpers. Every decision about whether one type may fill another is therefore made in this single function.
