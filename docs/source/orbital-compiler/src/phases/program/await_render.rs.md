## What this file is for
Lines: 1-34
When a server-backed trait waits for a round trip, an empty slot can show a skeleton shaped like what the server will render. This file computes that shape once, from the resolved schema, and attaches it to both execution paths: the printed resolve output the runtime reads, and the OIR the shells generate from. It is never saved in a registry orb file.

The module comment gives the rule. For a transition from one state to another, each server-run effect with an emit success route leads to the same trait's arms on that event from the new state, and to the arms of listeners that listen to the qualified event. The render-ui effects in those arms fold into a skeleton tree. A slot the transition renders itself is excluded, and when candidates for one trait and slot disagree, that slot gets no prediction. The comment says it never guesses.

The type alias AwaitRenderMap is a HashMap keyed by a trait name and a transition index. The imports bring in schema types, the pattern registry's get_props_schema and the skeleton types from the base IR.

## Predicting renders
Lines: 35-129
predict_await_renders first collects references to every inline trait with filter_map and a match, using the double dereference to turn an Arc box into a plain reference. It then builds a Residence from the entities, which tells the next step whether data effects run on a server or in the browser. A chain of once and flatten builds one iterator over the main and auxiliary entities.

For each trait and each transition it finds the success event names of server effects, skipping transitions with none. It records the slots that transition renders itself, and then fills a BTreeMap of candidates keyed by trait name and slot. For each success event it looks at arms of the same trait that start from the transition's target state, and then at each listener that listens to the event, using its trigger name when one is given. The collect helper adds candidates.

At the end, a filter_map keeps a slot only if all its candidate shapes are equal, using the question mark on Options inside the closure and then_some to build the result. This is where disagreement means no prediction.

```mermaid
flowchart LR
A[Server effect] --> B[Success event]
B --> C[Own arms]
B --> D[Listener arms]
C --> E[Candidates]
D --> E
```

## Helpers that read effects
Lines: 130-244
collect folds the render targets of an effect list into candidates, skipping slots the same trait renders itself. listens_to matches a listen source of the form Trait.EVENT or Orbital.Trait.EVENT. from_matches handles the StringOrArray enum, where a single star matches any state.

op returns the operator name of an array expression. server_success_events walks each effect with a closure passed as a mutable dyn FnMut reference. It asks effect_site in the base crate whether the operator runs on the server, given the residence, and collects the success names of option objects, without duplicates. emit_success reads emit and success out of an options object, using the question mark on an Option inside a function that returns Option.

render_targets collects render-ui slots and their tree objects. walk is a recursive visitor with an explicit lifetime parameter, so the visited references live as long as the original expression. It does not descend into render-ui, since its tree is not a list of effects.

## Folding a tree into a skeleton
Lines: 245-358
fold turns a render tree into an optional SkeletonNode. A declared skeleton prop wins, and the string none removes the element. Otherwise children fold into a stack, or into the single child when only one remains. With no children the pattern's registry default is used, read through get_props_schema from the pattern registry module.

shape_from_spec accepts either a variant name or an object with a variant and optional rows, columns and fields. declared_spec resolves an at-config-dot-knob string to the knob's default, with the config passed along. is_variant checks the SKELETON_VARIANTS list. count reads a literal number of at least one or a config default. shape_from_json converts a registry default, which is JSON, into a node.

```mermaid
stateDiagram-v2
[*] --> Declared : skeleton prop
[*] --> Children : container
[*] --> Default : registry default
Declared --> [*]
Children --> [*]
Default --> [*]
```

## Writing predictions into trees
Lines: 359-472
AwaitRenderTree is a trait with four methods: child_mut, name, elements_mut and insert_await_render. It requires Sized. It abstracts over two tree types, so one function can write predictions into a serde_json Value or into the core Value. Two impl blocks supply them, the JSON one using serde_json's accessors, and the core one matching on its Object and Array variants and sorting keys after insertion.

attach_await_renders is generic over T bounded by AwaitRenderTree. It walks orbitals, traits, state machine and transitions through the trait's methods, and adds an awaitRender entry to each predicted transition. Its let-else statements leave early when a part is missing. set_await_renders does the same on the typed schema, using Arc::make_mut to edit a shared trait and setting the await_render field.

## Tests and use
Lines: 473-767
The tests build small schemas from JSON. They check that the printed tree and the typed schema agree, that a core Value and a JSON tree gain the same entry, and that a fetch success arm predicts its slot. They also check that a browser-stored entity predicts nothing, that containers become stacks with config row counts, that non-spec values do not hide a subtree, that unknown variants give no shape, that none and locally rendered slots are excluded, that listeners across the listens graph get their own prediction, and that disagreeing candidates are never guessed.

The lazy module calls attach_await_renders when it prints resolved output, and the OIR resolver uses the prediction map. The latter is defined elsewhere.
