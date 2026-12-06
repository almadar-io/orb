## What this file is for
Lines: 1-16

This file is the parent module of the system operators. Its doc comment calls it the system-facing remainder of the operator set: time, validation, format, lambda and composition. It holds almost no logic of its own. It declares five child modules and decides what each of them shows to the rest of the crate.

The first lines import the std prelude when the std feature is off, then bring in macros, the deep_equals helper from util, and everything from the parent operators module. The line that imports string makes the sibling string operators reachable by name. The mod declarations at the end of this part load composition, formatting, lambda, time and validation from the system folder. By default a module is private, so each child's items are hidden until this file re-exports them.

## Re-exports
Lines: 17-39

Each use composition::star line is a glob import that makes the child's items visible inside this file only, while pub use with a list of names re-exports them so other modules can say operators::system::TimeAddOp. This is the visibility idea: private by default, public by explicit choice. The pub(crate) use of instant_value limits that function to the eval crate.

The groups are the composition operators (BehaviorCompositionStubOp, FormatCreditCardOp, TimeEndOfOp, TimeRelativeOp, TimeStartOfOp), the format operators FormatOrdinalOp and FormatPluralOp, the lambda family (FnOp, QuoteOp, QuasiquoteOp, UnquoteOp, BehaviorRefOp, BehaviorApplyOp), the long list of Time operators plus TimeUnit and TIME_UNIT_VOCABULARY, the parse_iso function with Shape renamed to IsoShape, and the Validate operators with two helper functions for semantic patterns.

```mermaid
flowchart LR
A[system.rs] --> B[time]
A --> C[validation]
A --> D[lambda]
A --> E[composition]
A --> F[formatting]
```

## How the crate uses it
Lines: 39-39

The crate's operator table, defined elsewhere, names these structs through this module. Children such as composition use time items like timestamp_to_date through the glob imports, so this file also acts as the shared namespace for its children.
