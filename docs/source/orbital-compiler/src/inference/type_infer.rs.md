## What this file is for and the TypeCtx trait
Lines: 1-95
This file is the single place in the orbital-compiler crate that answers the question "what type does this expression evaluate to". It lives in the inference module and works on OirExpr, the expression tree of the intermediate representation, and produces an OirType or nothing. Both the validator (the check on a set effect's value and the operator argument check) and the TypeScript code generator call it, so the language has one derivation of expression types instead of two.

The module comment states the central design: there is no per-operator code here. An operator's result type comes from its signature in the standard operator table, resolved by orbital_core's signature module, which is the same resolver the runtime check uses. Each argument is bound against its declared type in order, and the call's result is the signature's return type under those bindings. The comment also fixes the meaning of None: it never stands for a type, it means "not determined", and handing it to a type variable is an error.

TypeCtx is a trait, which is Rust's way to name a set of methods a type must provide. Only binding_type is required. Every other method has a default body, for example named_type, entity_type, delivery_payload and may_be_absent, so an implementor overrides only what it knows. The validator and the code generator each implement TypeCtx from their own data, which keeps the inferencer independent of either layer. It is passed around as a trait object, written dyn TypeCtx, which is a reference whose methods are looked up at run time.

Diagnostic is a plain struct with Debug, Clone and PartialEq derived. It records the operator name, the zero-based argument position, a Mismatch value defined in orbital_core, and the printed call and printed argument. NON_NEGATIVE_WHOLE is a public string constant used in one kind of message.

```mermaid
classDiagram
TypeCtx <|-- NoBindingCtx
Inferer --> TypeCtx : asks
Inferer --> Diagnostic : collects
Diagnostic --> Mismatch : holds
```

## Operator helpers and the Inferer state
Lines: 96-232
A cfg(test) module named test_rejects keeps a thread_local map so tests can declare which argument positions an operator rejects when negative. thread_local gives each thread its own copy of a static, and RefCell allows changing it through a shared reference by checking the borrow rules at run time. Because the module is compiled only in tests, the production build never contains it.

signature_of returns a Signature for an operator name. It first asks the evaluator's operator_signature, which knows aliases, and falls back to the installed operator table for operators the evaluator does not run, but only when the operator has no side effects. The Option combinators or_else and then keep this a single expression. bound_reads_a_record and is_closed_shape are small predicates over OperatorTypeRef that use pattern matching, including the matches! macro with a guard. is_effect and is_value_operator split operators into those that run for what they do and those that produce a value.

The private struct Inferer holds one reference to the TypeCtx with a lifetime parameter, and a large set of RefCell and Cell fields. This is interior mutability: the methods take &self but still update scopes, diagnostics, presence facts, refinements, let initializers, a proven table, and optional trace and narrowed maps used only by the public trace functions. Each field has a comment saying what fact it carries, such as which bindings a presence check has shown present. ScopeState is a snapshot of the facts that a new scope replaces, so a scope can restore them when it leaves. Inferer::new simply sets every field to empty.

```mermaid
flowchart LR
A[signature_of] --> B[operator_signature]
A --> C[get_operator]
D[Inferer] --> A
D --> E[ScopeState]
```

## Pattern values, known and binding lookup
Lines: 233-565
check_pattern_value walks the config of a render-ui effect. A pattern prop is data until an array in it starts with a value operator; then the array is lowered with lower_sexpr and inferred like any call. The code uses match on OirValue and a let-else style chain of Option methods, and it skips fn, lambda, quote and quasiquote heads.

known is the richer cousin of infer. It returns a Known value: a type, Absent for null, Void for an effect, EmptyList, or a record with nulls. It first checks live_branch, so a conditional decided by a call-site knob only counts its live branch, and it truncates diagnostics from the dead branch because that branch never runs. Effects are handled arm by arm: os effects are checked against the operation's declared parameters, set effects go to infer_set_value, and render-ui checks its pattern values.

absent_operand decides whether an operand can be missing at this point of the program, using the context's may_be_absent, enclosing presence checks and the declared types of each path prefix. binding resolves a binding to a type and then applies refinements in layers: a type narrowed by a tag test or a type test, the projected type of recursive children, and finally unwrapping an Optional when a presence check showed the value set. binding_unrefined looks first in the local scopes, then in language_binding, then asks the context. unfold_values and unfold_rows turn references to rows into the row types they stand for, one level deep.

infer wraps infer_bare. It unfolds the type, applies refinement facts for guarded operands, records the type in the trace map when tracing is on, and notes nodes whose declared optional type was narrowed.

```mermaid
flowchart LR
A[infer] --> B[infer_bare]
A --> C[narrow]
B --> D[binding]
D --> E[binding_unrefined]
E --> F[language_binding]
```

## Expression forms and scopes
Lines: 566-900
infer_bare is one large match over every OirExpr variant, which shows Rust's exhaustive matching: the compiler refuses the code if a variant is missing. Literals map directly to Boolean, String and a number type chosen by literal_number_type. An array literal becomes a call to the list operator, an object literal becomes a record or a Row marker depending on whether the context treats literals as exact, and binary and unary operators become calls using binary_name. Conditionals with a decided condition use only the live branch and combine what the dead branch says, such as keeping the type of the other branch when the live one is null.

Map, Filter and Reduce nodes bind their variable with with_scope and infer the body with that variable typed by element_of the source. A Lambda alone has no type. Set effects check their value through infer_set_value, and any other effect is checked through known and yields no type.

enter_scope and leave_scope are the scoping machinery. Entering pushes new names, drops every fact that mentions a shadowed name, and returns a ScopeState holding what was replaced; leaving restores it. with_scope wraps the pair around a closure of generic type FnOnce, so the caller cannot forget to leave. infer_let and in_let_scope handle let bindings one at a time: each binding is inferred, checked for a missing result, recorded as a tag alias, a fact alias or a sign fact, and the body runs with all of that in scope before the extra entries are truncated away.

## Declared initializers and contextual checking
Lines: 901-1189
infer_local_initializer reads a let binding that carries a declared shape as its third item. It parses the shape with DeclaredShape, registers its named types, accepts ISO date strings for Date and DateTime types, and otherwise checks the initializer against the declared type with infer_contextual. If nothing proves it, a Diagnostic is pushed saying the initializer's declared type is not proved. This is how an annotated let turns into a checked type with no cast.

infer_set_value reads a set effect's value against the declared type of the field being written. It infers normally first; only when that produced findings does it retry contextually, and it keeps the first findings if the declared type does not admit the value.

infer_contextual is the top-down reader. It takes the expected OirType and walks the expression against it, so branches and list items whose types differ still fit when the declared type admits each of them. It expands named types while tracking a stack called expanding to stop recursion, handles Optional and null, lambdas written where SExpr is declared, message keys, conditionals with facts for each branch, unions of literal containers, and operators such as array/concat, array/flatten, list and array/map. The final match covers integers, sized numbers, enum literals, arrays, tuples, maps and structs, with a catch-all that infers and then calls checked_sub_with_named from the type_compat module.

```mermaid
flowchart LR
A[let initializer] --> B[DeclaredShape]
B --> C[infer_contextual]
C --> D[checked_sub_with_named]
C --> E[Diagnostic]
```

## Missing results, signs and failable calls
Lines: 1190-1580
This part decides when a value can be missing and when a failable operator cannot fail. missing_result_source finds the operator whose maybe-missing result an argument is, whether it is a direct call, a read through a failable result, a binary operation, a list literal or a let local. call_shown_present uses the stored CallFact values to say whether an earlier presence check covers this very call, comparing arguments structurally with stands_for, which reads let locals through their initializers.

shows_sign, non_negative and positive prove the sign of a number by construction: literals, operator result signs (Sum, Product, Min, Max, NonNegative) and facts from guards. This is why a divisor that is a length plus one is accepted. assume turns a guard condition into facts before an expression is checked, with a special case for a guard that itself uses let.

narrowing_is_proved and failable_call_cannot_fail inspect fields of the operator table's failable description: unless_non_zero, unless_non_negative, unless_positive, unless_typed, unless_nominal, unless_present, unless_object and unless_literal. When all listed proofs hold, the optional result becomes a plain value. literal_text and literal_texts read string literals, including quoted ones. register_named_types collects the declared types a type mentions into a shared Arc map that is cloned cheaply and copied on write with Arc::make_mut.

record_proven keeps, per call, only the argument positions proven on every visit. null_comparison reports an equality test against null on a value that can never be null. rejected_unless_non_negative reads the operator table, or a test override. check_decided_condition still checks a decided condition against the if signature.

## Calling an operator: the first half of call_signed
Lines: 1581-1800
call simply looks up the signature and calls call_signed, which is the heart of the file. It creates CallBindings, the object in which type variables are bound as arguments are read, and shares the named types with it. Before binding any argument it reports three kinds of problem. For ordering operators it reports operands that may be absent. For positions where the signature rejects null it reports a null literal or a maybe-missing operand as a NullOperand mismatch. For positions that must be non-negative it reports arguments not proven so.

If a later argument names a shape, as tree/fold does, that text is bound first so an earlier lambda can be typed with its child results. Then the code loops over the arguments. For each one it applies short-circuit rules for and and or, adds guard facts from earlier arguments, and chooses one of three paths. A Lambda argument is wrapped in a closure run and handed to the signature as an Actual with a lambda; the closure reads the lambda body with the parameters typed, retypes an accumulator that began as an empty list, and drops provisional findings when the signature reads the lambda twice. An object literal at a closed shape position is bound field by field. Everything else is inferred through known and bound with Mode::Proof.

```mermaid
sequenceDiagram
Inferer->>Signature: bind argument
Signature->>CallBindings: record variable
CallBindings-->>Signature: current types
Signature-->>Inferer: ok or Mismatch
Inferer->>Diagnostics: push finding
```

## Calling an operator: the second half of call_signed
Lines: 1801-2135
The rest of the third path prepares each ordinary argument. It registers named types, records the argument type, notes whether the argument is a whole number, and handles optional values at a position that excludes null: the optional is stripped and the null rule is reported once, unless the operator handles a missing operand. A record-bound position reads an included relation as the row it stands for. After binding, the code restores the facts it pushed for this argument, and if an argument was short circuited its findings are dropped.

A mismatch from bind is turned into a Diagnostic and marks the call as not sound. After all arguments, signature.finish decides what the whole call implies, but only for a call whose arguments each fit. The proven positions are recorded and null operands are traced at the type their position requires.

Then the result is shaped. A field projection such as object/get reads a record field's type when the key is a field reference, with optional unless a default is given. If the operator does not handle missing values, arguments that are failable results are reported as MissingResult. Special semantics are named by strings: coalesce makes a present fallback produce a present result, tuple-element reads a tuple slot by literal index, object/set fills an empty list field, and applied-operator calls the named operator over a literal list. Otherwise result_with_options computes the result.

The final steps adjust the result: narrowing proofs remove Optional, failable calls that cannot fail do too, sealed types and undeclared shape names are refused, defaults remove Optional, and integer-closed arithmetic over whole numbers becomes Integer.

## Records, lambdas, narrowing and language bindings
Lines: 2136-2433
is_record checks whether a source type is a record of the type a field reference names, using the assignable function from type_compat. infer_lambda types a lambda body with its parameters bound to types the signature supplied. When the callback is also handed the element index, the names item and index are added. It also records ChildrenDependency pairs so that a fold's child results can be projected from the node type.

through_aliases rewrites tag tests on a let local so they refer to the value that local was read from. narrow applies a Narrowing, which is a type test, a tag test or a has-key test. narrow_tag keeps the variants of a union whose tag member matches or does not match the literals, and it handles Optional, enum members and struct fields. narrow_has_key keeps the variants that have or lack a key, and on one record it marks the key present. variant_tag finds the single literal a variant's member holds. unfold follows named type references with a visited set so alias cycles stop.

language_binding returns the type of bindings the language defines itself: the now local as an instant, state names as String, the pages list as records with href, label, icon and roles, the event record with its source envelope of ten fields, previous events, and trait references. It uses a small closure named field to keep the construction short, and match on OirBindingRoot with alternative patterns.

```mermaid
flowchart LR
A[Narrowing] --> B[narrow_tag]
A --> C[narrow_has_key]
A --> D[refine_type]
B --> E[variant_tag]
```

## Small expression helpers and presence facts
Lines: 2434-2700
binary_name maps each OirBinaryOp to the operator name its signature is found under, so arithmetic and comparison go through the same table as named calls. quoted_literal and quoted_scalar decode a quote form: a quoted string, number or boolean is that scalar, and anything else stays SExpr. literal_number_type makes whole-number literals Integer and others Number, citing EXEC-EVAL-11.

as_call views several expression variants as a call name with arguments. operand_binding recognizes that a field read and an object/get with a literal key on a binding are the same operand, unless a default is supplied. union_of and intersection_of are generic helpers over iterators of vectors, the second requiring PartialEq on the element type, and they combine facts for and and or.

presence returns the bindings an expression shows present when it evaluates to a given truth value. It reads required checks, comparisons with null, object/has, a default that falls through to its own fallback, and and, or and not. The code uses closures bound to local names, such as null_compared, and a match on the operator name with guard arms like and if truth. The start of present_calls follows: it does the same for pure calls and also records sign facts from comparisons with numbers, so a positive length shows the first and last element present.

## Call facts, signs and writing out locals
Lines: 2701-2990
The remainder of present_calls handles the numeric comparisons in both truth directions, producing Signed facts for values and Below facts for an index under an array length. CallFact is an enum with Present, Signed and Below variants, with helper methods map and expr. Sign is a Copy enum of NonZero, NonNegative and Positive, and implies says that Positive implies the others. result_sign reads the operator's declared sign from the registry.

call_guards_for and guards_for compute which facts the earlier arguments of and, or, if and when give to the argument being evaluated. stands_for compares two expressions structurally while reading each let local through its initializer, walking both trees once without building a rewritten copy. write_out does build the rewritten expression, replacing each local with its initializer. These two functions are why a guard that binds a local and an effect that binds the same local can agree.

shape_return, element_parameter and facts_of_elements feed lambda typing: a key from object/keys is one the map holds, a value from an array/range over a length is a valid index, and an element kept by a filter is one its test held for. mentions_local is a recursive scan using child_exprs. The structs ChildrenDependency, FactAlias, TypeFact and ReadProjection and the enum Narrowing are plain data with derives for Clone and PartialEq.

```mermaid
stateDiagram-v2
Maybe --> Present : guard shows set
Present --> Maybe : scope ends
Maybe --> Signed : comparison with zero
Signed --> Maybe : scope ends
```

## Type facts, tags and refinement
Lines: 2991-3335
guarded_operand finds the binding and an optional read projection that a fact is about, for example an object/get with a literal or local key and a simple default. narrow_enum filters the members of a literal enum by truth, and returns None when none are left.

type_facts converts a condition into TypeFact values. It treats a let local that holds a type test as an alias, type predicates from the operator table as Narrowing::Type, object/has as HasKey, equality with a string literal as a Tag test, and and, or and not by combining parts. The inner closure combine either concatenates facts for all parts or keeps only facts every part shares. joined_tags merges an or of tag tests on one member into one test with all the literals. tag_fact and member_read read a member compared with a text literal.

type_guards_for gives the facts that earlier arguments of and, or, if and when contribute. refine_type narrows a type by a predicate: unions keep matching variants, optionals are unwrapped when the test is true, and a type variable that passes a scalar test becomes that scalar. handles_missing lists operators that take a missing value as such. is_ordering, conditional_parts, short_circuited and live_branch handle control flow, with live_branch using to_sexpression to decide a condition statically. lambda_arity_breach reports a lambda with more parameters than its position supplies. The printing helpers, the empty list helpers and element_of finish this part.

## The public API and the compile-time checks
Lines: 3336-3623
The public functions are thin wrappers over Inferer. infer_oir_expr_type builds an Inferer and calls infer. admits checks whether a declared type admits an expression under an optional condition, and null_at_declared_slot reports the declared slot a null reaches. infer_under_condition, local_initializer_type and missing_failable_result expose the same machinery with a guard condition or a let declaration. check_oir_expr and check_oir_expr_under return the collected diagnostics. They are generic over C: TypeCtx, a bound that lets any context type be passed without dynamic dispatch.

ProvenKey is a public struct deriving Hash and Eq, built from the printed call and its arity. proven_calls_under turns recording on and answers, for each call, the argument positions whose types were proven statically, tying to EXEC-EVAL-5 so the runtime can skip those checks. trace_types_under and trace_narrowed_under key results by node address, using raw pointers only as map keys, never dereferenced.

NoBindingCtx implements TypeCtx with no bindings, so only structural facts are decided. collect_guard_type_warnings walks every trait's transition, tick and listener guards of an OirModule and warns when a guard resolves to a number, instant, string or array, which would run under truthiness coercion. collect_listen_key_type_errors checks that a per clause key is a string, and collect_tick_at_type_errors checks that a deadline tick's at is an instant. Both return Vec<String> messages naming the trait.

## The test module: failable results and annotated locals
Lines: 3624-4036
The tests module begins with helper constructors: NoCtx, call, num, text, list_of and checked_local, which builds a let with a declared type from a serialized OirType. The tests are plain functions marked with the test attribute and use assert and assert_eq with messages. Many follow a pattern of a main case and a control case, labelled in the message.

The first tests check that the pages binding is a list of navigation entries, that a failable division is optional unless its literal divisor cannot be zero, and that a failable result handed to an operator that needs a value is a MissingResult finding while or and default answer it. Later ones check that a let local holding such a result is refused until a presence check shows it, and that a guard showing a call present makes the same call a value in the effects, including edge cases like different arguments, an or arm, and a let that rebinds a local.

Further tests cover merges of maps, string map admission, optional members that admit a missing key but refuse null, additional members in a struct, opaque records, and checked local annotations that refuse wrong initializers, contextualize literal containers, check a width annotation like u8, prove lists of sealed unions, and keep already optional values optional.

## The test module: literals, quote and object reads
Lines: 4037-4500
Row is a small TypeCtx that resolves entity fields from a fixed list, and entity builds the matching expression. Tests check literal and binary operator types, that str/concat returns String, and that quote of a scalar is that scalar while any other quote stays SExpr (G-CROSS-041). Object/get with a quoted key reads the declared field type, and a quoted key naming no field is a NoField mismatch.

Polymorphism is tested: array/first over a list of strings is an optional string, and bytes operators infer from signatures. Undetermined arguments make the result undetermined. Object/get on a closed record with a runtime key is the union of its field types, with one null kept for optional fields, and a map keeps an optional value type unless a default is given. A literal key still reads exactly its field. An undeclared record stays undetermined.

Lambda tests check that array/map types its parameter from the signature and reports a mismatch inside the body with the parameter typed. Arguments bound to one variable that disagree are reported. An empty list is typed by a sibling argument and by nothing else, with control cases showing the Undetermined mismatch. A local bound to a default with an empty list fallback is a value. Divisor tests show positive by construction or by guard, using array/len, math/max and guards.

## The test module: signs, optional reads and casts
Lines: 4501-4800
These tests continue the proof rules. A sign carries through a let and proves square roots and logarithms, a power fails only for a negative base, and a read through a failable result such as json/parse is missing with it, while default answers it. Tests for G-ORB-546 check that an optional read through object/get is one finding whether inline or let bound, and that a default around the read does not cover the read's object.

Next come tests for array facts: a positive length shows the first and last element present, an index below the length shows that element present under many guard shapes (and, not or, different arrays, off-by-one), and a range over a length shows its index present in the callback. Filtering a mixed closed record types the callback and keeps each field optional. G-CROSS-418 checks that array/nth refuses an index not proven non-negative, and G-CROSS-190 that a non-boolean if condition is refused.

Cast tests follow. A parse naming an undeclared shape is refused, a parse or cast naming a sealed type is refused even if declared, a cast to a declared shape narrows to its optional, a cast to datetime, instant or date is optional, and a cast of a record the declared union admits is present while one that may be null stays optional. These tests exercise narrowing_is_proved and the sealed checks in call_signed.

## The test module: null rules, field refs and declared lets
Lines: 4801-5100
Tests show that a key a record is shown to hold reads a value, through object/keys, a filter on object/has, or an if on object/has. A type test takes a value that may be missing, a list literal holding a failable result is missing a value, and a qualified key literal is admitted where a message key is declared. A null test on a let local narrows a field read in a record member, including through a map lookup of a named record, and a presence check types the value it shows set.

A local bound to a failable result is reported once naming the operator. A coalesce with a present fallback is present, and an optional fallback keeps the result optional. An object/get through a field reference key has the field's type, optional when the row may lack it, and a key into another record does not apply.

Further tests check NoField for a key that names no field, that operand_binding is a binding only without a supplied default, and that it keeps the declared dot path and literal bracket key. A context with a nested named optional collection, built from structs implementing TypeCtx inside the tests, checks that an optional collection is a NullOperand unless guarded or defaulted, and that let bound reads with a non-null default are present while a null or missing default is not.

## The test module: merges, declared shapes and arithmetic
Lines: 5101-5400
The let tests check that a binding is typed by its value. A merge of maps read inside a lambda gives a typed result, and a tuple literal index reads that position. Zip pairs read by position in a lambda are typed. A lambda in a declared SExpr field is proved, as in std-data-grid's itemActions, and the record's other fields are still checked. A mapped record literal is proved as a declared list through concat, if, flatten and nested forms, with controls refusing a literal missing a required field.

Integer arithmetic is closed: plus, minus, times, modulo, min and max over integers stay Integer, a fractional literal or a number operand widens, division is Number, and floor, ceil and round answer Integer unless decimals are given. kernel/apply is typed as the named operator over the listed elements, and a computed name is undetermined.

Two tests cover a std-browse related filter at a call site with the knob unset: the guard decided by a null literal makes the read dead, so it is not flagged, while a live read is still checked. An object/has guard shows the map present. An annotated let pushes its declared type into concat, map and let, so records setting different optional members are one list, as in std-agent-tool-loop.

## The test module: type predicates and recursive folds
Lines: 5401-5750
G-ORB-515 is checked here: a declaration reads as the same type in the bare form and in the versioned envelope. A scalar type test narrows a type variable, an object/has test keeps the variants that have the key, and a type test bound to a let local narrows like the inline test, but not a shadowing parameter.

Declared union fold nodes narrow by exact type predicate, both through the name and through an alias. Fold child dependencies follow lexical node and child bindings: the tests check that an alias chain preserves child identity, that an outer child proof survives a shadowed node, that new let nodes or children do not inherit the outer proof, and that the projection is restored after a nested lambda.

Type predicates refine true, false and logical branches without leaking to sibling reads, and repeated dynamic reads are refined by their exact default and key, with shadowed keys and different defaults not reusing the proof. These tests rely on the refinements stack, truncate calls and the guarded_operand key logic seen earlier.

## The test module: held expressions and branch records
Lines: 5751-6050
A lambda field of an object literal is a held expression, so the record is typed with SExpr for that field, and a record without a lambda has no SExpr field. A test context named Flag overrides object_literals_are_exact to return true, showing the trait's default method being overridden.

Branch records keep each known field type, so two branches with a raw field of different types give a union, and named rows reject bad fields when appended to a list of SampleCell. A shadowed nullable lambda does not inherit outer presence, with a MaybeAbsent finding for an ordering comparison on an optional number unless a validate/number test guards it.

The fold tests use tree_row and fold_over_tree helpers. A fold step reads child results as its own result type, so 1 plus a length is Integer, and an absent value folds to null. A fold over optional children reads each child result as possibly null, and a null test narrows it. A step that reads child results as another type is a mismatch naming the field. A step reading a single-child variant's field as a list is rejected unless guarded, using the PredCtx union of All and Not.

## The test module: parse, guards and listener keys
Lines: 6051-6500
json/parse is the type its shape names, optional when the text may not be that shape, and a by-name TypeRef when the context does not know it. and and or take booleans and are not a coalesce, while default is the coalesce, so string operands to or are refused.

The Phase 4 tests build OirModule values with helper functions using OirTransition, OirTrait, OirTick and OirListener. They check that collect_guard_type_warnings warns on arithmetic, a number literal and a string call, and does not warn on a comparison, and, or, or a bare binding, and that tick and listener guards each warn. Set branch tests use ExactRow and a declared list element type: branches that differ in optional fields fit the declared element, while a wrong type, an undeclared field or a scalar still conflict, and a Conflict mismatch names the differing item types.

The null rule tests show that a null operand is refused once and that a present value binds. null compares only with an optional value, a non-boolean operand of or is a type error, and a value of unknown type is undetermined at a concrete operand. A lambda with too many parameters is refused. Listener key tests check collect_listen_key_type_errors for a number key and clean controls.

## How the crate uses this file
Lines: 6501-6930
The last tests check collect_tick_at_type_errors, where a number at is an error and a time/add or an undetermined local is clean. They then check object/set on a proved object, a fold whose step sets a key on its accumulator answering the object type, integer literals fitting int fields of a declared initializer through local_initializer_type, and an if of a record and null becoming the optional record, which narrows under a null test and is refused when read unguarded.

The final tests cover path/reachable answering a list of cells, a lambda over a literal list of differing records reading fields with a default, a field only some variants have staying optional, a nested literal list typed when a knob decides a null field, and a uniform literal list keeping its one record type. They use ExactRow so literals are exact records.

Outside this file, the validator in the compiler's validate phase implements TypeCtx from resolved entity and payload types and calls check_oir_expr_under, admits, missing_failable_result and the collect functions to report diagnostics. The TypeScript code generator implements TypeCtx from its CodegenContext and uses infer_oir_expr_type, trace_types_under, trace_narrowed_under and proven_calls_under to write typed code and skip checks the proof covers. How those callers are written is defined elsewhere in the crate; this file only supplies the shared inference they consult.
