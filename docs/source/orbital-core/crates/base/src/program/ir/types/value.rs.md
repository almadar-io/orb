## What this file is for
Lines: 1-27

This file holds the value type of the IR and a few small aliases and records. It is a child of the types module and imports the parent's names, including IndexMap and the serde macros.

Four type aliases name ordered maps: OirIdMap from a name to a minted id, OirConfigSchema from a knob to its declared type, OirTypeMap from a name to an OirType, and OirObject from a key to an OirValue. IndexMap keeps keys in the order they were inserted, so generated code and the JSON wire form are deterministic. A type alias gives a long type a short name without making a new type.

OirValue is a plain enum of JSON-like values: Null, Bool, Number, String, Array and Object. It uses the untagged serde attribute, so a value reads and writes as a bare JSON value without a tag.

```mermaid
flowchart LR
A[OirValue] --> B[Bool Number String]
A --> C[Array]
A --> D[Object]
D --> E[OirObject]
E --> A
```

## Accessors and conversions
Lines: 29-110

The impl block offers is_null and as_bool, as_number, as_str, as_array and as_object. Each as method returns an Option: it matches on self and returns Some for the right variant and None otherwise. as_str and as_array return borrowed views, a string slice and a slice, so no copy is made.

Then come From impls for bool, f64, i64, String and &str. They let the code write true.into() or a string literal followed by into. The generic impl for Vec of T, with the bound T: Into of OirValue, maps every item through Into and wraps the result in Array. That is a blanket-style generic impl: any list of convertible items becomes a value.

## Metadata and invoked services
Lines: 112-140

OirMetadata holds optional generated_at, compiler_version, source_file and checksum strings. It derives Default, so an empty one costs nothing, and each field is skipped on the wire when None.

invoked_services_in walks an expression and adds the service name of every call-service effect to a BTreeSet passed by mutable reference. It starts with a use declaration inside the function for the effect and expression types, which keeps the names local. The if let chain checks that the expression is an effect and that the effect is CallService, then inserts the name. It recurses into child_exprs, a method defined on OirExpr elsewhere, so nested effects are found.

How the crate uses it: OirValue is used by entity defaults and instances, page pattern config, and trait config. OirModule::invoked_services calls invoked_services_in for every transition and tick effect, and the types module re-exports all of these items.
