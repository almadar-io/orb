## What this file is for
Lines: 1-34
This file turns a program into the proof obligations of its propositions. It is a child of the obligations module in the proof directory of the eval crate and imports the parent's names with use super::*. It holds the view of the program the prover needs, which is a list of traits, a list of entities and a list of steps, and the methods that build an Obligation for each kind of proposition.

Known holds two closures behind references: rows returns the row invariants known for an entity, and states returns the state conditions known for a trait and state. The type &'a dyn Fn(&str) -> Vec<SExpression> is a trait object, a borrowed closure whose concrete type is hidden. The lifetime a ties the borrow to the data that owns the closures.

Program holds a reference to the schema and vectors of references to trait and entity definitions, so building a Program copies no definitions. Step describes one transition or tick: the site text, the optional event, the source states, an optional target state, an optional guard, the effects and the ensures. The lifetime parameter makes a Step borrow from the trait it was built from.

## Building the program view
Lines: 34-143
steps creates a Step for every transition and every tick of a trait. For a transition the site text is formatted from the trait name, states and event. For a tick, the source states are those named in applies_to, or every state when none is named, and the target is None because a tick leaves the state as it is. The signature returns Vec<Step<'_>>, where the elided lifetime ties the result to the input.

Program::new walks all orbitals that are not specs and collects the inline traits and entities, using the expression &**td to turn a boxed value into a plain reference. entity looks an entity up by name with iter, copied and find. payload_fields finds the payload schema of an event as a slice, using a named lifetime t to say the returned slice lives as long as the trait. base_vars builds the table of variables an obligation may read: entity fields, payload fields typed through payload_sort, and the identity entity's fields under user.

```mermaid
classDiagram
class Program
class Step
class Known
Program --> Step : steps
Program --> Known : uses
```

## Row obligations
Lines: 145-349
row_obligations is the largest method. A row invariant is owed at every write of the entity. For an entity with the Runtime persistence it hands over to runtime_own_obligations. Otherwise, for each trait and each step that may write the entity, it runs the effects symbolically with run and gets paths. A failure to explore becomes an unbuildable obligation through a match on the Result.

For each path, writes to the entity are taken, and writes to an unknown target are treated as possible writes to this entity. For each write it builds variables, assumptions from the guard and the branch conditions, and a closure new_field that gives the value a field takes after the write, depending on the Data variant. For a create or upsert it builds an Obligation whose goal is the invariant with every field replaced by its created value, using subst_record. For an update or upsert, it adds the old row's invariants as assumptions, because the old row satisfied them, and builds the goal over the updated fields. Each Obligation goes through configured, so config knobs are folded in.

The code uses nested closures that capture local variables, iterator chains with chain and cloned, and matches over a tuple of an option and an expression.

```mermaid
flowchart LR
A[proposition] --> B[each step]
B --> C[run effects]
C --> D[each write]
D --> E[create goal]
D --> F[update goal]
```

## Runtime entities and state obligations
Lines: 351-518
runtime_own_obligations handles an entity owned by the kernel. Its invariant is owed only by the set effects its own traits make, starting from a state where all its invariants hold, as the comment says with EXEC-INVARIANT-1.

state_obligations builds obligations for a state invariant. A step matters if it lands in the state, or is a tick that can run in it. The starts list holds possible starting assumptions: the invariant itself when the step starts inside the state, and the other states' known conditions when it comes from outside. That is induction: each condition is proved on entry, so it can be assumed afterwards. A bool in each tuple records whether the start is inside the state. For each path, frame_after computes the entity after the effects, the goal is the invariant read over that frame, and one Obligation is pushed per start, with a label when there are several. If the state is initial, it also calls initial_obligations, and it always calls foreign_obligations.

## Transitions, mount and foreign writes
Lines: 520-740
transition_obligations builds the ensures obligations of one transition. It filters the steps to the matching event, target and source. If an arm declares the ensures itself, only that arm is bound; a spec transition binds every arm. The goal reads the entity after the effects, with the fromEntity root rewritten to the entity before them. The source state's holds are added as assumptions.

initial_obligations creates two obligations: the invariant over the entity defaults when mounted, and the invariant over a stored row, assuming the row invariants of that entity, unless the entity is Runtime.

foreign_obligations covers other traits whose writes can change this trait's entity while it sits in the state. It skips steps that cannot write the entity or the shared frame, runs the effects, and builds a changed map of fields to their renamed values, with unresolved values when the write is unknown. The retain call drops old entity variables so the two traits' frames are not mixed. The obligation is always marked inexact, since which row each trait shows is not modeled.

## Frame after a path
Lines: 743-796
frame_after returns a map from field to value over the starting state. It starts with the frame from the path, adds unresolved values for every field after a write to an unknown target, and then adds fields from updates or upserts of the trait's own row. If the trait also sets a field elsewhere, the frame might shadow the row, so it records a note and uses an unresolved value. The notes are collected in a mutable vector passed by reference, which is how the caller learns why an obligation is inexact. The Program type and these steps are used by the obligations function in the parent file.
