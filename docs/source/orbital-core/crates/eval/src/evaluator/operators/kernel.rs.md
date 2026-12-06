## What this file is for
Lines: 1-51
This file defines the operators whose names start with kernel. They are pure, and they let a program look at the running kernel: its pending worklist, the current frame and a stamp of time and journal position. They go through a trait called KernelIntrospect, defined elsewhere in the evaluator's context module. One more operator, kernel/apply, calls another pure operator by name. The file sits in the operators module of the eval crate.

readable takes the binding context and an operator name and returns a reference to a trait object of type dyn KernelIntrospect. The lifetime a ties the returned reference to the context borrow. It calls ctx.kernel_introspect, which fails when no kernel is running, then checks may_read, which reflects a grant in the program. A missing grant is an InvalidArgument error that names the grant, so the denial is explicit and nothing is read implicitly.

KernelWorklistOp, KernelFrameOp and KernelStampOp implement StrictOperator with an arity of zero, each declared with a local const OP, and return what the introspection object answers.

```mermaid
flowchart LR
A[readable] --> B[worklist]
A --> C[frame]
A --> D[stamp]
```

## Apply and step
Lines: 52-101
KernelApplyOp takes an operator name and a list of operands and calls that operator. It refuses several cases, each with its own message: a name starting with kernel, a name the grant does not cover through may_apply, an unknown operator, and any operator that has side effects or belongs to a host. It looks up the declaration with lookup_operator from the language registry and chains map_err and ok_or_else to turn a lookup failure and a missing operator into errors.

To run the call it builds an array expression: the name first, then each operand converted back to an expression with SExpression::try_from and wrapped with quote_expr, so a value that looks like a reference, such as the text at x, is not evaluated a second time. The call goes through eval_node, the same path any written call takes, so arity and kind errors come from the target operator itself.

KernelStepOp checks arity and delegates to the introspection object's step method, which runs one transition of a guest as data. The rule is cited as EXEC-METAL-7 in a comment. A function refuse maps a String error to the crate error and is passed to map_err as a function path.

```mermaid
sequenceDiagram
participant P as Program
participant A as KernelApplyOp
participant R as registry
participant E as eval node
P->>A: name and operands
A->>R: lookup operator
R-->>A: declaration
A->>E: quoted call
E-->>A: result
```

## Tests and how the crate uses the file
Lines: 102-223
The tests define a struct Fake that implements KernelIntrospect with fixed answers and an allow flag, then install it in a context with set_kernel_introspect inside an Arc. The tests check that introspection answers the fake's values, that outside a kernel step the error names the operator, that a granted pure operator runs, and that a missing grant, an impure, unknown or kernel operator is refused. They also check that arity and kind errors are left to the target operator and that operands are not evaluated twice, which is the reason for the quoting. The kernel/step test checks it is refused where no kernel answers it.

The registry in the parent module, defined elsewhere, exposes these operators. The real KernelIntrospect implementation lives in the kernel code outside this file.
