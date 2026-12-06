## What this file is for
Lines: 1-82

This file derives an OirType from declared types. Two sources feed it: schema field definitions, and payload fields or type texts from a .orb file. The result is either a type or a ShapeError that names the place where a declaration left the shape open. It is a child of the types module and imports the JSON helpers plus the parent's names.

ShapeGap is an enum listing what a declared type can leave without a shape: an object with no members, an array with no items, a relation with no entity, a union with no variants, a field with no record, an empty type text, a bare array text, or the retired generic spelling, which carries a String. It implements Display by hand with a match, so each gap has a readable sentence.

ShapeError holds a path of segments and a gap. at starts with an empty path and within inserts a segment at the front, taking self by value, so each recursive caller adds its own property name or the marker for an element. Display joins the path with dots. impl std::error::Error for ShapeError is empty, because the trait's methods have defaults once Debug and Display exist.

The private helper shapes is generic with a lifetime and a bound: it maps each named member through a closure that returns a Result, and collect turns an iterator of Results into one Result of a Vec, stopping at the first error.

```mermaid
flowchart LR
A[field_shape] --> B[field_shape_inner]
B --> C[property_fields]
B --> D[record_shape]
B --> E[ShapeError]
E --> F[ShapeGap]
```

## From field definitions
Lines: 84-210

field_shape calls field_shape_inner and wraps the result in Optional when the field is nullable. property_fields builds a sorted list of OirField from an IndexMap of properties; it uses closures with the question mark operator and collects into a Result.

field_shape_inner is one big match on FieldType. A string or enum with literal values becomes an enum type named by the encoded members. Simple kinds map straight to an OirType. Array requires items and reports ArrayWithoutItems with ok_or_else when missing. Tuple maps slots. Object picks among four cases by matching a tuple of properties and items: a struct, an open struct, a map of strings, or an error. A closure called additional uses transpose to turn an Option of Result into a Result of Option.

Relation matches on whether the relation is to-many and whether the field is intrinsic, giving an array of rows, an array of references, a row or a reference, using match guards. Union uses a by-name reference as a TypeRef, or sorted variants. record_shape turns a record name into a struct, a type variable if it starts with a dollar sign, or a reference.

## From payload text
Lines: 212-311

payload_array_item_type strips square brackets with strip_prefix and strip_suffix, using the question mark operator on Option. payload_type_shape reads a type text. It checks tuples, then arrays, then Map with a first-comma split, and then a long match on builtin names, such as string, number and the width names. It rejects bare array and json texts. Sealed types and numeric widths are handled by helper functions defined elsewhere. Anything else is a Reference to an entity or alias, or a variable starting with a dollar sign.

payload_tuple_slots parses slot names as indexes, sorts them with sort_by_key and returns the fields in order, using collect into an Option so a bad index yields None.

## Payload fields
Lines: 313-474

payload_field_shape and payload_field_shape_with_entity wrap payload_shape. payload_field_shape_named adds a closure that says whether a name is an alias, and sorts record members, so code generators get one model per declared name. PayloadNames is a small struct of two borrowed dyn Fn references and a sorted flag, with a lifetime parameter. Trait objects let callers pass different closures through one type.

payload_field_shape_inner decides in order: a projected alias becomes a TypeRef, an entity-typed field becomes a Row or an array of rows, tuple slots become a Tuple, items under an array or map type, an open object, and finally properties. Empty properties mean a by-name back-reference. A union becomes a Union of members. With no properties, literal values give an Enum, else payload_type_shape is called.

## DeclaredShape
Lines: 476-591

DeclaredShape records a type together with the definitions of every named type it reaches, so a recursive alias stays finite. It carries a version, a name, the type under the key type, and a named map. deserialize_type_contract_version rejects any version other than 1 with a custom serde error.

with_resolver walks names with a pending stack, calls a resolver closure for each unseen name, and records the definitions. with_named and of_alias build it from a map of aliases. read decodes JSON text in either the versioned form or the legacy bare OirType form. name_of returns a Cow, a clone-on-write type that is Owned when the shape has a name and Borrowed otherwise, which avoids a copy. names_in walks a type and pushes each TypeRef and Reference name. declared_alias_shape treats one nameless member as the aliased type and any other list as a record.

How the crate uses it: the resolver and compiler call these functions to build OirType values, and the types module re-exports them.
