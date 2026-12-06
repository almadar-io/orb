## What this file is for
Lines: 1-8
This file holds the easing operators, ease/apply and ease/smoothstep, used by game and animation code. The header says they are pure and total and that the Penner formulas are pinned so the JavaScript and Rust paths match exactly. It belongs to the operators module of the eval crate.

## The curve functions
Lines: 9-64
ease_curve takes a curve name as a string slice and a time value t, and matches on the name. Each arm is a formula: in-quad is t squared, out-quad is t times two minus t, and the in-out and cubic variants branch on whether t is below one half. The match on a string slice with a wildcard arm shows how Rust matches text: the last arm treats linear and any unknown name as the identity. The elastic-out arm returns t at the endpoints and otherwise uses libm::pow and libm::sin, which keep results identical across targets without relying on the platform maths library. The use of std::f64::consts::PI inside the function limits that import to where it is needed.

bounce_out is a plain chain of if and else if branches with the standard constants, each branch shifting t and adding an offset. It is a separate function so ease_curve can call it from one arm.

```mermaid
flowchart LR
A[ease curve] --> B[quad arms]
A --> C[cubic arms]
A --> D[elastic out]
A --> E[bounce out]
```

## The operators
Lines: 65-90
EaseApplyOp implements StrictOperator. It requires at least two arguments, reads the first as text, so a null or number gives a type error, and reads the second as a number clamped to zero to one with require_number. It returns a Number from ease_curve. EaseSmoothstepOp takes two edges and a value; when the edges are equal it returns zero, otherwise it normalises x to zero to one and returns t squared times three minus two t.

## Tests and how the crate uses the file
Lines: 91-118
One test checks that in-quad at 0.5 gives 0.25, an unknown curve behaves linearly, and a null or numeric curve is an error mentioning string. The operator registry in the parent module, defined elsewhere, exposes these structs under the ease names.

```mermaid
sequenceDiagram
participant R as Registry
participant O as EaseApplyOp
participant F as ease curve
R->>O: apply curve and t
O->>F: name and clamped t
F-->>O: number
O-->>R: Number
```
