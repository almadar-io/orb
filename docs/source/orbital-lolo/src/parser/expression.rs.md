## What this file is for
Lines: 1-7

This file adds the expression parsing methods to the .lolo Parser: parenthesized s-expressions, the match sugar, lambda and let forms, object and array literals, inline trait references, boolean slots and durations. It is part of the parser module of orbital-lolo, and the Parser type, token kinds and span helpers come from the parent module through use super::star. The only other import is from_json_value, used to turn a type annotation into an s-expression.

Everything produced here is an SExpression from core, an enum of strings, numbers, booleans, null, arrays and objects. A call is an array whose first item is the operator string.

## Parsing a call form
Lines: 8-247

parse_sexpr consumes an opening parenthesis and records the expression span. An empty pair gives an empty array. The head is an identifier made canonical through the language pack with canon_head, the equals token, or an error: the code names the common mistake of writing a transition arrow inside parentheses. The head string decides what follows.

match is handled by its own method. For let, bindings are parsed first and a new scope is pushed on binding_scopes; for fn, parse_lambda_params does the same. Per-head limits, loop_arg_max, say how many more arguments the loop may read; the later TooManyArgs error uses them. The depth counters for quote and quasiquote are adjusted and restored with a saved outer value, which shows save and restore of parser state around a recursive call.

The argument loop reads until a closing parenthesis, reports an unclosed delimiter at end of file or at a stray brace, and parses each argument inside with_trail_seg, which takes a closure so the source-map path segment is pushed and popped around it. After the loop, set gets arity checks, quote and quasiquote are encoded by functions from core, fetch filters are checked, and persist action words are made canonical. The result is built from the item vector with into.

```mermaid
flowchart LR
A[parse_sexpr] --> B[parse_expr_match]
A --> C[parse_let_bindings]
A --> D[parse_lambda_params]
A --> E[parse_sexpr_or_value]
E --> A
```

## Match, lambdas and let bindings
Lines: 248-493

parse_expr_match parses an expression-level match. The scrutinee must pass is_pure_match_scrutinee, passed a closure that asks whether a name is lexically bound. Each arm is a parenthesized pair: a pattern from parse_match_pattern and a value. A wildcard is not counted, and a match needs at least one other arm. The result is an ordinary array headed by match, so the generic tree walkers need no new case; only the desugar step later gives it meaning.

paren_param_count peeks ahead in the token buffer, using fill_all and an index, to decide whether a parenthesized list is a parameter list followed by a body. parse_lambda_params handles three surface forms: parenthesized, bracketed, and flat identifiers. In the flat form the trailing identifier before the closing parenthesis is the body, not a parameter. A bare identifier that names a bound variable raises BareBindingReference.

parse_let_bindings reads pairs of name and value, with an optional colon and type annotation. A name enters scope only after its value is parsed, since let is sequential. An annotation is stored as a third element by serializing the TypeExpr through serde_json and from_json_value.

## Values and atoms
Lines: 494-630

parse_sexpr_or_value is the central dispatcher. It takes two parser flags with std::mem::take, which moves a value out and leaves its default, so each flag applies to one value only. A match on a cloned token kind picks the rule: a call, an object literal, an array literal, a string, a number, a boolean, null, a sigil, a payload sigil, an identifier, or a dot.

A quoted string that looks like a binding is rejected unless it is inside a quote template. A payload sigil glued to a word, like nil?x, is rejected. For an identifier the code tries, in order, a trait value literal, a dotted event reference, a native-language literal word, the bare binding check, and finally a plain atom, where now and state become bindings. A match with a guard arm on an underscore pattern, _ if literal_key, shows a match used as a chain of conditions.

## Inline trait references and literals
Lines: 631-875

parse_inline_trait_ref handles the sugar @(Alias.traits.Upstream { ... }). It parses the dotted reference, an optional arrow with a linked entity, and a body. Payload references in config defaults are tagged for the call site. It then pushes a synthetic Trait onto pending_inline_traits, with a generated name, and returns the string @trait.Name in its place. The orbital parser, defined elsewhere, appends the pending traits at its end.

parse_object_literal reads keys that are identifiers or strings, sets a flag when the key is type so the next value may be a pattern name, and inserts into an SObject. parse_boolean_slot and check_boolean_slot reject a list where a boolean is expected, recursing through and, or and not with try_for_each. parse_array_literal marks arrays that could be mistaken for calls with a list head, unless inside a template. parse_array_items reads the elements. parse_duration_ms reads an integer and a suffix of ms, s, m, h or d, then calls duration_to_ms.

## Free functions
Lines: 876-953

is_pure_match_scrutinee takes a closure bound as impl Fn(&str) -> bool, a generic argument constrained by a trait bound, so any closure of that shape works. It accepts entity, payload and config bindings, bound names and literals, and refuses arrays and objects.

lower_self_sigil returns a sigil name unchanged and maps the empty name to entity. declares_key_position consults the installed operator table through try_get_operator and a Signature, with a nested helper function names_key that recurses through unions. reads_as_dropped_namespace detects a list whose head is a bare operator basename with a nested call inside.

```mermaid
flowchart LR
A[declares_key_position] --> B[try_get_operator]
A --> C[names_key]
D[reads_as_dropped_namespace] --> E[names_operator_basename]
```

## How the crate uses it
Lines: 953-953

Other parser files call these methods constantly: the entity parser reads defaults, policies and instances with parse_sexpr_or_value and parse_boolean_slot, and the trait, page and JSX parsers do the same. The Parser struct that owns binding_scopes, template_depth and the other state is defined in mod.rs.
