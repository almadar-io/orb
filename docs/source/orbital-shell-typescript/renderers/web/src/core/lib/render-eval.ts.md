## What this file is for
Lines: 1-15
This file evaluates expressions at render time on the kernel's single evaluator. A render often binds many expressions against one context, for example a form's conditional fields or a list's row actions. Each helper takes a whole batch and crosses into the kernel once, and a caller with no expression never touches the kernel. The module that loads the kernel installs the evaluator through KernelEngineProvider, and the file says there is no other evaluator to fall back on.

It imports KernelEvalError and kernelEvaluator as values from @almadar/core, the JsonValue and SExpr types, and the EvalContextWire type from the kernel-wire subpath. Type only imports are erased at compile time.

## The helpers
Lines: 16-41
evaluateBindings takes a context and a readonly array of expressions. With an empty array it returns an empty array at once. Otherwise it calls evaluateMany on the kernel evaluator and maps each outcome: an outcome whose kind is error throws a KernelEvalError with the message, and otherwise the value is returned. The outcome is a discriminated union, a type with a kind tag the compiler uses to narrow. Throwing inside map aborts on the first failure.

evaluateBinding is the single expression form, wrapping the batch call and taking the first element. guardsHold calls evaluateGuards and returns booleans using the kernel's truthiness, with the same throw on error.

```mermaid
flowchart LR
A[evaluateBinding] --> B[evaluateBindings]
B --> C[kernelEvaluator]
D[guardsHold] --> C
```

The kernel itself and the evaluator types are defined elsewhere, in @almadar/core. Form and list organisms in this renderer call these helpers, and the core index re-exports the file.
