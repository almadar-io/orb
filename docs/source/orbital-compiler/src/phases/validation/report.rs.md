## What this file is for
Lines: 1-132
This file is the validation report module of the orbital-compiler crate, under phases/validation. It runs one pipeline over a parsed program and returns a structured Report of findings that every renderer reads: the text output, the JSON output, the orb mcp server and the gate that orb compile uses. The module comment says that source positions come in through a trait called SourceLocator, so the parser that owns the source text stays a sibling and never becomes a dependency of this file.

The first types are plain data. SourceSpan holds a 1-based line, a column and a length. SourcePosition turns a span into a reported range with an end line, an end column and an approximate flag, and its associated function of builds one from a span and an exactness bool. The derive attribute on these structs asks the compiler to generate Debug, Clone, Copy, PartialEq and Eq, and Copy works because every field is a small integer or a bool that can be duplicated bit for bit.

Finding is the one model of a single problem: a code, a path, a message, and optional suggestion, fix guidance, expected shape, valid values, position, needs-install flag, entity and field. Most fields are Option, which Rust uses in place of null, so the caller must handle the missing case. Finding derives Default, so the code can write the fields it cares about and finish with the struct update syntax, three dots then Finding::default(), which fills the rest. The render method builds the human line, written as the code in square brackets, then the path, the message and the line and column, then the suggestion and the fix guidance. It takes &self, a shared borrow, so rendering never consumes the finding. A finding with no code renders as its message alone.

Stats counts orbitals, entities, traits and pages. Report holds the error list, the warning list and an optional Stats, and Report::refused builds a report with exactly one error and no stats. The function passes applies the one pass rule: no errors, and no warnings either when the deny-warnings flag is on, which is the 0/0 bar. FindingSeverity is a two-variant enum, and the serde attribute renames its variants to lowercase so JSON can say error or warning. ProgramFinding is the same idea for findings that a std lint program reports. It derives serde Deserialize, so it can be read straight from JSON, with default attributes that fill missing optional fields and a rename that maps validValues to valid_values.

```mermaid
classDiagram
SourceSpan <|-- SourcePosition
Finding --> SourcePosition : position
Report --> Finding : errors
Report --> Stats : stats
ProgramFinding --> FindingSeverity : severity
```

## Inputs and the locator seam
Lines: 133-233
ValidationInput is the bundle of everything the pipeline reads about one program: the schema, an optional folder to check locales and the public directory against, an optional locator, the language, the path, extra patterns, a service registry and the program findings. It carries a lifetime parameter written as a quote and a letter. A lifetime is a name for how long a borrow stays valid, and here it ties the borrowed path, locator and findings slice to the caller's data so the struct cannot outlive them. The locator field is a reference to a dyn SourceLocator, a trait object, which means a method call on it is looked up at run time, so any parser can plug in. The type ServiceRegistryData and the ExtraPatterns and SchemaLanguage types are defined elsewhere in the crate.

discovery_refusal takes the compiler options and returns an Option of Finding. The question mark operator on the optional discovery error returns None early when there is no error, and otherwise the function builds a finding that says the validator environment failed and the program was not evaluated. The reason is stated in the comment: an empty package list must not be read as no packages installed. The small helper discovery_error_code just forwards to the code method of the DiscoverError type, which is defined elsewhere.

inline_error_needs_install uses the matches! macro over the InlineError enum. A macro expands into code at compile time, and this one is a match that answers true or false. It is true only for the three loader errors that mean a real uses import was not found, such as PackageNotInstalled. Those are the cases where the fix is to install something.

located_guidance and located_finding attach positions. The first takes an optional reference to a pair of a span and a bool, and a match on it adds a long note to the fix guidance when the span is not exact, saying the shown line may only reference a config knob. The second asks the locator for the path using and_then, a method that chains an Option-returning step, and builds a Finding with the position and the guidance.

```mermaid
flowchart LR
A[ValidationInput] --> B[SourceLocator]
B --> C[located finding]
C --> D[Finding]
A --> E[discovery refusal]
E --> D
```

