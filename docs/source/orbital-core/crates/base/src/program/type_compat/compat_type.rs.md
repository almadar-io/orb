## What this file is for
Lines: 1-23
This file belongs to the type_compat module of the base crate. It parses the older kind string vocabulary, such as the text number or [string] or Map<string, number>, into a Rust enum called CompatType, and it checks pairs of those parsed values against the type relation that the parent module owns. The imports are from_json_str and use super::star, so OirType, Coercion, sub and the helper predicates come from the parent module.

CompatType is an enum that derives Debug, Clone and PartialEq. Its first variant, Ty, wraps a real OirType. The other variants are markers for spellings that the OirType variants do not cover: Entity, Named with a String, MapTag, Timestamp, MoneyTag, FileTag, Int, Float, Null and Unknown with a String. An enum that holds data in some variants and none in others lets one type represent both real types and leftover vocabulary.

```mermaid
classDiagram
CompatType <|-- Ty
CompatType <|-- Named
CompatType <|-- Unknown
CompatType <|-- MapTag
CompatType <|-- Entity
```

## Witness types and literal unions
Lines: 25-125
witness_type returns an Option of OirType: a representative real type for a marker, so the relation can still be asked something. Ty clones its type, Entity and Named become a Reference, MapTag becomes a Map of String to the erased type, Int becomes Integer, and Unknown returns None early with return inside the match. The match is exhaustive, so a new variant forces a decision.

The rest of the section deals with closed string sets written as a quoted union such as "a" | "b". literal_union_members and decode_literal_union use Option and Result: a text that does not begin with a quote is Ok of None, a malformed quoted set is an Err carrying a static string. quoted_literal_union_members is a hand written scanner. It loops over members, walks char_indices, tracks an escaped flag, copies characters into a token, and converts the token through from_json_str so JSON escape rules apply. Control characters from older shape text are escaped through serde_json first. The question mark operator on Option returns None at any malformed step. literal_union_text builds the text back by serializing each value and joining with a bar, and is_string_literal_union is a small predicate.

## Parsing a kind string
Lines: 127-237
parse_compat_type trims trailing exclamation marks and then matches on the string slice. Literal arms map names to CompatType values: entity and relation to Entity, int to Int, and many names such as string, email, bytes and sexpr to Ty with an OirType. Money and file get markers because the older predicate treated them as one way declared literals, as the comment explains.

After the literal arms come arms with guards, written as an underscore pattern followed by if. They handle sized numeric names through NumWidth::from_name, tuple types through tuple_type_slots, bracketed array types by matching the inner text, Map tags, dollar prefixed variables, string literal unions as Enum, and capitalized names. A capitalized name is looked up with program_type from the language module, and becomes a Named marker if the language does not declare it. Anything left is Unknown. The function recurses for nested arrays and tuple slots, which shows how a match with guards can express a small grammar.

## The relation over parsed types
Lines: 239-322
sub_compat is the single place where the decision table for the parsed vocabulary lives. It first makes Optional transparent: an optional destination wraps the coercion in Coercion::Wrap, and an optional source wraps it in Coercion::Unwrap. Box is needed because Coercion is recursive.

Then a match on the pair of source and destination handles each case. Two Ty values delegate to sub. An Entity or Named destination accepts an object family value as a loaded Row and a string kind as a Row from an id. MapTag accepts object, json and string kinds through Erase. Timestamp accepts string kinds as a widening to a date time. MoneyTag accepts a number, and FileTag an object. Int, Float and Null accept only themselves. Two Unknown values are equal only when their names are. Anything else is None. The patterns bind with guards like Ty(t) if is_object_family(t), and a use CompatType::star inside the function shortens the variant names.

## Tuple slots and the wrapper
Lines: 324-358
tuple_type_slots parses a tuple type text like [A, B] into slot slices. It strips the brackets with strip_prefix and strip_suffix, then walks characters while tracking bracket depth, splitting only at commas of depth zero. Two or more nonempty slots make a tuple; one slot is an array. The result borrows from the input, so its type is Option of Vec of string slices with the input lifetime.

set_value_type_compatible parses both sides and returns true when sub_compat finds a coercion that does not require a cast. It is the thin wrapper that callers use for set effects.

## How the crate uses it
Lines: 358-358
The parent module re-exports parse_compat_type, sub_compat, CompatType, tuple_type_slots, the literal union helpers and set_value_type_compatible. The sibling oir_kind.rs calls parse_compat_type and sub_compat to compare inferred types with declared field strings, and the lolo and compiler layers call these functions so both share one decision table.
