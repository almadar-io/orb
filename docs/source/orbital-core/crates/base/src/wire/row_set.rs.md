## What this file is for
Lines: 1-174
This file defines the row query language the kernel pushes down to stores: predicates, ordering, windows, vector similarity and references to fetched pages. It also holds the single implementation of predicate evaluation and nearest-neighbour selection, so the kernel and every in-process store behave alike. The imports are Value, serde, Ordering and Arc, plus from_json_value. It has no module comment.

RowCompareOp is a Copy enum of six comparison operators. Each variant has a serde rename to its symbol, such as the double equals sign, and a matching ts_rs rename under the ts-export feature, so the wire and the generated TypeScript agree. Its flipped method swaps less-than and greater-than forms with a match whose last arm, other, returns the rest unchanged. Binding a name in a wildcard arm keeps the value.

RowPredicate is an enum with nine variants: Compare, Member, HasElement, Contains, IsNull, All, Any, Not and Const. It is internally tagged by a kind field and renamed to camelCase, including the fields of each variant through rename_all_fields. All and Any hold a vector of predicates, and Not holds a Box of one, because a type that contains itself needs indirection of known size. The comment says its TypeScript type is written by hand since it refers to itself.

RowDirection, RowOrder and RowTotalMode are small types for sorting and counting. RowQuery is a struct of optional parts: policy, filter, order, offset, limit, total and nearest. Every field defaults to None and is skipped when empty, and the struct derives Default, so an empty query is simply the default. RowNearest asks for k rows by cosine similarity, and its k is a NonZeroUsize, a type that makes zero unrepresentable. RowSetRef is a fetched page by reference: an entity type, ids, a total and the query.

```mermaid
classDiagram
RowQuery --> RowPredicate : filter
RowQuery --> RowOrder : order
RowQuery --> RowNearest : nearest
RowSetRef --> RowQuery : query
RowPredicate <|-- Compare
```

## Marker and value helpers
Lines: 159-230
ROW_SET_MARKER is the tag key $rowSet, and row_set_marker builds the render-prop leaf that carries a reference, an object with that key set to true and a ref field. The reference is converted through serde_json::to_value and then from_json_value with Option combinators, falling back to Null if either step fails.

row_field borrows into a row with get_path and returns an Option reference with an explicit lifetime a: the result lives as long as the row. is_missing treats None and Null the same. same_value compares two present values: numbers of either kind compare equal by value, strings, bytes, bools and nulls compare by kind, and arrays and objects are never equal. order_values returns an Option of Ordering, with None when the kinds differ. The Ordering type is the standard enum with Less, Equal and Greater.

compare_leaf evaluates one comparison. A missing or null value passes only a not-equals against a non-null target. Otherwise equality uses same_value, and the order operators use order_values, mapping the ordering to a bool in a nested match. fold_case does Unicode case folding by uppercasing and then lowercasing.

## Evaluating a predicate
Lines: 232-274
RowPredicate::matches takes a borrowed row and returns a bool, with one match arm per variant. Const returns its value. All and Any use the iterator methods all and any, which stop early. Not calls matches recursively on the boxed predicate. Compare calls compare_leaf. IsNull compares is_missing with the flag. Member checks the field against a list of values. HasElement looks inside an array field. Contains checks a string, either directly or after folding both sides, and the comment says only the case-folded form allocates. Pattern guards such as Some(v) if !v.is_null() narrow a match arm.

row_id returns the id as text, taking a string directly and otherwise formatting the value, and an empty string when missing.

```mermaid
flowchart LR
A[matches] --> B[compare_leaf]
B --> C[same_value]
B --> D[order_values]
A --> E[fold_case]
```

## Nearest-neighbour selection
Lines: 276-338
nearest_rows implements the one nearest selection under rule EXEC-FETCH-2. It takes a vector of Arc of Value, a shared pointer that clones cheaply, and a RowNearest, and returns a Result of the chosen rows or a String error. It computes the length of the query vector by summing squares with an iterator and sqrt, and refuses a zero-length one. For each row it reads the field with a match: absent or null skips the row with continue, an array is used, and anything else is an error naming the field and the row id. It checks the dimension count, then loops over the stored values and the query together with zip, adding up the dot product and the squared sum, and returns an error if an item is not a number. A zero-norm row is skipped.

Each scored row goes into a vector of a score, id and row. Sorting uses sort_by with a closure that puts higher scores first and breaks ties by id, with partial_cmp because floats have no total order, and unwrap_or(Equal) for the not-a-number case. truncate keeps the first k, using the NonZeroUsize get. The result drops the scores with map and collect.

## Tests and use
Lines: 340-443
The tests check that integers and floats of equal value are the same and ordered, with no rounding past 2 to the 53rd power, that bytes match only bytes, that a stored vector of integers scores as numbers, ordering by cosine with id ties and keeping k, skipping absent, null and zero-norm rows, errors for dimension mismatch and a zero query, and that a zero k is refused when read from the wire, since NonZeroUsize fails to deserialize zero.

Other crate code, defined elsewhere, uses these types: the fetch effect holds a RowTotalMode and an executor builds a RowSetRef, and stores call matches and nearest_rows. Those callers are not shown here.