## Catalogs and secret checks
Lines: 234-348
load_catalogs reads translation files at locales slash locale slash app name dot json beside the program. It collects locale names into a BTreeSet, starting from the declared locales and adding every folder that holds the file, then maps each locale to a Result. The Result type is Rust's way to carry either a value or an error: here an Ok of an optional JSON value when the file is missing or parsed, or an Err string when reading or parsing fails. The chain of map_err, and_then and map converts errors to strings without any early return, and the output is a BTreeMap, which keeps its keys sorted so results come out in a stable order.

secret_flow_finding turns a SecretFlowViolation, a type defined in the core base crate, into a Finding using its code, message and suggestion methods. own_secret_findings serializes the schema to a JSON value with let Ok(program) = ... else, a let-else pattern that runs the else block, here an early return of an empty Vec, when the match fails. It then maps each violation to a finding. used_secret_findings does the same for every behavior file that uses loaded, because an atom types its own knobs and has to be checked as it was parsed, not as inlined. It passes a closure to each_loaded_schema. A closure is an anonymous function that captures variables from around it, and this one captures the findings vector by mutable borrow and pushes into it, so the closure is declared as taking the vector through a unique borrow that ends when the call returns.

catalog_findings runs the ORB_I18N rules. It gathers the messages the program already carries, filtering keys by a namespace prefix with strip_prefix, then falls back to catalog files on disk for locales that are not carried. Failures to load become CatalogInvalid issues. It then asks check_catalogs, from the core base crate, for more issues and converts each issue into a Finding with the path locales. A small private struct called Core closes the section. It holds the errors, the warnings and an optional inlined schema, and it is the internal result of the core pipeline.

```mermaid
flowchart LR
A[load catalogs] --> B[catalog findings]
C[own secret findings] --> D[Finding]
E[used secret findings] --> D
B --> D
```

## Lazy children and inline failures
Lines: 349-456
validate_lazy_children takes the schema by mutable borrow, because it records the pages of each lazy child back on it, and it returns a tuple of two Vecs, errors and warnings. A mutable borrow is exclusive, so no one else can read the schema while the function holds it. For each artifact that split_lazy produces from a uses lazy behavior, it builds a ValidationInput with no locator and no resources folder, and calls validate_core with one shared InlineSession, so behaviors shared between children are lowered once. A local closure called prefix rewrites each finding path to start with lazy and the orbital name, using the struct update syntax again. Because that closure captures only the artifact by reference, it can be passed to map twice.

After each child it qualifies the kept name import, records the child's trait names in a BTreeMap from trait name to the orbitals declaring it, and calls record_lazy_pages, whose error becomes a finding using its structured_code. At the end any trait name declared by more than one lazy orbital becomes an ORB_T_DUPLICATE_NAME error, because lazy behaviors join one running program. The entry method with or_default creates an empty Vec the first time a key is seen.

inline_failure turns an InlineError into a Finding. It first decides whether the error is an infrastructure problem, using matches! over four LoaderError variants, and whether it needs an install. For infrastructure errors it appends the loader environment, which is the count of installed packages and whether the std library path is set. It then picks the import named by the error with a match whose last arm is the wildcard, and asks the locator for that import span, using the question mark operator inside a closure to stop on None. The code is INLINE_INFRA_ERROR for infrastructure errors and the error's own structured code otherwise, and the suggestion has three versions: retry, run orb add, or check the uses imports. The needs_install field uses then_some, which turns a bool into an Option.

```mermaid
flowchart LR
A[split lazy] --> B[validate core]
B --> C[prefix paths]
B --> D[record lazy pages]
C --> E[errors and warnings]
D --> E
```

## The validate_core pipeline
Lines: 458-599
validate_core is the heart of the file. It destructures its ValidationInput in the parameter list of a let, taking each field into its own variable in one step, which moves them out of the struct. It then runs the stages in a fixed order, and each stage that matters is wrapped in a tracing span, a named timing scope under the COMPILER namespace, entered with in_scope.

