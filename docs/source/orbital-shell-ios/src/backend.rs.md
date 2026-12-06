## What this file is for
Lines: 1-107
This is the iOS code generator, the Backend that turns a compiled OirModule into Swift source files for the SwiftUI project. It sits beside shell.rs, which copies the project template, and pack.rs, which supplies the pre-generated renderer sources. The file is very long because it holds the generator functions, a type renderer, a literal renderer, and a large test module.

The imports show the pieces it leans on. Backend, GeneratedFile and GeneratedOutput come from orbital_core_base::generate. The OirModule, OirEntity, OirField and OirType types describe the program, and render_type, render_default_in, classify_type and the two Target traits are shared walkers that every shell reuses. The cfg(test) attribute on one import means OirValue is only brought in when tests compile.

SWIFT_KEYWORDS is a const slice of strings that cannot be used as bare identifiers in Swift. A const slice is a borrowed array fixed at compile time. IosBackend derives Debug, Default and Clone, and holds two optional fields: the resolved schema and the language bundle text. Option is how Rust says a value may be absent. The new function just calls Self::default, and with_resolved_schema and with_language are builder methods that take self by value, set a field and return it, so calls chain.

## The generate method
Lines: 109-183
IosBackend implements Backend. Its generate method makes two vectors, files and warnings, and pushes one GeneratedFile per output: Entities, Events, Services, the API client, the slot role, effect handlers, the view model, await renders, splice, the pattern renderer type, and the fallback renderer. It then extends the list with the pack's source files, filtering out those under the tests prefix and mapping each into a path under Views/core. That chain of filter and map over an iterator is lazy, and extend consumes it.

It adds the snapshot test files and the app file, then the resolved schema and the language file when those options are set, using if let to pattern match an Option. Warnings are added when the module has no entities, services, traits or pages. The method returns a GeneratedOutput.

hoisted_type_names builds a HoistedTypeNames from the named types and entity struct names, so that names invented while generating do not clash with names the program already declares. It uses an iterator chain to join two sources of names.

```mermaid
flowchart LR
A[IosBackend] --> B[generate]
B --> C[Swift files]
B --> D[pack sources]
B --> E[warnings]
```

## Entities and events
Lines: 185-360
generate_entities_file starts a string with import Foundation. For each named type it builds a CycleRoot, which records the root of a type so that a type reaching itself by value can be boxed, and renders the type through SwiftRenderer. A RefCell holds the list of hoisted declarations. RefCell gives interior mutability: it lets code change a value through a shared reference, with the borrow rules checked at run time instead of compile time. A typealias is pushed when the rendered form differs from the name. Entity structs follow.

payload_type_local replaces a Row reference to an entity this module does not declare with the raw Node type, and recurses through arrays, optionals and maps. A match with several arms handles each shape, and the last arm clones the rest.

generate_events_file builds one Codable payload struct per event with a payload, named from the trait and the event, with fields sorted because a BTreeMap keeps keys in order. It then builds a Config struct per trait knob list, with a custom decoder that falls back to the declared default for a missing key.

```mermaid
flowchart LR
A[OirModule] --> B[generate_entities_file]
A --> C[generate_events_file]
B --> D[Entities.swift]
C --> E[Events.swift]
```

## Reserved names, entity structs and enums
Lines: 362-565
SWIFT_RESERVED_TYPES lists type names the generated code already uses, such as Task, Text and View. swift_entity_type turns an entity name into PascalCase and adds the suffix Entity when it would shadow one of those, so a struct named Task never breaks a Task block.

generate_entity_in writes one entity as a Codable struct. It writes enums for enum valued fields, loops over the fields except id, sanitizes names against the keywords, and renders each type with SwiftRenderer. When the cycle says a field reaches back to the entity, the type is wrapped in Indirect, a box defined in the shell's core Swift. Defaults go through render_default_in, and a mismatch becomes a comment marker instead of a Rust panic. The struct always has an optional id, then the fields, then a CodingKeys enum that maps Swift names to the wire names. oir_type_to_swift_with, swift_enum_member and generate_enum finish the group. A cfg(test) function generate_entity exists only for tests.

