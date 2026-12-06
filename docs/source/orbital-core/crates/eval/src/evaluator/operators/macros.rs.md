## What this file is for
Lines: 1-6
This file holds the shared declarative macros that operator implementations use for their repeated checks: argument count, array type, number type and lambda type. The header says each macro expands to exactly the inline code the operators used before the module was split, and the kind checks are thin wrappers over strict accessors on Value. It is a module inside the operators directory of the eval crate and every sibling imports it with use super::macros::*.

## Arity macros
Lines: 7-46
require_arity is defined with macro_rules, Rust's declarative macro system. A macro_rules definition is a list of pattern arms, each matching a shape of tokens, like a match expression for code. The three arms here match a count written as == n, as the single literal 1, and as >= n. The fragment specifiers dollar args colon expr and dollar op colon expr capture expressions. Each arm expands to an if statement that returns an ArityMismatch error with the operator name, the expected count and the actual count.

Macros are used instead of functions because the expansion contains a return statement: it returns from the function that calls the macro, which an ordinary helper function could not do. The paths begin with a double colon, which makes them absolute paths to the orbital_core_base crate, so the macro works wherever it is used.

The one literal arm treats the number 1 as the existing check that the argument list is not empty. require_arity_some is the variant used in value entry points: it returns Some of an error, because those functions return an Option of a result.

```mermaid
flowchart LR
A[require arity] --> B[equals form]
A --> C[one form]
A --> D[at least form]
E[require arity some] --> F[Some of error]
```

## Type macros
Lines: 47-90
require_array matches a value expression, returns the inner array when it is the Array variant, and otherwise returns a TypeMismatch error with the actual type name from type_name. The binding named a moves the payload out of the value. require_number is a one line wrapper that calls the number method on the value and forwards the error with the question mark operator.

require_lambda borrows its argument with an ampersand, so the value is not consumed, and returns a tuple of cloned parameters and body, with a TypeMismatch error that expects function. The clone is cheap when the body is held behind a shared pointer.

## Re-export and how the crate uses it
Lines: 91-107
The last line is pub(crate) use with a brace list that re-exports the five macros under their names, so other modules write use super::macros::* and call them like functions. This is the idiom for making a macro_rules macro importable by path inside a crate, since textual scope would otherwise force a specific module order.

Nearly every operator file calls require_arity at the top of apply, and the array, bit and bytes files use the others. The owning_operator macro that appears in some operators is not defined here.

```mermaid
classDiagram
macros <|-- require_arity
macros <|-- require_array
macros <|-- require_number
macros <|-- require_lambda
```
