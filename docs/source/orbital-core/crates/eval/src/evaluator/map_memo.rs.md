## What this file is for
Lines: 1-69
This file is a cache for array/map during rendering, under rule EXEC-RENDER-9. The render store owns one MapMemo per render slot and hands it to evaluation through the binding context. When a slot renders again, a map runs its callback only for the elements that changed and answers the others from what it kept. The module comment states when a result may be kept: the callback must be written in place, and every operator in it must be declared pure or readsLocale in the operator table. A kept result is answered again only for the same element, meaning the same allocation, at the same place when the callback names the index, while every binding the callback reads outside its own parameters still holds what it held, and under the same locale for a locale reader.

SharedMapMemo is a type alias for an Arc of a Mutex of MapMemo, so the store and the context both hold it. MapMemo holds a render counter, a map of calls keyed by an address, a map of sites, a count of opaque applications and two counters, reused and computed. The keys use usize addresses taken from shared allocations, so identity means the same allocation and not equal content. SiteKey is a tuple type alias of an allocation address and the callback parameter names.

Call, Site, Reads and KeptResult are private structs. Several hold a field starting with an underscore, such as _source, _body and _element, which keeps the original allocation alive. The comment says this makes sure the address used as a key stays this one: if the memory were freed and reused, a new object could land at the same address and be taken for the old one.

```mermaid
classDiagram
MapMemo --> Call : calls
MapMemo --> Site : sites
Site --> Reads : reads
Site --> KeptResult : kept
```

## MapMemo methods and the read analysis
Lines: 71-158
begin starts a render: it adds one to the render counter and removes calls and sites that were not asked for in the render before. retain keeps entries for which a closure returns true. counts returns the reused and computed counters. expression looks up the expression an operator call was read into, updating its render stamp, and keep_expression stores one. applied_a_lambda_value bumps the opaque counter, which tells a callback that a lambda value was applied, so its body is not the one read at the site. The crate-visible methods are called from resolve.rs and the array operators.

allocation and element_allocation return the address of an array or object, using Shared::as_ptr, or None for scalars. A scalar has no allocation identity, so scalars are never kept.

reads decides what a callback body reads besides its parameters. It has a nested function walk, which returns Option of unit and uses the question mark so a single None aborts the whole walk. For a string beginning with an at sign it takes the root and records the token unless it is a parameter. For an array whose head is a registered operator it looks the operator up in the language registry and returns None, meaning not reusable, unless it is declared pure or reads_locale, and it remembers whether any locale reader was seen with the or-assign operator. Then it recurses into items and object values. The whole function returns None when the body has an impure operator.

## Kept: one call's use of the memo
Lines: 160-250
Kept holds a shared reference to the memo with a lifetime a, a site key, the version at the time it opened, whether the callback takes an index, a list of results made during this call and two counters. open takes the memo, the callback and the context and returns Option of Kept. It returns None for a callback that is not a literal, using let-else on the enum Callback, for a context holding a linear local, for a body with no allocation, or for a site that is not reusable. It locks the memo, finds or creates the site with entry and or_insert_with, and clones the Arc of Reads. It resolves each token the callback reads in the current context and compares them with the previous ones with equals_sharing. If any changed, or the locale stamp changed, it clears the kept results and bumps the version. It then drops the lock explicitly with drop(held) before building the Kept, so the lock is not held while the callback runs.

answer returns the callback's value for one element. It takes the lock, looks for a kept result under the element's address and the same version, and checks the index if the callback uses one. If found, it counts a reuse and returns it. Otherwise it applies the callback with the item and the index and counts a computation. It records the new result only if no lambda value was applied meanwhile, comparing the opaque counter before and after.

Drop for Kept is the destructor. When the Kept goes out of scope, it adds its counters to the memo and moves its made results into the site, if the version still matches. Putting the write-back in Drop means every path out of the operator, including an early return on error, still saves what it did, and an operator that stops early, like find, only computes what it asked for.

```mermaid
sequenceDiagram
participant O as array/map
participant K as Kept
participant M as MapMemo
O->>K: open
K->>M: lock and compare
O->>K: answer element
K->>O: kept or computed
O->>K: drop
K->>M: store results
```

## How the crate uses it
Lines: 252-261
The Drop implementation is the last item. The context in context.rs holds the SharedMapMemo and the Callback type comes from the operators array module, defined elsewhere. The render store, the owner of each memo, is also defined elsewhere, and this file does not show how it creates one.