## Services, view model inputs and the API client
Lines: 567-900
generate_services_file loops over service references and uses let else to skip any that is not inline. A match on ServiceDefinition writes a config struct for REST, socket or MCP services, escaping strings with escape_double_quoted.

swift_embedded_traits_set lists traits that other traits embed, which never own the main slot. generate_api_client_file and generate_effect_handlers_file read their text from template files with include_str!, a macro that embeds file text at compile time. generate_slot_role_file holds a Swift enum written in a raw string literal, the r followed by hash quotes form that needs no escaping, and it mirrors the core slot role table. swift_traits_with_init_set lists traits declaring an INIT event in declaration order, skipping gated ones, and swift_gated_page_traits builds a dictionary literal for pages that need a signed in viewer. generate_await_renders_file serializes the compiler's await render rows with serde_json and replaces a marker in a template. generate_view_model_file reads a REST base URL, the known routes, the start route and the not found route, then fills many markers with replace. generate_splice_file begins at the end of this range.

```mermaid
sequenceDiagram
participant G as generate_view_model_file
participant M as OirModule
participant T as template
G->>M: routes and traits
M-->>G: lists
G->>T: replace markers
T-->>G: Swift text
```

## The splice file
Lines: 901-966
The text from the earlier function ends here. It is Swift, held in a Rust raw string. It resolves references of the form at trait dot name inside the tree of pattern content, so one trait can embed another trait's rendered content. spliceNode copies a dictionary and stamps each typed node with the trait whose subtree it belongs to. spliceChildren drops null entries and unresolved or cyclic references from a children array, and a scalar reference that resolves to nothing becomes an empty array. splicePropValue turns an unresolved or cyclic reference in any other property into null. A visited set is carried along so a trait already on the stack is never spliced again, which prevents infinite recursion. The Rust side only returns the string in a GeneratedFile named Splice.swift.

## Renderer type, fallback and snapshot generation
Lines: 968-1190
generate_pattern_renderer_type_file writes the PatternRenderer typealias, a Swift function type taking props, an optional modifier and an event callback. generate_fallback_renderer_file writes a view that shows the text Unsupported pattern for patterns with no native mapping, plus a function that wraps it in AnyView.

Constants follow: PACK_TESTS_PREFIX marks pack sources that are test sources, and two sizes fix the phone column width of 358 points and the viewport height of 760 points used in snapshots. IOS_SNAPSHOT_EXCLUDED is a public const slice of pairs that names patterns the pixel snapshot cannot capture, with a reason; map-view is listed because MKMapView crashes the snapshot library. ios_snapshot_excluded checks a name with iter and any, a closure based search.

generate_pattern_snapshot_test_files turns each pack fixture into a resource file and a Swift test method. The method names replace hyphens with underscores. A pattern whose registry category is template gets a viewport flag. The format! macro fills a large raw string, where doubled braces stand for literal braces. Four more tests from the pack are added after replacing a module placeholder.

```mermaid
flowchart LR
A[pack fixtures] --> B[fixture json files]
A --> C[test methods]
C --> D[PatternSnapshotTests]
E[excluded list] --> C
```

## The generated app file
Lines: 1192-1518
AUTHENTICATED_PAGE_SWIFT is a const string for a boundary view that mounts a page only for a signed in viewer and otherwise sends the viewer to the declared sign in route. generate_app_file builds the root. It makes one switch case per page path. A page whose access is Authenticated is wrapped in AuthenticatedPage, and the helper text is included only when some page is gated. A fixed case for the host sign in route comes next and a default of EmptyView.

