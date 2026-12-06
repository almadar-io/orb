## What this file is for
Lines: 1-6
This file walks an effect to find the bindings it reads and the child expressions it carries. A binding is a reference such as an entity field or a payload value that an expression reads. The file is a submodule of the effects file in the ir module and contains one impl block of OirEffect with two methods. It starts with use super glob.

## Collecting bindings
Lines: 6-284
collect_bindings_recursive takes self and a mutable vector of references to OirBinding, with a lifetime a that ties the collected references to the effect. The collected bindings are borrowed from inside the effect, so nothing is cloned. The body is one large match over every variant of OirEffect.

For a Set, it pushes the target binding and then the bindings of the value expression. For many variants, it calls collect_bindings on an expression, which returns a vector of references, and pushes each one with into_iter and for_each. For optional fields, such as the payload of Emit, it uses if let Some. For lists, such as the args of Os, it chains the args with the optional key: iter on a slice chained with the Option as an iterator, since an Option can be iterated. RandomBytes uses std iter once for the first expression and chains the key reference, converted with as_ref.

The credential and access effects share one arm using the pipe character between patterns, each binding its expression to the same name, expr. That is an or pattern, a pattern that matches any of several shapes, as long as each alternative binds the same names. Browser effects use arrays of Option references and flatten to skip the None values. Variants without expressions, such as NavigateBack, RenderUi and BrowserClipboardRead, have empty arms. The match has no wildcard, so adding a variant to the enum makes this file fail to compile until the new variant is handled.

```mermaid
flowchart LR
A[OirEffect variant] --> B[expression fields]
B --> C[collect_bindings]
C --> D[bindings vector]
```

## Child expressions
Lines: 286-409
child_exprs returns a vector of references to every expression an effect carries. The comment says it is the one enumeration of expression bearing fields, used by calls_function on OirExpr to descend through nested effects. RenderUi carries OirValue configuration for the render pipeline and is deliberately not part of this surface. The comment states that the match is exhaustive, so a new variant is forced by the compiler to say which expressions it carries.

The method defines a nested helper function, push_opt, which pushes an Option of an expression if it is set. A nested function does not capture anything from the method, so the lifetime is declared again on the helper. The arms use push for required fields and push_opt for optional ones, and extend for lists and for the values of a custom effect map.

The effects tests file calls child_exprs and checks the count of expressions for call service. The expression code in the ir module, defined elsewhere, calls both methods when it walks a program to find reads and function calls. The shells and the validator use the same walk so that all of them agree on which fields of an effect are expressions.
