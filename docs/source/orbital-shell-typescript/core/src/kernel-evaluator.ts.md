## What this file is for
Lines: 1-63

This module is the typed face of the kernel's evaluator in the TypeScript core package. The header explains that the wasm kernel package and the native add-on export the one Rust evaluator and the one row-access owner as functions over JSON strings. This module marshals the wire types that orbital-core generates, so a host never writes a JSON call itself and never carries an evaluator of its own. A render hands its binding context once and evaluates all its expressions in one crossing, evaluateMany.

The module that loads the kernel installs it once. A caller that evaluates before that gets a typed error and never a second evaluator.

The imports are type-only wire types from the generated kernel-wire file, the VocabularyPack type from the i18n index, the setOwn helper, and the common types. EventWire is an interface for one delivery between two traits: the emitter orbital and trait, the listener orbital and trait, and the event.

KernelEvaluatorExports is an interface of the functions the kernel exports. Every function takes and returns strings, such as evaluateMany, resolveValues, evaluateGuards, evaluateTraced, mapListenPayload, scopeRows, checkMutationAccess, resolveRowBinding, eventWires and validatePacks, plus effects, fx and skin functions that take JSON text and numbers.

## Errors and the typed interface
Lines: 64-123

KernelEvalError extends Error for an expression the kernel rejects. KernelEvaluatorNotInstalledError extends Error with a fixed message telling the caller to load the kernel and call installKernelEvaluator. Both set their name so they can be told apart.

KernelEvaluator is the typed interface the rest of the code uses. Its methods take structured values, not strings. evaluateMany and resolveValues return arrays of outcomes, evaluate returns one value and throws KernelEvalError on failure, the guard methods return outcomes by the kernel's truthiness, evaluateTraced returns every node's entry, value and exit, mapListenPayload applies a with mapping, scopeRows is generic over T that extends EntityRow and returns the rows that pass the policy and filter, checkMutation returns a verdict, resolveRowBinding folds a term, eventWires lists deliveries in schema order, and validatePacks throws a refusal naming each pack, section and word. The fx and skin methods stay in string form.

LanguagePackWire pairs a package label with a vocabulary pack. optionalJson turns an absent expression into an empty string.

```mermaid
classDiagram
class KernelEvaluatorExports
class KernelEvaluator
KernelEvaluatorExports <-- createKernelEvaluator
createKernelEvaluator --> KernelEvaluator
KernelEvaluator --> KernelEvalError
```

## Creating and installing the evaluator
Lines: 124-214

createKernelEvaluator takes the raw exports and returns a KernelEvaluator. Its inner evaluateMany returns an empty list for no expressions, which avoids a crossing, and otherwise stringifies the context and expressions, calls the kernel, and parses the answer with a type assertion to the wire type. evaluateGuards does the same. The returned object implements every method as a thin wrapper that serializes arguments with JSON.stringify and parses results. evaluate takes the first outcome and throws KernelEvalError when its kind is error. scopeRows returns a copy of the rows when neither a policy nor a filter is present.

A module-level variable called installed holds the evaluator, set by installKernelEvaluator, which replaces any earlier one. hasKernelEvaluator reports whether one exists, and kernelEvaluator returns it or throws the not-installed error. A single module-level slot means the whole process shares one evaluator.

## Wire values and lazy loading
Lines: 215-288

eventPayloadOf turns a wire value into an event payload when it is a non-null, non-array object. WireInput is a recursive type that may contain strings, numbers, booleans, dates, null, undefined, arrays and objects. toWireValue converts it to JSON: undefined and null become null, a date becomes its ISO string, arrays map recursively, and an object copies only defined keys with setOwn.

applyListenMapping applies a listen entry's payload mapping through the kernel, or passes the payload through when there is no mapping or no payload.

lazyKernelExports takes a load function and returns exports that load the kernel on first use. The variable loaded is assigned with the nullish assignment operator, which runs load only when the variable is empty. Every method calls kernel() and forwards. The comment says a host pays for the kernel only when something evaluates.

The i18n module calls kernelEvaluator().validatePacks when registering a language pack. The row-access module and the hosts that load the kernel call the other functions.
