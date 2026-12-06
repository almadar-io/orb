## What this file is for
Lines: 1-16
This module gives rows a total order. It is a child of the row_query module and starts with a glob import of the parent, so the Value type, Ordering, RowOrder, RowDirection and helpers such as row_field and is_missing come from there. Every store and both execution paths use these comparators, so an ordered page looks the same everywhere.

kind_rank maps a value to a small number: booleans 0, numbers and integers 1, strings 2, anything else 3. It is pub(super), visible to the row_query module only. A match with an or-pattern groups the two numeric variants. The rank lets a column holding mixed kinds still compare.

## Comparing values
Lines: 17-26
total_order_values matches on a tuple of two references, a common way to branch on a pair. Two floats use total_cmp, which orders NaN deterministically; two integers use cmp. A mixed integer and float pair calls the Value compare method and falls back with unwrap_or: a NaN float sorts last or first depending on side, otherwise equal. Byte values compare directly. Everything else tries order_values, defined in the base crate, and when that returns None, falls back to comparing kind ranks.

```mermaid
flowchart LR
A[total_order_values] -->|same kind| B[direct compare]
A -->|mixed| C[order_values]
C -->|none| D[kind_rank]
```

## Rows by field and by order
Lines: 28-49
compare_by_field reads the field of each row through row_field and decides with a match on two booleans whether each is missing. Missing and null go last in both directions: a missing value is Greater than a present one regardless of direction, and only present pairs are reversed for descending. compare_rows chains a second comparison with then_with, a lazy closure that runs only on a tie, ordering by id ascending. That makes the order total and stable.

## Default order
Lines: 51-66
DEFAULT_ORDER_FIELD is the constant createdAt. default_row_order builds a RowOrder on it, ascending. effective_row_order takes a RowQuery by reference and returns its authored order cloned, or the default via unwrap_or_else with a function path, so no allocation happens when an order exists.

The sibling modules of row_query, such as run and the stores, re-export compare_rows, default_row_order and effective_row_order from the module root and apply them to every query page.

```mermaid
flowchart LR
A[RowQuery] -->|effective_row_order| B[RowOrder]
B --> C[compare_rows]
C --> D[ordered page]
```
