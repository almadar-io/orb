## What this file is for
Lines: 1-69
This file is the unit test module for the proof directory of the eval crate. It is declared in the parent proof module as mod tests behind cfg(test), so it compiles only when running tests, and it reaches the parent's names through use super::*. It imports from_json_value to build programs from JSON, Arc for shared trait definitions, and serde_json::json together with the type alias J for a JSON value.

The tests drive the prover end to end. They build a small program from JSON, call prove, and check the Verdict of each finding. The fixture function program_with builds one orbital with an entity named Order that has fields id, total, paid, an intrinsic note and an enum status, plus a trait named Checkout linked to Order with the transitions, ticks and expects the test supplies. Small helpers wrap it: row_invariant and state_holds build strict spec expectations, verdicts maps findings to site and verdict pairs, and only asserts that there is exactly one finding and returns its verdict.

## Row invariants on writes
Lines: 71-239
The first tests check that a program with no propositions owes nothing, and that required and nullable payload fields decide whether a non-null invariant is proved. A loop over a table of tuples runs four cases, and the wire JSON is edited in place through index syntax before it is deserialized again. Another test shows that presence is different from a null value, by using the object/has operator.

Then come the core cases for creates and updates. A create guarded by a non-negative check is proved, and the control without the guard is violated with a counterexample whose payload total is negative. A violation carries a reason that names the proposition and counts the conditions that reached the site. An own-row update is proved from the old row and its guard. An upsert owes both cases and a delete owes nothing. A batched create is checked like a single one. An intrinsic field is never stored. In these tests a pattern like let Verdict::Violated { counterexample, .. } = ... else { panic!() } both asserts the variant and extracts its fields.

```mermaid
flowchart LR
A[program helper] --> B[prove]
B --> C[Finding list]
C --> D[only or verdicts]
D --> E[assert]
```

## State invariants, clock and lengths
Lines: 241-426
An undecidable atom such as math/floor gives Unproved and the reason names it. State invariants are tested as they follow set effects into the state, and as a transition out of a state may assume that state's own proposition, which is induction. A guard the prover cannot model must never make a false goal proved. max, min and nested ifs are proved only when exact, with a tick that drains a value and controls where the floor is missing or an operand is nullable.

The clock tests check that time/now and now are positive numbers, while now minus five is not proved. Length tests check that array length, string length and count are non-negative, so a plain length is proved non-negative, while one less than a length is not. A merge test shows that a payload merged with literal keys takes the literal's keys over the record's values.

## Branches, ticks, defaults and config
Lines: 428-751
A branching effect is split per branch, giving two findings, one of which is violated unless a guard excludes the bad branch. A tick that applies in a state must preserve it. An initial state owes its entity defaults. G-ORBITAL-CORE-019 is tested: a set from an optional binding stores its value or null. Several tests check equalities and pre-state reads, where an entity read inside a set is the old value and a later set reads the earlier one.

The configured helper edits the trait's config through Arc::make_mut, which clones the shared definition only when it is not unique, so the test can mutate it. The tests show a config knob is a constant for the run, a count gated by a flag is proved per flag, a knob bound at run time is Unproved, and an unset knob reads null. Batch tests show that a built batch that never writes the entity owes it nothing, while one the prover cannot follow may write any row of the declared shape.

## Foreign writes and config targets
Lines: 754-842
another_traits_write_is_unproved_not_violated pushes a second trait named Refund onto the orbital and checks that a write from another trait gives an Unproved finding with a possible counterexample. The test builds that trait from JSON and wraps it in TraitReference::Inline with Arc::new.

a_config_bound_target_is_resolved_and_an_unknown_one_is_unproved checks the target_entity logic: a config knob that names Order is resolved and violated, a knob bound to another config read is treated as a write to a run-time chosen target, and a resolved target that is another entity owes nothing.

## Soundness against the evaluator
Lines: 844-900
every_proved_implication_holds_in_the_evaluator is a randomized soundness test. It declares typed variables, including nullable ones, and a table of assumption and goal pairs written as JSON. For each pair it translates the assumption as truthy and the goal as falsy, and asserts that decide returns Unsat, so the implication is proved.

## Random models and ensures
Lines: 901-1056
The second half of the soundness test uses a small linear congruential generator, written with wrapping_mul and wrapping_add on a u64 seed, held in a closure that mutates the seed. For each case it draws 2000 random assignments from small tables of numbers, strings and booleans, including nulls where allowed, and asserts that confirm::confirms is false for every one. A proved implication must never fail in the real evaluator on any ground value.

of_kind filters findings by whether they are transition propositions, and pay builds a PAY transition with effects, ensures and an optional guard. The tests then cover ensures. An ensures that relates the new row to the old one through the fromEntity root is proved. An off-by-one write is violated. A nullable ensures is proved by a presence guard and refuted only by present values, since an ordering over a null raises.

## Stamped terms and effects of ensures
Lines: 1058-1355
restated builds a transition that sets a field and then states an ensures about it. Tests show that restating the same time/add term the transition set is proved, a different term is not, and a term that draws randomness is never proved, which ties to the draws_entropy flag on operators in the evaluator. An ensures not carried by a transition owes nothing, and a set in one branch proves the restatement only on that branch. An opaque write leaves the ensures Unproved. An own-row update is what the ensures reads. The ensures assumes the guard and the source state's holds. A spec ensures and an identical body ensures owe one obligation.

## Arm identity, config folding and determinism
Lines: 1356-1535
G-ORB-535 is covered by two tests: an arm's own ensures binds that arm and not a sibling that shares the event, while a spec-level ensures still binds every arm. A closed call that a call site folded into a default, such as a greater-than of two numbers, is folded instead of unresolved, while a default bound to a viewer stays Unproved.

a_verdict_is_a_pure_function_of_the_program checks that the same program, even with transitions in reverse order, gives the same sorted list of verdict texts. The ticketer test shows that one expiry ensures gets one verdict whatever surrounds it, repeated and with decoy transitions before and after. The prove report tests check that a violated row proposition is printed as JSON with its kind, entity, expression and counterexample, that the report decodes back to the same value, and that a proved proposition is no finding.

## Path limits, runtime entities and config-only goals
Lines: 1536-1713
with_heavy_trait adds a trait with seven if effects, which gives 128 paths, more than the cap. Tests check that such a transition never makes an invariant unprovable if it cannot write the entity, and stays Unproved with an effect paths reason if it can, including when the target is not statically known.

EXEC-INVARIANT-1 tests show that persists into an entity with Runtime persistence owe its invariant nothing, whether static, mapped, dynamic or batched, from the entity's own trait or a foreign one, with a persistent control for each. A runtime entity's own set still owes its invariant. The tool-names tests show that a proposition reading only config is decided by the evaluator over the folded config, so an empty array is vacuously true and long names violate, while a proposition that also reads another binding keeps the solver path. The last test checks that an unconfirmed model names calls known only by their sign, such as a string length. Everything here exercises the prove function and the types defined in the parent module and its siblings.
