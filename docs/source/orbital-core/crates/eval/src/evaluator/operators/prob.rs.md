## What this file is for
Lines: 1-62
This file implements the prob operators: sampling from distributions, rejection sampling inference, and sample statistics. The header explains the random stream. It is Mulberry32, the same generator the JavaScript evaluator used, so a prob/seed call makes a program replay the same numbers on both paths. The generator state lives in the evaluation context as ProbState, shared by every child context, so a sampling loop and a lambda body advance one stream. Without a seed the stream starts from the dispatch's one now stamp, so a dispatch replays identically and the pure evaluator takes no ask to the host. The file sits in the operators module of the eval crate.

Two helpers read arguments: number reads one value as a float, and numbers reads an array of numbers, collecting into a Result of Vec so the first non number stops it. standard_normal draws two uniform numbers from ctx.prob_next and applies the Box-Muller transform with libm::log and libm::cos. gamma_variate implements the Marsaglia and Tsang method. For a shape below one it calls itself with shape plus one and scales by a power of a uniform draw. For other shapes it loops: an inner loop draws until the transformed variable is positive, using a loop that breaks with a tuple value, then an acceptance test with two conditions returns the sample. A loop with break value is an expression in Rust.

## Operator macros and simple operators
Lines: 63-167
Two macro_rules macros define operators in one line. Each takes an identifier for the struct name, a literal operator name, an arity expression, and a closure like syntax pipe args comma ctx pipe followed by a block. The macro creates a unit struct and an impl of Operator or StrictOperator whose method takes the names given in the pattern, checks arity with require_arity, and runs the block. Macro hygiene normally hides local names from the macro body, but here the names are passed in by the caller as identifiers, so the block can use them.

Operators defined this way include ProbSeedOp, ProbFlipOp, ProbGaussianOp, ProbUniformOp, ProbBetaOp, built from two gamma variates, ProbCategoricalOp, which checks lengths and weights and walks the cumulative weights, ProbPoissonOp, which multiplies uniform draws until the product falls below e to the minus lambda, and ProbConditionOp, which marks the current sample rejected when its condition is false.

## Sampling and the model runner
Lines: 168-251
ProbSampleOp evaluates an expression n times. sampled takes a closure bound impl FnMut returning EvalResult, so the evaluate path can pass a closure that evaluates the expression and the apply_values path can pass one that calls site.invoke. whole_count from the array sibling validates n.

run_model runs one sample of a probabilistic model over a mutable context. It matches on the head of the expression. do runs each statement, set with a target starting with at entity dot writes into the sample's own copy of the entity, if and when pass their statements through, and anything else is evaluated. The match arms use guards such as "set" if rest.len() == 2. This is how a model can assign fields without affecting the outer entity.

```mermaid
flowchart LR
A[prob sample] --> B[sampled]
C[run model] --> D[do]
C --> E[set entity]
C --> F[if and when]
```

## Inference and statistics
Lines: 252-424
rejection_samples runs the model n times, each on a private child context with a copy of the entity. It saves the outer rejection flag with take_rejected, resets the flag per run, runs the model, skips the run if prob/condition rejected it or the evidence expression is false, and keeps the query result otherwise. At the end it restores the outer flag, so one inference does not disturb another.

ProbPosteriorOp returns the accepted samples and ProbInferOp returns an object with mean, variance, samples and the accept rate, failing if nothing was accepted. mean_of requires at least one sample. ProbExpectedValueOp and ProbVarianceOp are simple statistics. ProbHistogramOp computes bins with a fold for the minimum and maximum, clamps the bin index with min, and returns edges and counts. sorted sorts floats with partial_cmp, treating incomparable values as equal. ProbPercentileOp and ProbCredibleIntervalOp interpolate or pick quantiles from the sorted samples.

```mermaid
sequenceDiagram
participant I as ProbInferOp
participant R as rejection samples
participant M as run model
I->>R: model query evidence n
R->>M: sample context
M-->>R: draws
R-->>I: accepted and n
```

## Tests and how the crate uses the file
Lines: 425-614
The tests load a shared JSON fixture of vectors with include_str!, and a Vector struct derived from serde::Deserialize, where the error field has a default through the serde default attribute. One test runs every vector and compares numbers with a relative tolerance in a recursive function same, so the Rust results match the JavaScript evaluator. Other tests check that an unseeded pure evaluation fails naming prob/seed, that a dispatch entropy source seeds an unseeded stream once and a seed overrides it, that a non prob call is untouched, and that empty statistics and mismatched weights are refused.

The operator kind enum in the sibling kind module lists each prob struct, and its draws_entropy method names them. The context methods prob_next, prob_seed, prob and set_prob_entropy are defined elsewhere in the evaluator's context module.
