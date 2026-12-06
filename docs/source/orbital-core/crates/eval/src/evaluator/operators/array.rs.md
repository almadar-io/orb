## What this file is for
Lines: 1-155
This file holds the array operators of the evaluator: count, first, last, map, filter, sort, reduce, groupBy, range, cosine and the rest of the array family. It sits in the operators module of the eval crate, beside siblings such as bit, bytes and csv. Each operator is a small unit struct that implements one of the operator traits, and the evaluator looks it up by name when it meets an s-expression such as the array/sort form.

The first lines show module plumbing. A cfg attribute pulls in the std prelude only when the std feature is off, which is how a crate stays usable in a no-std build. Then use super::macros::* brings in helper macros such as require_array, require_arity and owning_operator, and use super::* brings in the shared operator types. Visibility is controlled with pub and pub(super): whole_count is visible to sibling operator modules but not outside the operators module.

The private helpers numbers_of, all_ints and floats_of back sum, max, min and avg. numbers_of walks an array and, if a key was given, reads that field from each object, skipping null or missing fields and returning a kind error for anything that is not numeric. It returns Result with the crate's OrbitalError, and the question mark operator forwards errors early.

Callback is an enum with three variants. Literal borrows the parameter names and the body of a fn written in place, with a lifetime parameter tying it to the expression tree. Lambda owns its parameters and an Arc to the body, because a lambda value outlives the call that made it. Site borrows a trait object of type dyn CallSite and an operand index. Callback::of picks the variant: it recognises a fn form, else evaluates the expression and requires a lambda value. apply then runs the body in a child binding context with only the declared parameters set, and a comment points out that there is no implicit item or index.

The function whole_count turns a value into a usize and rejects negatives, fractions and anything above the u32 maximum, naming the operator in the error.

```mermaid
flowchart LR
A[Callback of] --> B[Literal]
A --> C[Lambda]
A --> D[Site]
B --> E[apply]
C --> E
D --> E
```

## Count, element access and the Operator trait
Lines: 156-400
CountOp implements the Operator trait directly, so it receives unevaluated s-expressions and a binding context. It checks arity, then uses with_operand to borrow the first operand without cloning, and counts either all elements or those a predicate accepts. The evaluation method returns OperatorEvaluation::Site, and apply_values is the second entry point: when values are already computed, a call site supplies them and the callback runs through site.invoke. A trait with two methods like this lets one operator serve two evaluation strategies.

Simple readers such as ArrayLenOp, FirstOp, LastOp, NthOp and IncludesOp implement StrictOperator instead. A strict operator receives a slice of already evaluated references, so there is no laziness to manage. The match on Value::Array shows enum matching, and the error arm builds a TypeMismatch with the actual type name. NthOp uses whole_count so a negative index is refused rather than wrapped, and returns Null when the index is past the end.

MapOp, FilterOp and FindOp share helpers. listed converts a Value into a shared vector, and take from std::mem replaces the argument with its default so ownership moves out of a mutable slice. map_each applies the callback with the element and its index, and first checks kept, which asks a render memo (a rule named EXEC-RENDER-9 in a comment) whether results can be reused. accepted serves both filter and find through a bool flag, and any_answers serves some and every. Collecting an iterator of Result values into one Result is the idiom that stops at the first error.

```mermaid
classDiagram
Operator <|-- CountOp
Operator <|-- MapOp
Operator <|-- FilterOp
StrictOperator <|-- FirstOp
StrictOperator <|-- NthOp
```

## Slice, concat, sort and unique
Lines: 401-616
ArraySliceOp clamps start and end to the array length and returns an empty array when the range is empty. ArrayConcatOp and ArrayAppendOp use the owning_operator macro and the OwningOperator trait, whose apply_owned receives a mutable slice of owned values. That lets them take the array out with mem::take and push onto it without copying; the macro, defined elsewhere, adapts the owning trait to the evaluator's operator interface.

sort_rank and sort_order define a total order over values so that sort_by can never panic: booleans before numbers before strings before arrays, with NaN last. The match on a tuple of two references handles each pairing. ArraySortOp reads an optional key and a direction, rejects any direction other than asc or desc, and builds a closure named field that extracts the key from each row. Before sorting it scans the non-null keys and returns a type error if kinds are mixed. The sort itself is stable, and null keys go last in both directions because the comparator handles nulls before it applies the direction. ArrayUniqueOp keeps the first of each equal value by comparing against a seen list, which relies on the PartialEq implementation of Value.

