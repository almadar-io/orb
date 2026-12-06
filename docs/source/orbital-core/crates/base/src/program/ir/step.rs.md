## What this file is for
Lines: 1-41

This file defines the step IR, the block form a code generator reads. One authored expression, such as a guard, an effect or a tick body, is lowered into a StepModule: a set of functions made of basic blocks. Function zero is the expression itself, and the others are lambdas lifted out of it. Every value is defined once and carries a representation, Repr, from the layout module. A join point is a block with parameters.

The file also declares two child modules, abi and lower, and re-exports lower_step and StepRefusal. The module sits under the ir module of orbital-core. Failure is part of the design: an instruction that may fail, known through Op::raises, leaves the function at once with an error and its source index, since the language has no handler.

ValueId and BlockId are tuple structs wrapping a u32, called the newtype pattern, which gives each kind of id its own type so they cannot be mixed up. They derive Copy, Hash, Ord and the serde traits. Arg pairs a ValueId with a moved flag that marks a last use, so the callee takes ownership, which mirrors Rust's own move semantics in the IR.

```mermaid
flowchart LR
A[StepModule] --> B[StepFunction]
B --> C[Block]
C --> D[Inst]
C --> E[Terminator]
D --> F[Op]
```

## Op, SiteOperand and Inst
Lines: 42-97

Op is an enum with a serde tag attribute, so each variant serializes as an object with an op field in kebab case. It lists the operations a function can run: Null, Bool, Number and Text literals, Read of a binding root along path steps, Path from a held value, Box to the dynamic value, Truth to read a boolean, IsNull, Call of a strict operator with Arg operands, SiteCall for operators that need literal marks and callables, Effect with a boxed OirEffect, HostEffect, List, Record and Closure. The Box<OirEffect> is a heap allocation that keeps the enum small.

SiteOperand has a Value arm, with a literal flag, and a Callable arm that names a function and its captures. Op::raises uses the matches macro to say which operations can fail. Inst holds a result id, a Repr, an Op and a source index that names which node of the expression it computes.

## Terminators, blocks and functions
Lines: 99-126

Terminator has three arms: Jump with a target block and arguments, Branch on a condition, and Return of an Arg. A Block holds parameters with their reprs, a Vec of instructions, and one terminator. StepFunction holds named parameters, a count of trailing capture parameters, and its blocks. StepModule is just a Vec of functions. All derive Clone, PartialEq and the serde traits.

## Text form
Lines: 128-308

Shown is a private wrapper around a reference to Arg with a lifetime parameter, used only to implement fmt::Display, which prints a percent sign and the id, with a move prefix when moved. The helper functions args, steps and repr write argument lists, path steps and short representation names. Each returns fmt::Result and uses the question mark operator to pass failures up.

Display for Inst prints the result id, its repr, and the operation in a readable form, adds an exclamation mark when the operation can raise, and ends with the source index. Display for StepModule prints each function with its parameters, marking captures, then each block with its parameters, instructions and terminator. The match on Terminator gives jump, branch and return lines.

How the crate uses it: lower_step in the lower module builds these values, and the abi module names the symbols that generated code calls. Code generators in other crates read StepModule as data, since it derives the serde traits.

```mermaid
sequenceDiagram
lower_step->>StepModule: build functions
StepModule->>Display: format text
```
