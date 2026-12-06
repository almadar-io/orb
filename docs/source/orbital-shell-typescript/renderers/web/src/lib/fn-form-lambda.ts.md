## What this file is for
Lines: 1-66
This module converts fn-form lambdas into React render-prop functions at the render-ui dispatch site, before a pattern lands in the slot store. The header explains the source: .lolo authors per-row render functions for data grids, lists and carousels as arrays of the form fn, argument name, body. Converting them to functions here means the slot content's props match what consumer components expect without a later conversion pass.

It imports many core helpers, the pattern registry's runtime definitions, the UI slot prop types, evaluateBindings, a browser-safe std operator check isKnownStdOperator, React and a logger. PropSchemaNode and PropSchemaMap are type aliases over the registry's prop definitions.

readsI18n checks recursively whether a value mentions the locale or an i18n/t call. It handles strings, arrays and plain objects, skipping React elements, dates and functions. The comment explains why: the lambda's evaluation context has no entity, locale or messages, so such expressions must be resolved at render time. needsRenderContext adds the case where the value contains an entity binding. patternPropsSchema looks a pattern's prop schema up from the registry. isDeclaredSExpr checks whether a prop's declared types include sexpr, since only function-typed props compile to render functions. isOperatorCall accepts an array whose first element is a known std operator or a namespaced topic and operator name.

## Recognizing a lambda
Lines: 67-93
isFnFormLambda is a type predicate returning whether a value is a three-element array with fn first, an object body last, and either a string parameter or a non-empty array of string parameters in the middle. The comments explain two subtle typing points: the array is re-viewed as a readonly list of prop values so that indexing produces the right type, since indexing the narrowed tuple type collapsed a branch to never. fnFormParams returns the parameter names from either form.

```mermaid
flowchart LR
A[fn form array] --> B[isFnFormLambda]
B --> C[fnFormParams]
B --> D[body object]
```

## Substituting row data
Lines: 94-224
resolveLambdaBindings runs two passes: substituteLambdaBindings, then evaluateStandaloneCalls. Substitution walks the body. The first parameter names the row and the optional second names the index. A string equal to the index reference becomes the number, the whole item reference becomes the row, and a dotted path is looked up segment by segment with a loop over split and returns an empty string when missing. Values are wrapped by asData with quoteExpr, so an array whose head names an operator is never treated as a call. Nested fn-form lambdas are left raw. Arrays and plain objects are mapped recursively with new copies, not mutations.

The second pass evaluates operator calls that need no render context. gatherCalls collects those calls into a list, evaluateBindings evaluates them all in one crossing into the kernel, and replaceCalls puts the results back in order using an iterator over the results. A call that still references the entity after substitution cannot be evaluated here, since no entity exists, so it is left for the deferral step, which the long comment explains.

```mermaid
stateDiagram-v2
[*] --> Body
Body --> Substituted : substituteLambdaBindings
Substituted --> Evaluated : evaluateStandaloneCalls
Evaluated --> Deferred : deferLambdaEntityExprs
```

## Deferral and building the render function
Lines: 225-316
LazySlotContentRenderer is a module-level React.lazy that imports the slot renderer on first render. The comment says the file and the slot renderer form a module cycle, and lazy defers the import until rendering so a loader can handle it.

deferLambdaEntityExprs walks top-down, turning the outermost node that still references an entity into a single RenderBindingMarker object, which the slot renderer resolves later against the live trait snapshot. The comment says top-down is essential: a marker wrapped around an inner part would sit inside a parent condition and always be truthy, highlighting every row.

makeLambdaFn returns a function from a row and index to a React node. It resolves and defers the body, rejects anything that is not a plain object with a string type by returning null, copies the other props, compiles nested lambdas with convertObjectProps, and creates a Suspense element wrapping the lazy renderer with a content object whose id includes the caller key and the index.

## Walking whole prop trees
Lines: 317-390
convertNode handles a node of any shape. A render binding marker is returned untouched, because descending would compile its fn nodes and corrupt the expression. A lambda becomes a function through makeLambdaFn. Arrays are mapped and the original array is returned if nothing changed, which keeps references stable for memoized consumers. Objects go through convertObjectProps.

convertObjectProps finds the schema, copying through props that are declared S-expressions. For a lambda value it creates the function, and for the key renderItem it sets children too, because some consumers read children and some read renderItem. A flag records whether anything changed so the original props object can be returned. The exported convertFnFormLambdasInProps returns bare strings untouched, since a string slot payload is not a props object, and otherwise calls convertObjectProps with the pattern's schema.

The slot dispatch code in the renderer, defined elsewhere, calls convertFnFormLambdasInProps before a pattern enters the slot store.
