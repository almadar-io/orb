## What this file is for
Lines: 1-20
This file is the root of the expects module in orbital-core's base crate. The header cites a design document and says an orbital's consumer-side requirement declarations are computed from the full program it sits in, never authored. It lists what the walk reads from the program's JSON: reads of @user fields give an identity entity expectation, relation fields and persist and fetch targets give entity expectations, cross-orbital linked entities and import remaps give entity expectations, navigate targets a sibling serves give page expectations, and listens on a sibling orbital's trait give trait expectations. Shapes copy the provider's declared fields as written.

The imports include the std prelude when the std feature is off, the ordered and hash collections, serde's Serialize, serde_json's Map and Value, OirBinding and OirBindingRoot, two route helpers, SExpression and ExpectDeclaration. The module works on raw JSON values and not on typed schema structs.

## Diagnostics and result types
Lines: 21-49
ExpectationDiagnostic is a struct deriving Debug, Clone, PartialEq and Serialize. It has a kind, the orbital name and optional entity and field, which are skipped from the output when None through a serde attribute. DiagnosticKind is a Copy enum with four variants: UnknownOrbital, IdentityFieldNotDeclared, EntityFieldNotDeclared and EventSourceUnknown, written in kebab-case in output. DerivedExpectations pairs a Vec of ExpectDeclaration with a Vec of diagnostics.

BehaviorLoader is a type alias with a lifetime: a reference to a dyn Fn that takes a &str and returns Option<Value>. It lets the caller supply how to load an imported behavior, so this module does no file access.

```mermaid
classDiagram
DerivedExpectations --> ExpectDeclaration : expectations
DerivedExpectations --> ExpectationDiagnostic : diagnostics
ExpectationDiagnostic --> DiagnosticKind : kind
```

## Shared helpers and module wiring
Lines: 50-70
mismatch builds the error message for incompatible type constraints on a field. base_type reads a field's type and maps enum to string, so an enum and a string field are compatible. Both are private to the module, but child modules can use them through use super::star, since a child can see its parent's private items.

The last lines declare four child modules, merge, imports, walk and derive, and bring the first three into scope with a glob use. The last two lines re-export derive_expectations and merge_expectation_shape with pub use. This is how the module hides its helpers and exposes two functions as its public face.

Outside code can call derive_expectations to compute declarations and merge_expectation_shape to combine shapes. The callers, such as the compiler and the composer, are defined elsewhere.

```mermaid
flowchart LR
A[expects mod] --> B[derive]
A --> C[merge]
A --> D[imports]
A --> E[walk]
```
