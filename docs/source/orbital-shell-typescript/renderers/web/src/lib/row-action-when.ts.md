## What this file is for
Lines: 1-30
This file holds the per-row rules of list action items. Its header shows how a .lolo author writes a when condition on an action item, as a lambda over the row. The lambda arrives as the S-expression fn, row, body on both execution paths, so this is the only evaluator: every list component asks these functions, through useRowActions, instead of carrying its own copy. An action with no when is always shown, and the rule is never derived from anything else.

The imports bring types and helpers from core, the EvalContextWire type, a logger and evaluateBinding and evaluateBindings from the renderer's core module. ACTION_WHEN_KEY is the constant when.

## Types for conditions, payloads and bindings
Lines: 32-61
RowActionCondition is a union of an S-expression and a function from a row to a boolean. RowActionPayload is the same kind of union with an EventPayload result, and RowActionRoute is an S-expression, which may be a plain string. RowConditionalAction is an interface of two optional readonly members, when and payload. RowActionBindings holds optional user, entity and config. A union type like these lets the interpreter pass the raw expression while the compiled shell passes a closure.

```mermaid
classDiagram
RowConditionalAction --> RowActionCondition : when
RowConditionalAction --> RowActionPayload : payload
RowActionBindings --> UserContext : user
```

## Parsing and context
Lines: 63-79
lambdaParts checks that a value is an array of three items whose first is fn, accepts the parameter as a string or a single-item array, rejects an empty parameter and strips a leading at-sign. It returns the parameter name and the body, or null. contextFor builds an EvalContextWire: the entity and user converted with toWireValue, with the anonymous user as default, optional config, the state idle, and a locals map binding the row under the parameter name.

## rowActionPayload
Lines: 81-125
rowActionPayload is generic over A, which must extend RowConditionalAction. It starts from a base payload of the row id and the row. With no declared payload it returns the base. A function payload is called and spread. An S-expression payload is parsed, and if its body is an object each value is evaluated in one evaluateBindings call and kept only when isEventPayloadValue accepts it. Other bodies are evaluated once and their object keys are copied. A malformed or throwing payload is logged and the base is still sent, because the try and catch wraps all of it.

## Route resolution
Lines: 127-157
RowActionRouteError extends Error and stores the route and a reason, building its message with JSON.stringify. rowActionRoute returns a string destination as it is. Otherwise it parses the lambda, evaluates its body, wraps an evaluation failure in a RowActionRouteError, and throws one more when the value is not a string. Unlike the payload and when paths, a bad route throws, because a click that cannot navigate must say why.

```mermaid
flowchart LR
A[destination] -->|string| D[route text]
A -->|lambda| B[lambdaParts]
B --> C[evaluateBinding]
C --> D
C -->|not a string| E[RowActionRouteError]
```

## Showing actions per row
Lines: 159-203
isActionShownForRow returns true when there is no when. A function is called and must return exactly true. An S-expression is parsed and evaluated, and anything malformed or throwing is logged and gives false, so an unreadable rule never widens access. actionsShownForRow takes a readonly list and returns the same array when no action has a when, so memoized consumers keep their identity, and otherwise a filtered copy. The list components of the renderer call these through useRowActions, which is defined elsewhere.
