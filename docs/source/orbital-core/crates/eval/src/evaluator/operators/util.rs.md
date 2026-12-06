## What this file is for
Lines: 1-36

This is a small helper module for the operators folder. It holds three public functions that several operator families share: deep_equals, int_or_number and int_of. The module imports only Value from orbital_core_base.

deep_equals compares two Value references structurally. It matches on the pair of values as a tuple. Null equals null, booleans compare directly, and any pairing of Number and Int compares with the Value equality, which the doc comment says is exact numeric comparison. Bytes and strings compare directly. Arrays compare lengths and then zip both iterators with all, recursing on each pair. Objects compare lengths and then check that every key in a exists in b with an equal value, using map and unwrap_or. A final wildcard arm returns false for mismatched kinds. The doc comment says validate/equals and object/equals used to carry identical copies and now share this one.

int_or_number takes an f64 and returns an Int when it is exactly an integer up to 2 to the 53, by using exact_int from orbital_core_base, whose Option result goes through map_or. Otherwise it keeps a Number. int_of turns a usize into an Int with i64::try_from, falling back to a Number if it does not fit.

```mermaid
flowchart LR
A[deep_equals] --> B[validate equals]
C[int_or_number] --> D[time diff]
E[int_of] --> F[counts and lengths]
```

## How the crate uses it
Lines: 36-36

The system validation file imports deep_equals through the parent module, and the time file calls int_or_number by full path. Other operator families use int_of for counts. Which exact operators call them is defined elsewhere.