The big format! string defines GeneratedApp, with a NavigationStack, a ProgressView while the kernel loads, theme environment values, and an alert. GeneratedPage picks live traits, splices content, renders slots and stacks several main writers vertically. Event handling sends a NAVIGATE event to navigation first and every other event to the view model, using the trait named by the payload's envelope. Overlays are placed by slot role: modal and drawer as sheets, overlay as a full screen cover, and hud, toast, sidebar and floating as SwiftUI overlays.

```mermaid
flowchart LR
A[GeneratedApp] --> B[NavigationStack]
B --> C[GeneratedPage]
C --> D[main body]
C --> E[overlay slots]
A --> F[AuthenticatedPage]
```

## Resolved schema and the Swift type renderer
Lines: 1520-1800
generate_resolved_schema_file writes the canonical JSON of the resolved schema into the app's Resources, with a JSON error object as the fallback through unwrap_or_else. type_for_field uses effective_type as the single owner of optionality and overrides an enum field's type with a generated enum name.

SwiftRenderer holds a context name, a reference to the hoisted list, a reference to the names, and an optional cycle. The lifetime parameter a says those references must live at least as long as the renderer. The constructors new and rooted and the method child build variants, and reaches_root asks the cycle whether a type loops back.

SwiftRenderer implements TargetTypeRenderer with the associated type Out set to String. Each method maps one kind of type: string, number as Double, integer as Int, boolean as Bool, dates as String, json as AnyCodable, arrays as bracket lists and maps as dictionaries. struct_ty hoists a named struct and returns its name. union_ty hoists an enum with associated values and a hand written Codable decoder that tries each arm in order.

```mermaid
classDiagram
TargetTypeRenderer <|-- SwiftRenderer
SwiftRenderer --> CycleRoot
SwiftRenderer --> HoistedTypeNames
```

## Faithfulness classes and default literals
Lines: 1801-1919
The rest of the same trait impl holds classify methods. Each returns a TypeMappingClass: Faithful, Widening or Lossy. Integer, boolean and string are Faithful, number and date are Widening because Double and String carry more than the type says, and json and sexpr are Lossy. Containers inherit from what they hold, and a map combines key and value with meet. A struct with extra properties is Lossy. classify_oir_type is a public function that runs classify_type with a throwaway renderer. Three cfg(test) helpers render types for tests.

SwiftLiteral is a unit struct implementing TargetLiteralRenderer. It prints defaults as Swift literals: nil, true, integers, a Double that always shows a fractional digit, quoted strings, dot member enum cases, bracket arrays and dictionary literals, and dot arm calls for union values. A default for a struct, json or node declines, and the field then has no initial value.

## Test helpers and the generated Swift checks
Lines: 1921-2220
The test module is behind cfg(test), so it is compiled only for cargo test. Most tests generate Swift text and assert that substrings appear, which is a way to check generated code without a Swift compiler. The first tests cover enum case names for operators, dotted values and Swift keywords. Others check text defaults for node fields, map defaults, and literal union lists.

Helper functions build small OirModule values: trait_rendering_main creates a trait that renders a stack into main, embedding_module and awaiting_module build the inputs for embedding and await render tests. Tests check the await render table, painted row sets through the kernel resolver, the skeleton shown after a busy delay, the embedded trait set, the splice reading trait content, and that os effects are never silently emitted by the client.

## Entities, named types and events in tests
Lines: 2221-2700
These tests use small helpers such as entities_file and events_swift that run IosBackend::generate and pick one file out of the result by path. They check that a named map alias becomes a typealias, that a struct reaching itself is boxed in Indirect while arrays and dictionaries are not, that a self reaching union becomes an indirect enum, that an id is optional, that duplicate entities are declared once, and that qualified names with double colons turn into one identifier.

Event tests check that one Codable payload struct exists per event with sorted fields, that a void event makes none, that a trait with config knobs gets a Config struct with defaults, and that a missing knob decodes to its declared default. Other tests check the list of generated files, that resolved_schema.json and language.json are emitted only when attached, that the API client posts to the canonical orbital route, that the server leg URL comes from the wire orbital, and the live push stream.

