## What this file is for
Lines: 1-60
This file implements the bit operators: xor, and, or, not, shift left, shift right and the two rotations, all on 32-bit unsigned words. It lives in the operators module of the eval crate. The header comment states the policy: an operand or shift count out of range answers null, and nothing is ever wrapped silently.

The helper bounded matches on a Value. The pattern value @ (Value::Number(_) | Value::Int(_)) binds the whole value while also matching either numeric variant, and the as_int result is filtered to the range zero to max and cast to u32. The return type is Result of Option of u32, so there are three outcomes: a good word, None for out of range, and an error for a non number. word fixes the maximum at the u32 maximum and count fixes it at 31.

fold takes a plain function pointer of type fn(u32, u32) -> u32, which is how one loop serves xor, and and or. It collects every argument as an optional word, returns Null if any is out of range, and otherwise folds left. shift does the same for two operands, using a let else with a tuple pattern to bail out with Null.

```mermaid
flowchart LR
A[bounded] --> B[word]
A --> C[count]
B --> D[fold]
B --> E[shift]
C --> E
```

## The operator structs
Lines: 61-127
Each operator is a unit struct implementing StrictOperator, the trait for operators whose arguments are already evaluated. BitXorOp, BitAndOp and BitOrOp pass a closure to fold, such as a closure computing a xor b. A non capturing closure coerces to a function pointer, so the same fold signature accepts it. BitNotOp checks arity of exactly one and inverts all bits with the not operator on the u32, which flips only 32 bits.

BitShlOp and BitShrOp pass closures using the shift operators; because count is limited to 31, the shift cannot overflow. BitRotlOp and BitRotrOp pass u32::rotate_left and u32::rotate_right directly, an example of using an inherent method path as a function value.

```mermaid
classDiagram
StrictOperator <|-- BitXorOp
StrictOperator <|-- BitNotOp
StrictOperator <|-- BitShlOp
StrictOperator <|-- BitRotlOp
```

## Tests and how the crate uses the file
Lines: 128-274
The tests module defines eval, which parses a JSON string into an SExpression and evaluates it in a default binding context. The values test is a table of forms and expected numbers, including constants that match the SHA-256 rotations, and the nested test checks that results of one operator feed another. Further tests check that out of range inputs answer Null, that non numbers remain errors with a type mismatch message, and that wrong argument counts produce the ArityMismatch variant.

Elsewhere the operator registry maps names like bit/xor to these structs. The digest module, for example, relies on this behaviour in its own code, though that module is defined separately. The macros used here, require_arity, are defined in the macros module of the same directory.
