## What this file is for
Lines: 1-30
This file records declared type shapes into the resolved program. When a json/parse, yaml/parse or as call names a program type alias, the alias's real type is written into the call. When a let binding carries a declared type, the program types it names are added to that declaration. The module comment says no operator argument is wrapped any more, because declared types are static and the kernel checks no argument at run time.

It belongs to the effect folder of the compiler's validation phase, though it is a rewrite pass and not a rule that reports errors. Its public function record_declared_shapes edits an OrbitalSchema in place and returns a Result with a ShapeError.

The imports show the tools: ExprReturnCtx from the set module gives the type context, GuaranteedPayloads and TraitScopes come from the parent effect module, DeclaredShape and ShapeError come from the core IR types, and RewriteVisit and the try_rewrite method come from the schema crate. Arc, BTreeMap and HashMap come from the standard library.

## Collecting the rewrites
Lines: 16-129
TraitShapes is a private struct that remembers what the pass changed in one trait: the orbital index, the trait index, and lists of changed transitions and ticks. Each entry is a tuple with an index, an optional guard and optional effects. Tuples are anonymous fixed-size records.

unchanged_list compares two slices of SExpression by position with zip and all, using same_node, which compares node identity and so is cheap. The program uses sharing, so same_node tells whether a rewrite changed anything.

record_declared_shapes works in two phases to satisfy the borrow checker. In the first phase it takes a shared view of the schema inside a block, builds a map of entity definitions by name, and for each inline trait builds TraitScopes. It computes an ExprReturnCtx for each transition, calls declare on the guard and effects, and uses Option's map and transpose to turn an Option of Result into a Result of Option, so the question mark operator can propagate errors. Only changed transitions and ticks are pushed into the TraitShapes list. The block ends by returning that list, which releases the shared borrow.

## Applying them
Lines: 130-157
The second phase mutates the schema. For each recorded change it matches the trait reference as Inline and calls Arc::make_mut. Arc is a reference-counted pointer shared between owners, and make_mut clones the inner value only when it is shared, then hands back a mutable reference. A trait with no change never reaches this code and so stays the shared definition, which saves memory.

The recorded guards and effects are copied into the transitions and ticks by index.

```mermaid
flowchart LR
A[record_declared_shapes] --> B[TraitScopes]
A --> C[declare]
C --> D[record_parse_shapes]
D --> E[recorded_type]
A --> F[Arc make_mut]
```

## Declaring and recording types
Lines: 159-247
declare takes an expression, the ExprReturnCtx and an Aliases map, reads the optional type_contract_version from the schema, and calls record_parse_shapes. Aliases is a type alias for a BTreeMap from name to a list of PayloadField.

recorded_type builds a DeclaredShape with DeclaredShape::with_named, sets its version, and serializes it with serde_json. When there is no version, no named types and no name, it writes just the bare type, keeping the output small.

record_parse_shapes uses try_rewrite with two closures. The first decides per node whether to keep a quoted form or descend; the second rebuilds arrays after their children are rewritten. In the second closure a let with bindings of three parts gets its shape string parsed by DeclaredShape::parse and re-recorded with its named types. Then a call whose head is json/parse, yaml/parse or as and whose third item is a string shape is rewritten through DeclaredShape::of_alias. Slice patterns such as the three-element array pattern with a head string match these forms. The question mark inside the closures returns the ShapeError from the whole rewrite.

## Needs-declaration helper
Lines: 249-259
needs_declaration answers whether a type is a list whose items may differ in kind, meaning a list of a union or of SExpr. A closure peel unwraps an Optional by cloning its inner type, and a match on the unwrapped type looks for Array whose peeled inner is Union or SExpr. It is pub(crate), so other parts of the compiler can call it. This file does not call it itself.

## Tests
Lines: 261-575
The test module builds a small program with a helper program that takes an event payload field and an effect as JSON. effect_of reads the first effect back from the schema as JSON.

One test records shapes and then evaluates the resulting expression with orbital_core_eval, showing that a declared union argument survives into a checked let at run time. Others check that a union without a list member is left as written, that recording nothing keeps the shared trait through Arc::ptr_eq, and that recording a shape gives the trait its own copy.

More tests check json/parse, yaml/parse and as naming a program alias, with transitive named types recorded once, nominal types like CallKey left alone, and the native contract version carried from the schema root into the descriptor without being invented from field metadata. Controls confirm names that are no alias, and lists of one kind, stay as written.

## How the crate uses it
Lines: 575-575
record_declared_shapes is the entry point the resolve or compile pipeline, defined elsewhere, is expected to call after types are known. The file otherwise depends on the type context in set.rs and the trait scope helpers in the effect module.
