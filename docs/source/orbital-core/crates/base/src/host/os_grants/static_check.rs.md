## What this file is for
Lines: 1-78
This file is the static os grant check over a lowered program, the operation named program/os-grants. It checks that every os call is covered by the grants of the orbital that makes it, that its targets are literals, and that every declared grant entry is well formed and used. The requirement derivation and the coverage live in sibling files; this one walks the program and answers with typed findings, and a standard library lint puts them into words. The file sits in the os_grants module of the host part of the base crate of orbital-core.

OsGrantFindingCode is a Copy enum of six codes: Missing, Unused, EntryInvalid, TargetNotStatic, ShaderInvalid and BindingMismatch. OsGrantFinding is a struct with a code, optional orbital, call and entry text, a site path, an optional grant to add, an app flag, a one-based argument number and an optional via. Most fields are Options with skip_serializing_if, so the wire form omits what is absent, and the serde rename_all camelCase and kebab-case attributes shape the names. OsGrantVia says how a finding of the finished program arose: from config, from a config that cannot be resolved, or from a computed path. OsGrantsReport is a struct holding the list of findings. OsGrantPass is an enum of Written, the program as written, and Final, the finished program where a config-fed target is a literal.

```mermaid
classDiagram
OsGrantsReport --> OsGrantFinding : findings
OsGrantFinding --> OsGrantFindingCode : code
OsGrantFinding --> OsGrantVia : via
```

## Walking calls and reading config feeds
Lines: 80-148
each_os_call recurses over an SExpression and calls a visitor closure for each os operation it finds. The visitor is passed as a mutable reference to a dyn FnMut, a trait object for a closure that may change state it captured, and the lifetime a ties the visited argument slices to the input expression. The function returns Result with a LanguageDataError and uses the question mark operator to stop at the first error.

config_rooted says whether a target is read from the composing call site's config, recursing through calls on their first argument. knob_fed also accepts a declared-knob literal that the inline phase substituted, since the composer may replace that default. deferred_anchored_path returns the path of an anchored argument when it depends on config, and anchored_slots lists the anchored paths an argument carries, either itself or fields of an options object such as the cwd of spawn. These helpers use the question mark on Option and the matches! macro with guards.

## Reach and path values
Lines: 150-258
deferred_reach computes what the calls of an operation could still require once their deferred anchored paths are known, each path read as far as its leading literal directory, so a grant that a deferred call can reach is not reported unused. It collects references to pieces and then calls os_requirements_deferring with a closure that treats config-rooted expressions as deferred, unless the expression is one of the collected pieces, compared by address with std::ptr::eq.

anchored_path_values lists every value an anchored path can take in the finished program, replacing each config piece by each value its knob can hold, building the combinations step by step. effect_sites collects every effect of a trait with a site string such as a transition index, skipping a transition whose guard is statically false, and includes tick effects. trait_path builds a readable path for a trait, matching on the TraitReference enum with a struct-like variant and using as_deref to turn Option of String into Option of str.

## Describing findings
Lines: 260-489
describe turns an OsRequirement into the text of what the call needs. grant_entry builds the grant entry that would cover it, as .lolo text, along with a boolean for whether the app-level bracket takes it too. Both are large matches over every OsRequirement variant, with arms for special cases first, such as the atomic memory kind, so a new requirement variant must be described. dev_resource_label and dev_grant_target format device resources, with the format specifier for hexadecimal.

used_by_any asks whether an atom of grants allows any of a list of needs. The functions missing, not_static and unused build an OsGrantFinding for each case, filling the unused fields with None. check_entries turns each entry problem of a grant set into an EntryInvalid finding.

```mermaid
flowchart LR
A[OsRequirement] --> B[describe]
A --> C[grant_entry]
B --> D[missing finding]
C --> D
```

## The written pass
Lines: 512-584
Two small functions behind cfg feature wgsl handle shaders: shader_invalid asks naga, through check_wgsl, whether a gpu shader source is valid and returns a ShaderInvalid finding or None, and literal_wgsl reads the WGSL argument when it is written as a literal. The written function checks the program as written. It checks the entries of the app-level grants and of each orbital's grants, then walks each inline trait's effects. For every os call it splits the envelope, checks any literal shader, and calls os_requirements_deferring. An Err names the first computed argument and makes a TargetNotStatic finding; each requirement the orbital's grants do not allow makes a Missing finding. The visitor closure is passed to each_os_call and borrows the output vector mutably.

## The finished pass
Lines: 586-866
config_values reads the values a config-fed target can take in the finished program from the trait's knob defaults. It handles a knob path, array/nth with a literal or other index, and object/get with a literal key, returning an Option, where None means it cannot tell. concat_roots does the same for the directory prefix of a str/concat.

finished_with_needs is the largest function. For each orbital it walks each os call and collects the needs as written, the possible uses, and the deferred reach. It then substitutes every value an anchored path or config-fed target can take and checks the grants for each combination, adding a Missing finding with the via recorded or a TargetNotStatic finding when it cannot resolve. It builds combinations of several config-fed arguments with nested flat_map and move closures. Finally it reports every atom of the declared grants that no collected need uses, for the orbital and for the app level. The result is a tuple of findings and the needs per orbital.

```mermaid
sequenceDiagram
participant Pass
participant each_os_call
participant requirements
participant OsGrants
Pass->>each_os_call: each effect
each_os_call->>requirements: op and positional args
requirements->>Pass: needs
Pass->>OsGrants: allows each need
OsGrants->>Pass: yes or finding Missing
```

## Pruning and the public entry
Lines: 868-914
finished is a thin wrapper that drops the needs. prune_composed_unused_grants takes a mutable schema and a map of what the program itself authored on each orbital. It computes the needs, and for each orbital keeps an atom of grants only if the program wrote it or a call uses it, rebuilding the set by union. A grant that composition copied onto an orbital whose calls never use it is dropped, which is the rule that a grant lands only on the orbital whose calls need it.

os_grant_findings is the public entry. It matches on the pass: Written calls written, and Final calls finished and, when the wgsl feature is on, adds the bind group mismatches from the gpu_bindings file. The std lint, defined elsewhere, words the findings, and the validator reads them.
