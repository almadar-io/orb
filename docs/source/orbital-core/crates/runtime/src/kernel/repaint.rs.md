## What this file is for
Lines: 1-5
This file is the kernel's render bookkeeping. It covers three things: a state's render effects, recording what was painted, and repainting traits whose data has changed. All the code is in an impl block on RuntimeKernel, with use super::* bringing in kernel names such as BindingContext, EffectResult and TraitDefinition.

## Resolving render effects
Lines: 5-48
get_state_render_effects returns the render-ui effects for a state, so UI can show when no transition happened. It gets the unresolved sources from state_render_sources, which may fail and is propagated with the question mark, and maps each slot and content pair through resolve_effect_result wrapped in EffectResult::executed. The unused entity parameter starts with an underscore, which tells the compiler it is deliberately unused.

resolve_render_result takes a result by value as mut, and matches a mutable reference to its effect with if let. If the effect is a RenderUi it resolves the slot, then under a write lock on the render store it shares source with the previous render and sets a map memo on a cloned context, so a slot resolves under what it kept from its last render (EXEC-RENDER-9). std::mem::take swaps out the content leaving a default in its place, which lets the code move out of a borrowed field. The inner block limits how long the lock is held.

## Recording renders
Lines: 50-85
record_renders keeps a trait's just-run render-ui effects, both unresolved sources and resolved effects, so rerender_stale can repaint them later when the entity they read changes. It returns early with no sources, flushes row writes, shares each new content with the previous one under a read lock, and then pairs the sources with the resolved effects. zip walks two iterators together, and the filter_map picks only RenderUi effects. The final record call stores the tuples in the store under a write lock.

```mermaid
flowchart LR
A[render-ui effect] --> B[resolve_render_result]
B --> C[record_renders]
C --> D[render store]
D --> E[rerender_stale]
```

## rerender_stale
Lines: 87-182
rerender_stale returns a Vec of Rerender values. Only a client-role kernel, or a kernel running client traits for a browser, repaints, so otherwise it returns empty. It flushes row writes, takes the set of entity types written, reads the session user, and asks the render store for stale traits with four closures: one decides whether the client owns the entity, using is_none_or on an Option; one checks whether the entity has moved since it was last seen and returns the current entity value if so; and two builders make the binding context with the user and config.

The movement check builds a Seen value from frame versions, an epoch and the row, then compares with the one stored under a write lock and replaces it. Using a plain match with side effects keeps the update and the comparison together. The result is mapped into Rerender values with the state name, entity view, which slots had rows change, the effects to repaint and any faults.

## Seen
Lines: 184-202
Seen is a crate-visible struct holding the frame version, the trait's own frame version, the epoch and an optional Arc of the row. Its same method compares them: rows are equal when both are absent or when both Arcs point to the same allocation, checked with Arc::ptr_eq, which is cheaper than comparing contents. The kernel's dispatch code, defined elsewhere, calls rerender_stale and record_renders after a step.
