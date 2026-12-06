## What this file is for
Lines: 1-15
This small module provides two tiny collections for the signature module: SmallMap and SmallSet. A signature names only a handful of type variables, so the file keeps them in a sorted Vec instead of a tree, and clearing one keeps its capacity for the next call. It starts with use std::prelude::v1::star, which imports the standard prelude explicitly.

SmallMap is a tuple struct wrapping a Vec of String and V pairs, generic over its value type V. It derives Debug and Clone, and the derive adds the bound that V must also implement them. Default is written by hand instead of derived so V does not need to be Default; it just builds an empty vector.

```mermaid
classDiagram
SmallMap --> Vec : wraps
SmallSet --> Vec : wraps
```

## SmallMap
Lines: 16-64
The private find method calls binary_search_by on the sorted vector with a closure that compares the stored key to the wanted one. The result is a Result of usize and usize: Ok holds the index of a hit and Err holds the index where a miss should be inserted. This is a neat use of Result as a two-way answer, not an error.

get and contains_key use find. insert matches on it: for a hit it swaps the value with std::mem::replace, returning the old one, and for a miss it inserts at the position found, keeping the order. entry_or_default has a where clause requiring V to implement Default, so the bound applies only to this method. It returns a mutable reference into the vector, which the borrow checker allows because the reference borrows from the exclusive reference to self.

The IntoIterator impl is for a reference to SmallMap with an explicit lifetime a. Its associated types name a Map adapter over a slice iterator with a function pointer type, and the iterator order matches a BTreeMap because the vector is sorted.

## SmallSet
Lines: 66-122
SmallSet wraps a sorted Vec of String and derives Default directly since a vector is default. Its find, contains, insert and remove follow the same binary search. insert returns a bool saying whether the key was new, and remove says whether it was present. iter returns a slice iterator with an anonymous lifetime. The file also implements Extend of String, whose generic method takes any IntoIterator of String and inserts each key, and IntoIterator for a reference to the set.

## How the crate uses it
Lines: 122-122
Both types are pub(super), so only the signature module sees them. CallBindings, defined in a sibling file, uses them for its named maps and sets such as vars, keys, nullable, voided and defaulted, which the resolve and shapes files read through methods like get and contains.