First the lazy children are validated and the program's own secret findings are added. If a resources folder is given, the catalog findings and the public directory check run. Next comes the inline stage. A comment explains the rule: an inline failure is fatal for the run, because the validators index inline traits only and would otherwise report spurious findings that hide the real cause. So a failed already_resolved check produces ORB_RESOLVED_CONTRACT, a failed inline produces the inline_failure finding, and both return early with inlined set to None. If the program was not already resolved, it is inlined and then enriched. The shared session is cloned in, or a default one is used.

After inlining, the used behaviors are checked for secret flows and the render-only i18n rule is applied, which reports ORB_I18N_RENDER_ONLY for any i18n slash t or at locale outside render-ui. Then validate_comprehensive_full, which lives in the parent module, produces errors and warnings that are mapped through located_finding, copying the expected shape, valid values, entity and field across. Findings from std lint programs are added next and routed by their severity with a match on FindingSeverity, so the same value type lands in either list.

The last stage is compile, and it runs only when there are no errors, so a rejected program does not get its root cause restated as COMPILATION_ERROR. The schema is cloned first for the result, and compile_schema takes it by value, a move. On success the OirValidator checks the module, each message becomes OIR_ERROR or OIR_WARNING, and three type inference collectors add guard warnings, ORB_X_LISTEN_KEY_NOT_STRING and ORB_X_TICK_AT_NOT_INSTANT errors. The collector functions are in the type_infer module, defined elsewhere.

```mermaid
flowchart LR
A[lazy children] --> B[secrets and catalogs]
B --> C[inline and enrich]
C --> D[comprehensive checks]
D --> E[lint findings]
E --> F[compile and OIR]
```

## The public entry point
Lines: 600-615
validate_parsed is the only public function that runs the whole pipeline. It first calls discovery_refusal and returns Report::refused when the package discovery failed, so nothing is evaluated against an empty package list. Otherwise it calls validate_core with no shared session and builds Stats from the inlined schema with a map over the Option, counting orbitals, traits summed over each orbital and pages summed through filter_map, which drops the orbitals that have no pages. The entities count is set to the orbital count, which matches the one entity per orbital shape.

The doc comment says that it never bails on a finding: a failure that stops validation is the report's one error. That is the contract the tests below check.

```mermaid
sequenceDiagram
participant Caller
participant validate_parsed
participant validate_core
Caller->>validate_parsed: ValidationInput and options
validate_parsed->>validate_core: run pipeline
validate_core->>validate_parsed: Core with findings
validate_parsed->>Caller: Report
```

## The tests and how the crate uses this file
Lines: 616-798
The test module is guarded by cfg test, so it compiles only for cargo test. It builds a tiny program from a JSON template with a format string, where the doubled braces are literal braces, and parses it with parse_schema from the core base crate. A test double called EveryPathAt implements SourceLocator by answering the same span for every path, which shows why the locator is a trait: a test can supply a fake in a few lines. The helper report builds a ValidationInput and calls validate_parsed.

The tests check that an undefined target state is an error and a defined one is clean with one orbital in the stats, that findings take their position from the locator and are marked approximate when the span is not exact, that a program finding lands in errors or warnings by its severity, and that entity and field survive from JSON. They check the pass rule under the 0/0 bar and that render builds the line from the finding alone, including the path-less and code-less forms. Later tests use translated, which builds a program with locales en and ar, and catalog_codes to check the i18n rules: carried messages pass, a missing key gives ORB_I18N_KEY_MISSING, an untranslated locale gives ORB_I18N_KEY_UNTRANSLATED, another behavior's messages do not count, and a program with no carried messages reads its catalog files from disk.

The callers are outside this file. Its doc comment names them: the text and JSON renderers, orb mcp and the gate in orb compile all read the Report and Finding types, and the parser side implements SourceLocator. The sibling module in validation provides validate_comprehensive_full, and the inline, lazy, public and type_infer modules supply the stages this file calls in order.

```mermaid
flowchart LR
A[parser] -->|SourceLocator| B[validate parsed]
B --> C[Report]
C --> D[text renderer]
C --> E[JSON renderer]
C --> F[orb mcp]
C --> G[compile gate]
```
