## What this file is for
Lines: 1-5
This file rewrites a scene so that every number that is exactly an integer is written as an integer. The comment ties this to a kernel rule, EXEC-EVAL-11, which says Int(n) equals Number(x) exactly when x is n. After this step, every reader that takes 2 also gets 2.0 as 2.

## The exact_ints function
Lines: 6-17
exact_ints takes a serde_json Value by value and returns a Value. It matches on the variants. A Number that is_f64 is converted by a guard in the pattern: it calls orbital_core_base::value::exact_int, defined in the kernel crate elsewhere, which returns Some integer when the float is exactly an int no larger than 2 to the 53, and None otherwise. Option and_then chains that call. On Some it makes a Value from the integer; on None it keeps the number. Arrays and objects are rebuilt by recursion with into_iter, map and collect, consuming the old value so nothing is cloned. The final arm, other, returns every other value unchanged.

```mermaid
flowchart LR
A[Value] --> B[Number]
A --> C[Array]
A --> D[Object]
B --> E[exact int]
C --> F[recurse]
D --> F
```

## Tests and how the crate uses it
Lines: 18-46
The tests check three cases: floats that are exact ints become integers at any depth, fractions, integers, strings, booleans and null are kept, and a float above 2 to the 53 stays a float while 2 to the 53 itself becomes an integer. The function is public in the support module. Code that receives a scene from the kernel, defined elsewhere, can call it first so later readers need not care whether a number came as 2 or 2.0.
