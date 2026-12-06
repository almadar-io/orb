## What this file is for
Lines: 1-6
This small module holds the row-predicate helpers that the TypeScript shell still keeps. The header says compiling a filter or a read policy into a row predicate belongs to the kernel, through compile_predicate and the kernel evaluator's readPolicy. The shell keeps only the result shape of the binding fold, which the kernel answers, and the parse of a fetch order. This follows the project rule that a host never evaluates policies or filters rows itself.

The one import is the RowOrder type from the service-types module, brought in with import type.

## The binding result types
Lines: 8-14
RowBindingScalar is a union of string, number, boolean and null. RowBindingResult is a discriminated union: each member has a kind field with a different literal, and the rest of the member depends on it. Value carries one scalar, list carries an array of scalars, and unspecialised and inexpressible carry a detail string. A discriminated union lets a switch on kind narrow to exactly the members that variant has.

```mermaid
stateDiagram-v2
[*] --> value
[*] --> list
[*] --> unspecialised
[*] --> inexpressible
```

## Parsing a fetch order
Lines: 16-22
parseFetchOrder takes an orderBy string that is either a field or field:asc or field:desc, and returns a RowOrder or undefined. Anything that is not a string, or is empty, gives undefined. Otherwise it splits on the colon with array destructuring. The direction type is looked up as RowOrder indexed by the direction key, so it stays in step with that type. Only the literal desc gives descending, and everything else, including a missing direction, is ascending.

## How the crate uses it
Lines: 22-22
Fetch code in the shell calls parseFetchOrder, and the code that receives the kernel's binding fold answer uses RowBindingResult. Both callers and the RowOrder definition are in other files.
