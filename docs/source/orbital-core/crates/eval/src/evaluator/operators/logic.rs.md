## What this file is for
Lines: 1-11
This file holds the comparison, logical and control flow operators: equality, ordering, and, or, default, not, if, do, when, let and list. They are the smallest building blocks of the expression language, and nearly every program uses them. The file sits in the operators module of the eval crate and imports the macros and the parent module's shared types.

## Comparison operators
Lines: 12-70
Six unit structs implement StrictOperator, whose apply receives already evaluated argument references. EqOp and NeOp compare with the PartialEq implementation of Value, written a == b on two references. LtOp, GtOp, LeOp and GeOp call a.compare(b), which returns a Result of a std::cmp::Ordering, and use the question mark operator so a comparison between incomparable kinds is a type error. They then test the ordering: less, greater, or the negation of the opposite one. Using the negation for less or equal keeps the logic to one comparison.

## Logical operators
Lines: 71-142
AndOp and OrOp implement Operator, the trait for operators that receive unevaluated expressions. That matters here because they short circuit: they loop over the argument expressions, evaluate one at a time with eval_expr, and stop at the first false or true. Every operand must be a boolean, since the boolean method returns a type error for any other kind, so there is no truthiness coercion.

DefaultOp evaluates its first operand and matches on the result. A Null evaluates and returns the second operand, which is evaluated only then, and any other value is returned as it is. The match arm named value binds the whole value by move.

NotOp is strict and checks that at least one argument exists by hand. IfOp evaluates the condition, then one branch, and returns Null when there is no else branch and the condition is false.

```mermaid
flowchart LR
A[AndOp] --> B[eval first]
B -->|false| C[stop]
B -->|true| D[eval next]
```

## Control flow and list
Lines: 143-202
DoOp evaluates every expression in order and returns the last value, starting from Null for an empty form. WhenOp is an if with no else. LetOp reads its bindings with SequentialBindings::from_args from the base crate, and a let else returns an InvalidArgument error if the bindings are not a list of name and value pairs. It creates a child context with ctx.child, evaluates each initializer in that child and binds the result with set_local, so a later binding can see an earlier one, and finally evaluates the body in the child. The child context gives lexical scope: the new names vanish when the let ends and the parent is untouched.

ListOp clones each evaluated argument into a vector and wraps it with Value::array.

## How the crate uses it
Lines: 202-202
The operator registry in the parent module, defined elsewhere, maps the names in these operators to the structs here. Other operators rely on the same pattern of strict arity checks through the require_arity macro from the macros module.
