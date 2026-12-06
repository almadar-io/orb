## What this file is for
Lines: 1-12
This file defines Rat, an exact rational number type used by the linear arithmetic theory of the prover in the eval crate. The module comment states the rule: every operation is checked, so an overflow gives None and the caller reports the obligation as unproved rather than guessing. A prover that silently wrapped around on overflow could claim a false proof, so failure is made visible in the return type.

Rat is a struct of two i128 fields, a numerator n and a denominator d. The fields are private, so code outside the module can only build a Rat through the constructors, which keeps the value in a reduced form. The derive line gives Clone, Copy, Debug, PartialEq, Eq and Hash, so the type behaves like a number: copying is cheap and two equal fractions hash the same because they are stored reduced.

## Ordering without overflow
Lines: 14-47
Ord is implemented by hand. Comparing two fractions by cross-multiplying could overflow i128, so cmp compares them with a continued-fraction method. It takes the integer part and remainder of each fraction with div_euclid and rem_euclid. If the integer parts differ, that decides the order. If they are equal and the remainders are zero, the numbers are equal; if only one remainder is zero, that one is smaller. Otherwise it swaps to the reciprocals of the fractional parts and repeats, flipping a flag because taking a reciprocal reverses the order. The loop with continue and a tuple assignment is a destructuring assignment.

PartialOrd is implemented in terms of Ord and always returns Some. A type that is totally ordered must implement both traits, and the standard pattern is to write cmp and let partial_cmp call it.

The free function gcd uses the Euclidean algorithm on u128 values. It is private to the module.

```mermaid
classDiagram
class Rat
class Ord
class PartialOrd
Ord <|-- Rat
PartialOrd <|-- Rat
```

## Constructors and checked arithmetic
Lines: 49-121
The impl block defines the constants ZERO and ONE and the constructor int. The main constructor new returns Option<Rat>: it refuses a zero denominator, moves a negative sign to the numerator with checked_neg, divides by the gcd computed on unsigned absolute values, and converts the gcd back with try_from. The question mark operator on an Option returns None from the whole function at the first failure.

from_f64 refuses non-finite numbers and formats the float with the Debug format, which prints the shortest text that parses back to the same value. It then calls parse_decimal. A literal 0.1 therefore becomes exactly one tenth instead of the binary approximation. to_f64 divides the two parts as floats, and is_zero, is_negative and is_positive are simple tests.

The arithmetic methods checked_negate, checked_plus, checked_minus, checked_times and checked_over all use the checked_ methods of integers, which return None on overflow, and normalize through Rat::new. Dividing by zero reaches new with a zero denominator and also gives None. All methods take self by value, which is fine because Rat is Copy.

## Parsing decimal text
Lines: 123-151
parse_decimal reads text such as 1.5e-7. It splits an exponent with split_once, accepting either e or E through an array of chars as the pattern. It strips a minus sign, splits whole and fractional digits, and builds the digits into one i128 with checked_mul and checked_add. The scale is the exponent minus the number of fractional digits. A small closure named ten computes a power of ten with checked_pow. A non-negative scale multiplies the digits, and a negative scale becomes the denominator. The sign is applied at the end. Every step uses the question mark operator, so any overflow or bad digit gives None.

```mermaid
flowchart LR
A[f64] --> B[Debug text]
B --> C[parse decimal]
C --> D[digits and scale]
D --> E[Rat new]
```

## Tests and how the crate uses it
Lines: 153-194
The tests module checks that decimal literals are exact, that arithmetic normalizes and overflow gives None, and that the order is numeric for negatives and for huge terms near i128::MAX divided by three. The rest of the proof module uses Rat for the numbers in formulas and models: the decide module stores values as Rat, and confirm converts them back with to_f64.
