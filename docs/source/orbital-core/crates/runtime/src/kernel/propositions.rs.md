## What this file is for
Lines: 1-6
This file is the judge for @ensures. A transition can state propositions about its result, and after the transition fires this module evaluates them on one run, using the same evaluator the guards use. It imports serde for the two data types it defines and the std prelude for builds without std.

## PropositionObservation
Lines: 7-52
PropositionObservation is what a judge reads about one fired transition: whether it executed, whether an effect failed, the entity before and after, the payload, and an optional unobserved reason. It derives Debug, Clone, PartialEq, Serialize and Deserialize, with camelCase names on the wire, and defaults for payload and unobserved, and cfg_attr lines for TypeScript export in tests.

The associated function of_hop builds an observation from a ProcessEventResult, defined elsewhere. It marks the run failed when the hop has a failure message or any effect result has the Failed outcome, using any with a matches! macro; the entity rows come from the delivery entry, using Option combinators with a Null fallback through unwrap_or.

## PropositionVerdict
Lines: 54-67
PropositionVerdict is an enum with serde(tag = verdict) and kebab-case names. Held carries nothing, Broken carries the proposition that failed, and Inconclusive carries a reason. The doc comment says inconclusive is never a pass: a transition that did not complete, or a proposition that could not be evaluated, proves nothing.

```mermaid
stateDiagram-v2
[*] --> Held : all true
[*] --> Broken : one false
[*] --> Inconclusive : not fired or not evaluable
```

## judge_propositions
Lines: 68-123
judge_propositions takes a slice of expressions and an observation and returns a verdict. It checks the guards first: not executed, failed, or unobserved each return Inconclusive with a reason. Only then does it build a binding context in which the entity is the row after, the payload is the payload, and fromEntity is a local holding the row before. It makes an Evaluator and evaluates each proposition in order.

A match on the evaluator's Result has four outcomes. A true boolean continues, a false boolean returns Broken, any other value returns Inconclusive because a proposition is a comparison, and an error returns Inconclusive with the message. The code formats the proposition for messages with format_sexpr. Returning from inside a match arm in a loop gives an early exit with a value. If the loop ends, the answer is Held.

## Tests and use
Lines: 124-208
The tests build observations from JSON and use a spend rule that says the balance equals the balance before minus the amount. They check a held run, a broken run with the proposition returned, an unfired or failed run being inconclusive and never held, an unknown operator being inconclusive, and an unobserved row. The program_machine module, defined elsewhere, calls judge_propositions through judge_each_proposition to build the ensures part of a played step.
