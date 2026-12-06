## What this file is for
Lines: 1-23

This file holds the fetch effect of the executor and its failure helpers. It is a child module of the executor and adds methods to EffectExecutor in an impl block. A fetch effect asks the kernel to read rows of an entity, optionally by id, filter, order, page, or nearest search, and to hand the result back as an EffectResult.

fetch_failed is a small associated function with no self, which builds a failed EffectResult from the effect and an error text. A comment on it says the fetch handler reports a refusal only as a message, so the failure carries no code except the not-found code for a miss by id. An attribute above it silences a clippy lint about many arguments, though the function takes two; the attribute is a leftover that sits above the doc comment.

log_store_failure decides how to log an error. It checks whether the persistence handler or the fetch handler says the step is suspended on host I/O. A suspended step means no answer has arrived yet, which is not a failure, so it logs at debug level. Otherwise it logs an error. The checks use Option::as_ref and is_some_and with a closure.

## do_fetch, building the effect and resolving arguments
Lines: 24-82

do_fetch takes many arguments: the entity type and optional id, filter, limit, offset, order, include list, delivery mode, total mode, nearest search and a binding context. It first rebuilds the Effect::Fetch value from its arguments, cloning each optional value, so that the result can carry the effect it answers. The expression for total uses then_some on a comparison, a way to turn a bool into an Option.

counted is a local closure that returns the total only when the total mode is exact. Then, if a fetch handler exists, the function resolves each argument. It calls resolve_nearest, resolve_fetch_id, resolve_limit, resolve_page_option and resolve_order_spec, all defined in the bindings module. Each returns a Result with a String error, and a failure is logged and turned into a failed result with an early return. The chain of and_then lets the three id, limit and offset calls run in order and stop at the first error.

## The two delivery paths
Lines: 83-155

The filter is lowered from the object form and its entity references are interpolated against the issuing trait's context, through helper functions defined in the sibling files. When the delivery mode is Ids, the fetch must be a plain collection fetch with no id or include list, or it fails. It then calls fetch_row_set, and a success becomes executed_row_set carrying a reference with ids and a total. A store error is logged through log_store_failure and becomes a failed result.

Otherwise the function calls fetch_ordered on the handler. A match handles three outcomes. An Ok page with no rows when an id was asked is a failure with the not-found code, which covers an absent row and a row the read policy refused alike. Any other Ok page destructures into its rows and total with a struct pattern and becomes executed_fetch with the rows as an array. An error is logged and failed. When no fetch handler is configured at all, the result is a noop with a message.

```mermaid
flowchart LR
A[do_fetch] --> B[resolve arguments]
B --> C{deliver ids}
C -->|yes| D[fetch_row_set]
C -->|no| E[fetch_ordered]
D --> F[EffectResult]
E --> F
```

## How the crate uses it
Lines: 156-156

The run module of the executor calls do_fetch when it meets a fetch effect, and the server and tests supply the handler that does the reading. The FetchHandler trait and FetchPage type are defined in the parent file, and the argument resolvers are in the bindings module.