## Search, quantifiers and sum
Lines: 617-900
ArrayIndexOfOp returns a minus one Int when the needle is absent. ArrayEveryOp and ArraySomeOp reuse any_answers: every is the negation of looking for a false answer, some looks for a true one. ArraySumOp calls numbers_of, then sums as i64 with checked_add when every item is an Int, reporting an overflow error, and otherwise sums as f64. This keeps integer arithmetic exact and shows checked arithmetic returning Option.

Next come prepend, insert, remove, reverse, flatten and zip, all owning operators. Insert and remove validate the index against the length and return InvalidArgument rather than panicking. Flatten flattens one level and refuses non-array items. Zip pairs two arrays with the iterator zip adapter, which stops at the shorter one.

ArrayFindIndexOp evaluates its predicate to a lambda value with require_lambda, and the helper first_index takes a closure of type impl FnMut, a generic bound that lets both the evaluate path and the apply_values path pass different closures to the same loop.

## Average, groupBy and bound lambdas
Lines: 901-1014
ArrayAvgOp returns Null for an empty array and otherwise divides the sum by the count as f64. ArrayGroupByOp accepts either a field name string or a lambda. With a string, field_group reads that field from each object and returns an error when the key is missing or null, so a missing key never creates an implicit group. With a lambda, the key is the text of the callback result.

bound_lambda returns impl Fn(Vec of Value) -> EvalResult with Sync, Send and a lifetime bound. Returning an opaque closure type lets the function hand back a callable that borrows the binding context, and the move keyword transfers the captured parameter list and body into the closure. grouped builds an IndexMap, an insertion ordered map from the base crate, so groups appear in first seen order, and turns it into an object value. ArrayTakeOp and ArrayDropOp use iterator take and skip after whole_count.

## Range, shuffle, reject and partition
Lines: 1015-1207
ArrayRangeOp accepts one, two or three arguments: a single argument is the end with start zero, and a null end is treated as omitted. It has an integer path using checked_add so the loop ends rather than overflows, and a float path that refuses a zero or non finite step. The tuple pattern with three Value::Int references is a tidy way to test that all three are integers at once.

ArrayShuffleOp does a Fisher-Yates shuffle, but the randomness comes from math::drawn, which gives a random number generator from a sealed entropy stream and journals the input and the result, so a replay produces the same order. The code that defines drawn and below is in the sibling math module.

ArrayRejectOp and ArrayPartitionOp share parted, which returns a tuple of two vectors, the accepted and the rest. halves wraps that tuple into a two element array, and its parameter is a destructuring pattern. ArrayTakeLastOp and ArrayDropLastOp use saturating_sub so asking for more than the length cannot underflow.

```mermaid
sequenceDiagram
participant Op as ArrayPartitionOp
participant P as parted
participant T as test closure
Op->>P: array and test
P->>T: item and index
T-->>P: boolean
P-->>Op: matches and rest
```

## Reduce and accumulator movement
Lines: 1208-1346
read_once decides whether a lambda body reads the accumulator exactly once and never inside a nested fn. It uses an inner recursive function named walk that matches on the three SExpression shapes, String, Array and Object, and counts occurrences of the at name token. If the read is unique, the accumulator can be moved instead of copied, which avoids quadratic copying in a loop that appends to an array.

ReduceOp evaluates the array, the initial value and the lambda, picks an AccBinding, and calls folded with a closure. AccBinding is an enum with three states: Once, Moves with a list of field names and read counts, and Copied. acc_binding chooses Once first, then tries field_moves, then falls back to Copied. folded is a plain left fold that passes the accumulator and the element by value, so each step owns both.

The constant PREDUCE_CHUNK fixes the chunk size at 1024, so the grouping is part of the operator's meaning and results do not depend on thread count. indexed runs a closure over zero to count and, under cfg attributes, uses rayon into_par_iter when the parallel feature is on and the target is not wasm, else a plain map. Either way results come back in index order and the first error in index order wins. ArrayPmapOp uses it through each_in_parallel, and the generic bound T: Send lets results cross threads.

