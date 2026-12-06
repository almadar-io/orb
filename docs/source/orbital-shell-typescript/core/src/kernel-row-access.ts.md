## What this file is for
Lines: 1-39

This module offers row-level entity access through the kernel's one owner, the entity_access module of orbital-core. The header explains the idea: an access directive is a per-row predicate evaluated with the entity bound to the candidate row, which is the incoming data for a create, and the user bound to the viewer. A predicate that fails to evaluate drops the row or denies the mutation. Hosts that still run a persistence adapter call these functions in place of an evaluator of their own, and the kernel decides.

The imports are kernelEvaluator and toWireValue from the kernel-evaluator module, the EvalContextWire and MutationOpWire wire types, the common types and UserContext.

AccessBindings is an interface of four optional fields: the user, a now stamp so a time-based policy agrees with the dispatch's guards, the payload, and the issuing trait's config so a policy reading config values can resolve them. MutationOp is a type alias of the wire type for the three directives checked before a write.

accessContext builds the kernel's evaluation context. It uses conditional spreads so each binding is included only when present, converts each through toWireValue, and sets the state to idle.

```mermaid
flowchart LR
A[AccessBindings] --> B[accessContext]
B --> C[kernelEvaluator]
C --> D[scopeRows]
C --> E[checkMutation]
```

## Checking rows and mutations
Lines: 40-77

accessDeniedMessage builds the one denial message from the operation and entity type. The comment says three enforcement paths produce it identically, because a consumer that tells denied from failed reads this string.

applyRowAccess is generic over T that extends EntityRow. It takes rows, an optional read policy, an optional call-site filter, bindings and an entity type defaulting to an empty string, and returns the rows that both accept, by calling the kernel's scopeRows. The comment says the policy can only narrow what the call site sees.

checkMutationAccess takes an operation, a row, a policy, bindings and an entity type. With no policy it returns true, since no directive allows. Otherwise it asks the kernel and returns the verdict's allowed field. A directive that fails to evaluate denies, as the header says.

## The push-down bundle
Lines: 78-91

RowAccessBundle is an interface with three methods: resolve folds a term to a binding result, mayWrite checks whether a row may be updated, and scope filters rows. The comment says it is what the store push-down driver in the db package needs, bound to one dispatch. rowAccess takes bindings and returns an object of three arrow functions that close over them. This is a closure, a function that keeps access to the variables of the scope where it was created, so every call uses the same dispatch facts.

Hosts and the db package call these functions. They contain no policy evaluation themselves; all evaluation goes through the installed kernel.
