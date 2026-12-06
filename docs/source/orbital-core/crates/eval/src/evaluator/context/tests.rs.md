## What this file is for
Lines: 1-80
This is the test module of the binding context, declared under cfg(test) at the end of context.rs. It imports from_json_str and everything from the parent through use super::star. It tests the resolve methods from resolve.rs, the builder from builder.rs and the child contexts from context.rs, with plain functions marked as tests that assert and panic on failure.

Helper functions build values. sample_payload creates a payload object with a nested data object holding an email, a name and a number, using ValueMap::default and insert, then wraps maps with Value::object. A first test checks that a render binding to a missing field of a held root resolves to null, and a control test checks that a root the kernel has not populated, like pages or current theme, stays as its token text. The word control in test names marks a test that shows the rule does not apply in a nearby case.

untranslatable builds an array holding only the math/abs operator, with no argument, which is an operator call that fails. A ledger code and a ruling date in a comment name the rule: an operator call in an effect argument that fails is a failure and never data. Three tests check this. The checked resolution returns an error. A working plus call resolves under the checked resolution to 3. An edge test shows the unchecked resolution keeps the failing call as it was. That is why both a checked and an unchecked form exist.

## Basic resolution
Lines: 81-200
Tests check a simple binding, a nested path and a user binding. A longer test, test_resolve_value_every_root, builds an object whose values are binding strings and checks that the canonical value resolver replaces each one: a payload object, an entity field and a config knob. A missing field reads null and a plain string is unchanged. A retired alias, currentUser, now resolves to None, and the comment says why: it worked in one runtime and not another, so it was removed in favour of one user binding.

Another test resolves an i18n/t translate call against the context's locale and catalog, built with the builder's locale and messages setters, with an Arabic message and a parameter filled from the entity. A control checks that other operators, such as str/concat, still evaluate inside resolve_value.

```mermaid
flowchart LR
A[Builder] --> B[BindingContext]
B --> C[resolve]
B --> D[resolve_value]
D --> E[Assertion]
```

## Forwarding, data and cycles
Lines: 196-500
A test about a config default forwarding to a binding checks two hops: the config knob theme holds the text at-currentTheme, and resolving at-config.theme must give the current theme value. The comment names the gap where the theme arrived as literal text. Another test says runtime data is never evaluated as code: a payload array whose head is the word list, an entity value shaped like an if form, and a payload string that looks like a binding all stay as the caller's data. The control test shows that config-held operator forms and operator forms written in the program still evaluate. That pair pins the line between authored structure and runtime data in resolve_value_guarded.

Cycle tests check that a config knob forwarding to itself stays literal and does not loop forever, that a runtime value containing its own binding token terminates, and that a mutual cycle terminates while the same token in sibling positions still resolves. A regression comment names a stack overflow in a multi-party-transaction behavior. Embedded-binding tests check interpolation, typed pure bindings, a missing token left literal and trait tokens passing through.

Then come tests for resolve with now, which must be an ISO instant 24 characters long ending in Z, for local bindings, for child contexts, and for nonexistent paths returning None. Two more tests check that an operator array embedded as a render value is evaluated, and that a render-time fn lambda is left as it is, because the renderer applies it per row.

## Callback scopes and shared frames
Lines: 554-632
eval_json parses JSON text into an SExpression and runs a new Evaluator. big_list builds a vector of row objects. The first test, labeled L13, builds a context with a 2000-row list and a 50-number list, runs a map whose callback runs a reduce, and checks the result and that it finished in under two seconds, so a nested callback does not copy an enclosing big binding. A second test checks that an inner callback sees outer parameters and the index it declares.

The third test inspects the private locals field. It checks with Arc::ptr_eq that a child context shares its parent's frame, that a callback's own frame holds only its two bindings, and that the parent frame is shared and not copied, then does the same for a grandchild. A final test checks that a child binding never leaks into its parent, that a child is a snapshot of its parent at creation, and that a removed local is gone from the child. These tests reach private fields because a child module can see its parent's private items.

## Effect data and the unset knob
Lines: 634-679
json_value parses text into a Value. data_context builds a context with empty payload and entity and a config with a knob and a forwarding knob that points to a missing payload field. The first test says effect data reads a binding that holds no value as null, for payload, config, forwarded config, entity and an unknown root, and it also checks bare strings. A control test checks that effect data carries the value a binding holds and keeps a trait frame. The last control test says a render pattern still leaves out a prop whose knob is unset and keeps an unheld root, while a held root's missing field is null. Together they pin the difference between resolve_data and resolve_value, the rule cited as EXEC-EVAL-9 in resolve.rs.

These tests are the only user of this file. They exercise methods defined in the sibling files context.rs, builder.rs and resolve.rs.
