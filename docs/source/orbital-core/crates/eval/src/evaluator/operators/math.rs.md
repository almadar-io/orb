## What this file is for
Lines: 1-93
This file implements the arithmetic and math operators: add, subtract, multiply, divide, modulo, min, max, clamp, abs, floor, ceil, round, power, roots, logarithms, interpolation, random numbers and the trigonometry used by games. It sits in the operators module of the eval crate and is one of the most used files in the evaluator.

The helpers show the file's number model. A Value is either an Int, a 64 bit integer, or a Number, a floating point value. int_overflow builds an InvalidArgument error saying int overflow, so integers never wrap silently. require_numeric checks a value is numeric and returns a kind error otherwise.

arith is the shared core of add, subtract and multiply. It takes two function pointers, an integer one of type fn(i64, i64) -> Option of i64 and a float one. When both operands are Int, it uses the checked integer operation, such as i64::checked_add, which returns None on overflow, and turns None into an error with ok_or_else. In every other case it computes in floating point. A function pointer parameter lets one match serve three operators.

AddOp starts from an Int zero and folds the arguments through arith, and an empty call returns the number zero. SubOp negates a single argument with checked_neg, and otherwise subtracts from the first. MulOp folds from one.

```mermaid
flowchart LR
A[AddOp] --> D[arith]
B[SubOp] --> D
C[MulOp] --> D
D --> E[checked integer op]
D --> F[float op]
```

## Division, modulo and extremes
Lines: 94-190
nan_to_null turns a NaN into Null, which is how this evaluator reports an undefined result, such as a square root of a negative number, without a hidden NaN value. DivOp always divides as floating point and returns Null for a zero denominator instead of infinity. ModOp uses checked_rem for two integers, so a zero divisor gives Null, and uses the floating point remainder otherwise.

extreme is the shared core of min and max. It takes an Ordering to keep, tracks the best value so far in an Option, ignores NaN, and remembers whether every argument was an Int so an all integer call returns an Int. A match arm with a guard, Some(current) if val.compare(&current)? != keep, keeps the current best, and the question mark operator forwards a comparison error. An infinite result answers Null.

## Clamp, abs and rounding
Lines: 191-262
ClampOp has an integer fast path using a tuple pattern with three Int references, and a float path. AbsOp uses checked_abs, which fails only for the minimum integer. FloorOp and CeilOp return an Int unchanged and otherwise call int_or_number, a helper imported from the util sibling that returns an Int when the float is whole. RoundOp handles decimals: an Int stays an Int when decimals is not negative, zero decimals rounds directly, and other cases multiply by a power of ten from libm::pow, round and divide back. libm is used for the same results on every target.

## Powers, logs, sign, lerp and map
Lines: 263-368
MathPowOp, MathSqrtOp, MathLog10Op and MathLnOp compute with libm or the standard method and wrap the result in nan_to_null. MathSignOp returns an Int of minus one, zero or one. MathLerpOp is a plus b minus a times t. MathMapOp rescales a value from one range to another and, when the input range is nearly empty, compares the width with f64::EPSILON and returns the output minimum to avoid dividing by zero.

## Sealed random draws
Lines: 369-450
drawn is a pub(super) helper for random numbers. Its closure parameter has the bound impl FnMut taking a mutable reference to a ChaCha20 generator and returning a Value. It calls ctx.sealed with the operator name and its inputs. The kernel draws 32 bytes of sealed entropy, passes them as a seed, and records only the inputs and the answer in the journal, so a replay returns the same answer without drawing again, as the doc comment explains under rule EXEC-CRYPTO-2. With no sealed boundary there is nothing to seal the draw to, so the draw is an evaluation error. The seed is turned into a generator with SeedableRng::from_seed.

below draws an unbiased integer below a bound by rejection sampling: it computes a threshold with wrapping_neg and a remainder, and loops until a draw is at or above the threshold. MathRandomOp builds a float in zero to one from the top 53 bits of a 64 bit draw. MathRandomIntOp validates whole number bounds with a closure named whole, returns Null when max is below min, and computes the range in i128 so that the full i64 range cannot overflow. MathModOp simply calls ModOp.apply.

```mermaid
sequenceDiagram
participant Op as MathRandomOp
participant D as drawn
participant C as BindingContext
Op->>D: name and inputs
D->>C: sealed with closure
C-->>D: 32 byte seed
D-->>Op: Number from generator
```

## Trigonometry and game helpers
Lines: 451-591
The remaining operators are small StrictOperator structs for sine, cosine, tangent, atan2, arcsine, arccosine, arctangent, hypotenuse, degree and radian conversion, wrap and approach. They use libm functions, with arcsine and arccosine wrapped in nan_to_null. MathWrapOp wraps a value into a half open range with the double remainder trick, which stays positive for negative inputs, and returns the minimum when the range is empty. MathApproachOp moves a current value toward a target by at most a maximum step, using signum.

The operator kind enum in the sibling kind module lists every struct in this file, and other files, such as array, call the drawn and below helpers for shuffling.