## View model, navigation and effect handler tests
Lines: 2701-3320
These tests read the generated view model text. They check that it holds a theme from the kernel snapshot, that traits with INIT are listed in declaration order, that the mount is declared before any INIT, and that the kernel handle is owned by the view model. They check that the resolved schema loads off the main thread after the language is installed, and that a server leg is posted only when the kernel produced one, with three failure paths each ending in restore.

Further tests pin the navigation design: the stack root is the start page, one navigationDestination exists, each declared route appears once, unmatched routes render nothing, and the initial route environment variable is only read inside a debug block. They check the not found page, the root replacement helper, service config output, and that the effect handler has a case for every client effect kind listed in orbital_core_base::effect_types. Others check that render-ui indexes content by the source trait and that emit reaches the bus before it redispatches.

```mermaid
flowchart LR
A[test] --> B[generate file]
B --> C[Swift text]
C --> D[assert contains]
```

## Type walk and default tests
Lines: 3321-3600
A characterization test pins every arm of the OirType to Swift walk: string, number as Double, integer as Int, dates, trait, sexpr, reference as String, containers, optionals that never double up, structs and unions that hoist named declarations. Another test checks that a union decodes a bare primitive arm.

Further tests check that a row field is a struct while a reference field is an id, that an entity named like a Swift type is renamed with the suffix Entity at declaration and at use, that a reference classifies as Widening, that an optional wrapper renders a single question mark, and that enum, integer, number and array defaults print correctly. The last test in this range shows that a default which cannot fit its type becomes the mismatch marker comment, never a panic or a dropped default.

## Page, auth and sign-in tests
Lines: 3601-4020
inside_debug_block is a small helper that counts #if DEBUG against #endif before a position, so tests can prove an override sits inside a debug block. The tests check that a page passes every bound trait, that main writers are tracked in first write order, that one writer renders directly and many stack, and that the active trait follows the latest writer.

They check that the API base URL, auth token and emulator host overrides exist only in debug builds and that the baked URL stays the default. A group of native sign in tests checks the session restored before the first INIT, identity changes that reconnect live push, the host sign in route and that auth code never routes from auth state. A page access group checks the boundary, the gated only trait mounted when the page mounts, and that public pages are never gated. A theme mode test checks the toggle goes through the kernel.

## Slots, snapshots and the frame loop
Lines: 4021-4474
fold_arm returns a slice of a string between two markers, a borrowed view with a lifetime tied to the input. Tests use it to inspect one branch of generated Swift. They check that every server leg failure restores, that a success never restores, that the floating slot adds no hit area, that page bodies are full bleed with the theme background, and that every overlay slot is stamped with its canonical name.

Further tests check that NAVIGATE reaches navigation before the kernel, that sign out, sign in and consent are host asks answered by the view model with typed failures, and that the single navigation entry is shared. Snapshot tests check the shared column width and tolerance, the hosting window and settle time, and that viewport layout follows the registry tier instead of the pattern name. Frame loop tests check that the display link loop drives the kernel clock, is skipped when no tick exists, and pauses in the background.

```mermaid
stateDiagram-v2
[*] --> Foreground
Foreground --> Background : scene inactive
Background --> Foreground : scene active
```

## Remaining tests and how the crate uses this file
Lines: 4475-4574
The last tests check that an excluded pattern gets no snapshot method but keeps its fixture, that a capturable pattern keeps its method, and that a live trait view reports its presence to the kernel from its SwiftUI appear and disappear callbacks. Payload tests check that a key not marked required becomes optional and that a literal union field hoists an enum named from its context. Naming tests check that a hoisted type never takes a name the program declares, adding a numeric suffix, and that a union case named like its model does not shadow the model.

Outside this file, the crate root re-exports IosBackend, classify_oir_type, ios_snapshot_excluded and IOS_SNAPSHOT_EXCLUDED. The shell_program module builds an IosBackend with the resolved schema and language and passes it to write_project. The shell module supplies to_package_name, and the pack module supplies the renderer sources and fixtures.