```mermaid
stateDiagram-v2
[*] --> Copied
Copied --> Once : one read
Copied --> Moves : last field reads
Once --> [*]
Moves --> [*]
```

## Field moves, fold step and preduce
Lines: 1347-1475
field_moves finds fields of the accumulator whose last read is an exact accessor like at acc dot field and which come after every whole read. It marks reads inside a nested fn or a lazy operand as deferred, asking the language registry through lookup_operator which operands of an operator are lazy. It returns an Option, where None means the body shadows the name or reads it in a place that may run again.

fold_step builds a child binding context and binds the accumulator with set_linear_local, set_moving_local or set_local according to the AccBinding, then binds the item and evaluates the body. The three setters, defined on the binding context elsewhere, encode the three ownership strategies.

ArrayPreduceOp splits the items into chunks, folds each chunk from its first element in parallel, then folds the chunk results from the initial value. folded_in_chunks takes a step closure bounded by Fn, Sync and Send, because several threads call it at once. An empty array answers the initial value.

## Max, min, removeItem and cosine
Lines: 1476-1635
ArrayMaxOp and ArrayMinOp use numbers_of, then reduce with i64::max or f64::max passed as a function path. Passing a function item where a closure is expected works because both implement the Fn traits. Empty input maps to Null with map_or.

ArrayRemoveItemOp removes the first equal element and leaves the array alone when nothing matches. cosine_similarity is a shared helper that returns Result of Option of f64: an error for non numbers, None for a length mismatch, an empty vector or a zero magnitude. A comment says it is the twin of a TypeScript function in the almadar evaluator package.

ArrayCosineOp wraps it, and ArrayNearestOp scores every candidate, picks the best index and computes a margin against the runner up. With a single candidate the margin is zero, and the comment explains that a gate must abstain rather than invent confidence. The result is an object with index, score and margin built in a ValueMap.

## Sort tests
Lines: 1636-1800
A cfg(test) module named sort_tests holds unit tests that compile only under cargo test. The helper sort builds a binding context with BindingContextBuilder, parses a serde_json value into an s-expression, evaluates it with Evaluator::new, and converts the result back to JSON, mapping errors to strings. Each test then asserts with assert_eq.

The tests pin the behaviour described above: numbers ascending and descending, strings by code point, objects by key, stable order for equal keys in both directions, refusal of an unknown direction, null and missing keys kept and placed last, astral characters after high BMP ones, mixed element types refused, and empty or null input.

## Strict operator tests
Lines: 1801-1916
The strict_tests module repeats the same run helper and tests the strict operators. They check that max refuses a text item, includes and flatten read lists only, groupBy by field needs a text key on every item, includes compares structurally and a value of another kind is simply unequal, nth refuses text and negative indexes, and concat takes arrays only.

The count and callback tests show the contract for functions: a callback must be a fn form or lambda, so a bare multiplication using an item name, a null or a boolean is an error. This follows the earlier rule that no implicit item name exists.

## Nested reduce and shadowing tests
Lines: 1917-2020
The inner_reduce helper builds a JSON reduce expression. The following tests check that nested reduces which reuse the accumulator name each read their own, that the outer accumulator is read again after an inner reduce returns, and that three levels of nesting still work. They guard the ownership tricks from read_once and field_moves: moving an accumulator must never leak into a nested scope of the same name.

Further tests cover a let inside a reduce shadowing the accumulator, a reduce inside a let of the same name, and nested map parameters that shadow and then return to the outer value.

## Range and groupBy tests, and how the crate uses this file
Lines: 2021-2080
The last tests check that counts and indexes are whole numbers in range for take, drop, takeLast, dropLast, slice, insert and remove, and that range treats a null end as omitted and refuses a zero step or a text end. The final test confirms groupBy demands object items for a field key and a text result from a lambda key.

The rest of the crate reaches this file through the operator registry, where each struct here is registered under its array name. Other operator modules reuse Callback, apply_callback, bound_lambda and whole_count, which are public or pub(super) for that reason. The registry itself and the Operator, StrictOperator and OwningOperator traits are defined elsewhere in the operators module.
