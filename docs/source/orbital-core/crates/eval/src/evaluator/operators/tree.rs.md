## What this file is for
Lines: 1-44

This file implements tree/fold, the one structural fold over a value of a recursive type. The long doc comment gives the call shape: a value, a step lambda, the name of the type, and the type's field definition as JSON text written by the compiler. The children of a node come from the declared type, never from names or the shape of the value. The fold goes bottom-up, calls step with the node and the results of its children, and keeps its own stack so a deep value cannot overflow the thread stack.

The imports bring in schema types such as FieldDefinition, FieldType, TagReading and UnionVariantChoice from orbital_core_base, plus RefCell, HashMap and Rc from the standard library. A kernel_local macro declares a thread local cache DEFINITIONS, a RefCell of a HashMap from definition text to Rc of FieldDefinition. RefCell moves borrow checking to runtime, which allows mutation through a shared reference. Rc is a single threaded reference counted pointer.

The helper bad builds an InvalidArgument error with a tree/fold prefix, taking impl Display. definition_of looks the text up in the cache first, otherwise parses JSON into a FieldDefinition, wraps it in Rc, caches it and returns a clone of the pointer.

## Reading the declared type
Lines: 57-153

ChildPosition is an enum with Field, List and Map. child_position inspects a field definition: a by-name reference to the shape is a Field, an array of the shape is a List, and an object with items but no properties is a Map. The question mark operator on an Option returns None early.

select_variant picks the union variant a node belongs to. It collects the node's keys, calls select_union_variant with a closure that reads tag fields, and matches the answer enum UnionVariantChoice: Matched gives the variant, NoMatch or Deferred falls back to map_variant, Ambiguous gives None, and Malformed is an error. The lifetime d on the signature ties the returned reference to the definition, not to the node.

map_variant finds the single Map variant of a union using let else destructuring, iterator filter_map and a slice pattern with one element. kind_variant does the same for non-object values by matching the value and declared field kinds in one tuple match, and errors with TypeMismatch if none matches.

```mermaid
flowchart LR
A[select_variant] --> B[map_variant]
C[kind_variant] --> D[FieldDefinition]
A --> D
E[child_position] --> D
```

## Plan, Slot, Frame and Fold
Lines: 155-342

Plan is an enum of how a node's children are laid out: Fields, List, Map or Leaf. Slot says where each field child sits. Frame holds a reference to the value with lifetime v, its plan, the children still to fold and the results so far. Fold holds the shape name, the root name, the definition and the step as a borrowed dyn Fn trait object, which lets the same fold run with different step callbacks.

Fold::expand chooses the declared variant for a value with a big match on the value and the definition's field type, then builds children and a plan. For an object, it goes through each key and uses child_position to include only fields whose declared type is the recursive one, skipping nulls. Fold::step turns the collected results back into the shape of childResults using an iterator over the results, with take and zip, and then calls the user's step.

Fold::run is the iterative walk. It keeps a Vec as an explicit stack, looks at the top frame, pushes a child frame if the next child has no result yet, or otherwise pops, steps and hands the result to the parent. This replaces recursion, so depth is limited by heap, not stack.

```mermaid
stateDiagram-v2
[*] --> Expand
Expand --> Walk : push frame
Walk --> Expand : next child
Walk --> Step : children done
Step --> Walk : result to parent
Step --> [*] : stack empty
```

## The operator
Lines: 344-394

TreeFoldOp implements Operator, so it receives unevaluated expressions. evaluate takes the type name and definition text as literal strings, evaluates the value and the step lambda, checks the lambda has two parameters and builds a closure, step, that makes a child context, binds node and childResults with set_local and evaluates the lambda body. It then runs Fold.

It also overrides evaluation to return OperatorEvaluation::Site and apply_values, where the step instead calls site.invoke on a CallSite, so a host that already holds evaluated values can run the fold. The function declared extracts the shape and the declaration text and returns an error if either was not written into the call.

## Test and crate use
Lines: 396-440

The single test builds a recursive Value type that is a string or an array of itself, folds with a lambda that flattens, and checks an alias name still appears in the error message. The operator table, defined elsewhere, registers TreeFoldOp as tree/fold, and the compiler writes the definition argument, as the header comment explains.
