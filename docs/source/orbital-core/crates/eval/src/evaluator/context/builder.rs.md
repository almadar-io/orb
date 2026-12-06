## What this file is for
Lines: 1-15
This file holds BindingContextBuilder, a small helper for assembling a BindingContext one field at a time. It is a child module of the context module, so it starts with use super::star and gets BindingContext, SharedEntity, Arc, HashMap and Value from there. The context module re-exports the builder, so callers reach it as evaluator::BindingContextBuilder.

The builder is a struct with one field, a BindingContext, marked pub(super), which makes it visible to the parent module only. It derives Debug and Default, so the builder starts from an empty context. new calls the default. This is the builder pattern: a type that collects settings and ends with a build call that produces the final value.

## The chained setters
Lines: 16-80
Each setter takes self by value, marked mut, changes one field of the inner context and returns self. Taking ownership means a chain like builder.now(1.0).entity(value).payload(data) moves the same builder from call to call without copying it, and the compiler stops a half-built builder from being used twice.

now stores an optional timestamp. entity wraps a Value in SharedEntity::whole. payload, state, config, user, current_theme, pages and locale each wrap a Value in a new Arc, matching the Arc fields on the context. messages wraps a HashMap in an Arc, while messages_shared takes an Arc already built, and its doc says the catalog is shared and never copied into the step. catalogs takes an Arc of a map of locale to catalog. local calls set_local on the inner context, a method defined in context.rs.

These setters write fields that are private to the context module. A child module may touch its parent's private fields, which is why the builder works without public fields on the context.

```mermaid
flowchart LR
A[new] --> B[now]
B --> C[entity]
C --> D[payload]
D --> E[more setters]
E --> F[build]
```

## build and how the crate uses it
Lines: 82-85
build takes self by value and returns the finished BindingContext, ending the chain. The context then goes to the evaluator. The builder only sets the fields it lists; others, such as the kernel memory and the sealed boundary, are set with the set_ methods on the context itself, defined in context.rs.

Callers elsewhere in the crate, and in the kernel, use the builder when a step starts and they know every binding up front. Code that changes a context after it exists uses the set_ methods instead. The calling code is defined elsewhere and is not shown here.
