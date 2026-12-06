## What this file is for
Lines: 1-46
This is the largest file of the orbital-shell-android crate. It is the code generator behind the Android shell: given an OirModule, the compiler's intermediate representation defined in orbital-core-base, it produces the Kotlin source files of a Jetpack Compose app as strings. The file ends with a very large cfg(test) module that pins what the generated Kotlin must contain.

The imports show where the pieces come from. Backend, GeneratedFile and GeneratedOutput are the generator interface from orbital-core-base. The ir module gives the type walker render_type, the literal renderer traits TargetTypeRenderer and TargetLiteralRenderer, and the data types OirEntity, OirField, OirType and TypeMappingClass. The str_utils functions handle identifier casing and escaping.

AndroidBackend is a struct deriving Debug, Default and Clone. It holds two optional fields: resolved_schema, the schema with every uses import inlined, and language, the installed language bundle as text. Option expresses that a caller may or may not attach them. The new function calls Self::default. The with_resolved_schema and with_language methods take self by value, set the field and return self, the builder pattern, which lets calls chain without borrowing.

## The Backend implementation
Lines: 48-111
The Backend trait has two methods in this implementation: generate and name. A trait is a promise of methods that other code can call without knowing the concrete type. name returns the static string android.

generate builds a vector of GeneratedFile values and a vector of warnings. It computes hoisted_type_names once, then pushes a file from each generate function: the entities file, events, services, the API client, slot role, effect handlers, view model, await renders, the pattern renderer type and the fallback renderer. It then extends the list with the renderer pack's sources, using an iterator chain: iter, filter that drops anything under PACK_TESTS_PREFIX, and map that prefixes each path with patterns/core. A closure takes each pair by reference and the map clones the content.

After that come the bridge test files, the snapshot test file, the app file and the activity file. The resolved schema and language are added only when present, using if let. Four warnings are added when the module has no entities, services, traits or pages. The result is a GeneratedOutput struct.

```mermaid
flowchart LR
A[generate] --> B[Kotlin source files]
A --> C[Pack sources]
A --> D[Test files]
A --> E[Optional assets]
A --> F[Warnings]
```

## Entity classes and Kotlin names
Lines: 113-338
hoisted_type_names builds a HoistedTypeNames value from the module's named types and its entity classes, so that Entities.kt and Events.kt, which share one Kotlin package, never hand out the same name twice. The map over keys and the chain of a second iterator show Rust's lazy iterator adapters.

generate_entities_file starts the Kotlin text with a package line and imports. A RefCell holding a vector collects hoisted declarations. RefCell gives interior mutability: it lets code mutate through a shared reference, checked at run time with borrow and borrow_mut instead of at compile time. Each named type is rendered, and when the rendering differs from its identifier a typealias line is added. Then every entity is written by generate_entity_in.

KOTLIN_RESERVED_TYPES is a constant slice of names such as Result and Text. kotlin_entity_type turns an entity name into PascalCase and appends Entity if it collides, because a class called Result would shadow the standard library. kotlin_enum_decl and kotlin_enum_member write enum classes with SerialName attributes so the wire value stays the original text.

generate_entity_in writes nested enums first, then each field as a val with a SerialName, optional marking and a default rendered by render_default_in. A mismatch becomes a marker text, not a panic. The entity's id is always an optional string. payload_type_local rewrites a reference to a foreign entity into the raw node type with a recursive match over the OirType enum.

## Event payloads, config classes and type rendering
Lines: 340-497
generate_events_file emits one serializable class per event that carries a payload, named from the trait and the event key, with fields sorted because a BTreeMap keeps its keys in order. Each trait that has config knobs also gets a class ending in Config, with defaults taken from the knob. The code shows how an optional field in Kotlin becomes a type ending in a question mark with a null default.

oir_type_to_kotlin_with is a thin wrapper that builds a KotlinRenderer and calls render_type. type_for_field returns a pair: the type to render and whether the position is optional. It reads the field's effective type once so an Optional wrapper and a required flag set to false never produce a double question mark.

```mermaid
flowchart LR
A[generate_events_file] --> B[payload classes]
A --> C[Config classes]
B --> D[oir_type_to_kotlin_with]
C --> D
D --> E[render_type]
```

## Services, API client and runtime tables
Lines: 499-720
generate_services_file loops over service references. A let-else statement skips a reference that is not inline. A match on ServiceDefinition has an arm for Rest, Socket and Mcp, each writing a data class with defaults taken from the definition, and escape_double_quoted protects the string literals.

generate_api_client_file pulls the Kotlin text in at compile time with include_str from a template file. generate_slot_role_file returns a raw string literal holding the SlotRole enum and the slotRole function, which classify a slot name into main, sidebar, drawer, modal, overlay, toast, hud and floating roles. The comment says it mirrors the kernel's own slot_role. generate_effect_handlers_file also uses include_str.

The next functions build Kotlin expressions as strings: kotlin_initial_states_table makes a mapOf from each trait's initial state, falling back to the first state or idle; kotlin_embedded_traits_set lists traits embedded by a sibling; declares_init checks for an INIT event; kotlin_traits_with_init_set lists traits that start on mount, minus the gated-only ones; kotlin_gated_page_traits maps each gated page path to its traits. The helpers lean on functions from orbital_core_base::ir, which this file does not define.

## The view model, fallback renderer and gate
Lines: 722-876
generate_await_renders_file serializes the compiler's await-render rows to JSON after filtering out portal slots, escapes the dollar sign for Kotlin and substitutes the text into a template at the placeholder ROWS. generate_view_model_file finds the first REST base URL, defaulting to the emulator host alias 10.0.2.2, and fills a template with format! using named arguments.

generate_pattern_renderer_type_file emits a Kotlin typealias for a composable renderer function. generate_fallback_renderer_file emits FallbackRenderer, which shows a placeholder card only in a debuggable build and logs each unknown pattern once. AUTHENTICATED_PAGE_KOTLIN is a constant raw string with the AuthenticatedPage composable: a page behind access authenticated composes only for a signed-in viewer, otherwise it navigates to the declared sign-in route.

## Building the app file
Lines: 878-1103
generate_app_file computes the app name, the start route and the sign-in route, then maps every page to a composable route line. Pages with authenticated access are wrapped in AuthenticatedPage. The generated file includes the host sign-in route, and the not-found navigation fallback is added only when the module declares a not-found page.

The large format! call holds a raw string of Kotlin. Because format! treats braces as placeholders, every literal Kotlin brace is doubled. The GeneratedApp composable starts all traits once, opens the initial route, runs a frame loop only while the app is resumed, and collects four flows: navigation events, root replacements, notifications and session refresh. It wraps the app in AlmadarTheme and provides composition locals for the theme mode, canvas theme and motion. Until the kernel is ready it shows a progress indicator, then a NavHost.

```mermaid
sequenceDiagram
participant App as GeneratedApp
participant VM as OrbitalViewModel
participant Nav as NavController
App->>VM: initAllTraits
VM-->>App: isReady
App->>VM: openInitialRoute
VM-->>Nav: navigationEvents
```

## Slots, pages and the page body
Lines: 1104-1339
The template continues with SlotContent, which looks up a renderer in CorePatternRegistry by the node's type and routes events. A NAVIGATE event goes to the view model's navigate; every other event is sent with the source trait read from the envelope, falling back to the page's trait.

GeneratedPage collects the slots, trait content, main order and last main writer flows. It decides which traits are live, splices trait references into content with spliceContent, and picks slots by SlotRole for the modal, drawer, overlays, toast, hud, sidebar and floating layers. The drawer state follows whether a drawer slot is filled. The Dialog for a modal sits outside the page box. slotEnterKey, PageBody and PageSlots finish the template: the page scrolls vertically and publishes its viewport height, one live trait fills the width, and several stack with a 24 dp gap.

## The activity and the resolved schema
Lines: 1341-1393
generate_generated_activity_file returns a raw string for GeneratedActivity, a ComponentActivity. Launch extras for the API base URL, the initial route, the auth token and the auth emulator host are read only when the app is debuggable, before the view model exists. generate_resolved_schema_file serializes the schema with to_canonical_string, a stable form of JSON, and on failure writes a JSON error text, then places the file under the assets folder where the app's AssetManager reads it at run time.

## The Kotlin type renderer
Lines: 1395-1588
KotlinRenderer borrows a hoisted list and a name table with the lifetime parameter a, so it can hold references without owning them. It implements TargetTypeRenderer, a trait defined in orbital-core-base with an associated type Out set here to String. Each method renders one kind of type: string becomes String, number becomes Double, integer becomes Long, json becomes JsonElement, array becomes List, map becomes Map and optional adds a question mark.

enum_ty hoists an enum declaration when the name is a literal union. struct_ty builds a child renderer for each field with a positional name and hoists a data class, or a plain class when the struct has no member, because Kotlin refuses an empty data class. union_ty builds a sealed class with a hand-written serializer that tries each arm in declaration order. Each arm is either a data class or a wrapper with a value field.

## Faithfulness classes and default literals
Lines: 1590-1801
The classify methods return a TypeMappingClass, an enum with Faithful, Widening and Lossy. Integers, booleans, strings and rows are Faithful, numbers and dates are Widening, json and sexpr are Lossy, and maps take the meet of key and value. classify_oir_type is the public function that walks a type with these rules; it is re-exported from the crate root.

The test-only helpers oir_type_to_kotlin and oir_type_to_kotlin_hoisted follow. KotlinLiteral implements TargetLiteralRenderer, which renders default values: null, bool, integer with an L suffix, number always with a decimal point, strings escaped, enum members, listOf, mapOf and union arms. Where Kotlin has no literal, the trait's default returns None, so no default is written.

```mermaid
classDiagram
TargetTypeRenderer <|-- KotlinRenderer
TargetLiteralRenderer <|-- KotlinLiteral
KotlinRenderer --> TypeMappingClass : classify
KotlinRenderer --> HoistedTypeNames : names
```

## Identifier helpers and extra snapshots
Lines: 1803-1866
KOTLIN_KEYWORDS lists words that cannot be used as names, and kotlin_identifier passes them to sanitize_identifier. kotlin_constant_suffix turns a pattern name into an upper snake constant. kotlin_raw_string_escape replaces the dollar sign, the only character that a Kotlin triple-quoted string would interpret. PATTERN_SNAPSHOT_COLUMN_WIDTH is 358, a 390 dp phone minus 16 dp padding on each side.

ANDROID_EXTRA_SNAPSHOTS is a public constant slice of six-string tuples. It holds the one Android-only snapshot, image-svg, which renders the image pattern from a staged svg file so the Coil SVG decoder is exercised.

## Snapshot tests and bridge tests
Lines: 1868-2037
generate_pattern_snapshot_test_file builds a Roborazzi test class. It loops over the pack's fixtures, writing one test method and one raw-string constant per fixture, then the same for each extra snapshot. A large format! raw string holds the class. Every test lays the pattern out in one fixed-width box, draws canvases once into a bitmap, and compares the capture to a stored image with a change threshold of one percent.

PACK_TESTS_PREFIX and BRIDGE_TEST_FILES name pack sources that belong to the unit tests. generate_bridge_test_files maps each file name to a GeneratedFile, and panics with a message if the pack lacks it, since that is a packaging bug, not user input.

## Tests of the view model, await renders and embedded traits
Lines: 2039-2272
The tests module starts with helpers that build small OirModule values. Each test generates a file and checks the Kotlin text with assert and contains, which pins the generator's output, a technique sometimes called a characterization test.

The first group checks that the toast slot renders its pattern and that a Dialog gets its own test-tag root, that the await-render table embeds the compiler's predictions and leaves out portal slots, that row-set markers resolve through the kernel in one place, and that a predicted skeleton appears only after the busy delay. Another group checks that effect handlers post every emit to the renderer bus before the event reaches the callback, using find positions to prove the order, and that an embedded trait stays out of the main stack but is kept for the splice.

## Tests of effects, entities and named types
Lines: 2273-2700
These tests check that os effects never reach generated code, because this shell runs in kernel mode, and that the backend name is android. Then they cover Entities.kt: an empty record becomes a plain class, a union arm that wraps a hoisted union does not shadow it, a map alias becomes a typealias, a qualified alias like std-foo::Bar becomes one identifier, and duplicate entities are declared once.

The payload and config helpers follow: a free name is taken when the program already declares one, so an extra suffix 2 appears. Events tests check sorted fields, one config class per trait with knobs, and no class for a void event. The generate tests check the list of file paths, that resolved_schema.json and language.json appear only when attached, and that the registry names known patterns.

## Tests of renderers, entities and the view model kernel
Lines: 2701-3207
The first tests check that the fallback renderer is debug only and logs once, that native renderer files exist, that the registry routes canvas patterns to the GPU renderer, and that the GPU bridge files load the native library. Entity tests check optional numbers render a single question mark, enums, defaults and Long literals.

The view model tests pin the design of the generated OrbitalViewModel: it owns one kernel handle, dispatches under a Mutex, posts a server leg only when one exists, restores the earlier snapshot when the server rejects it, applies a server response without echo, installs the language before creating the kernel, seeds initial states, calls initAllTraits once, and routes client effects through EffectHandlers. They also check that failures are logged and shown, that content is spliced by the trait reference contract, and that the theme comes from the kernel snapshot.

```mermaid
sequenceDiagram
participant VM as OrbitalViewModel
participant K as OrbitalKernel
participant API as OrbitalApi
VM->>K: dispatch under lock
K-->>VM: result and server legs
VM->>API: postServerLeg
API-->>VM: response or error
VM->>K: apply or restore
```

## Tests of the app file and type naming
Lines: 3208-3499
These tests check navigation in App.kt, a single call of initAllTraits, splicing before rendering, envelope-based event routing, and service config output. Reference fields render as the id string, while row fields render as the entity class.

Others cover an entity named like a Kotlin type, which is renamed with an Entity suffix at both the declaration and every reference, enum defaults, Long literals, number defaults with a decimal point, a nested struct with an optional child that must not render two question marks, and a literal type mismatch that produces a marker instead of panicking.

## Type matrix and union tests
Lines: 3500-3675
kt_ty and the char map test pin every leaf and container arm of the renderer byte for byte, including the hoisted struct and union text with their serializer objects. Nested structs get positional names such as CtxGeo. The default tests check that a string default on a union field builds the arm constructor under the alias, and that a number fits no arm, which gives the mismatch marker.

## Slot role parity and effect handler checks
Lines: 3677-3947
slot_role_kotlin_parity_with_orbital_core loops over a table of slot names, expected kernel roles and the exact Kotlin arm text. It asserts both that the kernel function core_slot_role returns the role and that the generated when block contains the arm, so a typo in either place fails that entry. A tuple slice of three values is the table type.

Further tests check that SlotRole.kt is emitted, that App.kt handles every slot role with a Dialog and a ModalNavigationDrawer, not a duplicate bottom sheet, that null content removes a slot, that EffectHandlers has an arm for every kind in CLIENT_EFFECT_KINDS, and that each generated file imports the json extensions it uses.

## Main writer order, debug extras and native sign-in
Lines: 3949-4170
These tests check that live main writers are kept in first-write order, that a page binds every trait and stacks live writers, that the active trait follows the latest writer, that the root exposes test tags as resource ids, and that envelope routing depends on the splice stamp.

The debug extras tests assert ordering with find positions: the API base URL, auth token and emulator host extras are read inside the debuggable gate and before setContent. The native sign-in tests check that the stored session is adopted before live push and before the first INIT, that an identity change reconnects live push, that the persona token keeps the stored session out, and that the host sign-in route is in the NavHost.

## Page access, theme mode and server legs
Lines: 4171-4500
Page access tests use access_module and gated_trait_module helpers. An authenticated page composes through AuthenticatedPage with the declared sign-in, a gated-only trait starts when its page mounts, an ungated app starts every trait, and a missing sign-in route means denial navigates nowhere. The theme mode test checks the toggle goes through a composition local and the kernel, not through the event bus.

The server leg tests check that follow-on legs a fold owes are posted in order, that every failure branch restores and the success branch never does, and that one function folds each response. The layout tests check that the floating layer fills the page without consuming touches, the page scrolls like a web document, and slots are stamped by canonical name.

## Navigation, host asks and sign-in answers
Lines: 4501-4707
The first test proves NAVIGATE is routed before kernel dispatch. The sign-out and sign-in tests show that auth/sign-out and auth/sign-in are host-ask client effects answered by the view model, which returns the answer to the asking trait on the route it declared, with a failure carrying an error, kind and key. auth/consent is answered as unavailable by name, because no Custom Tabs flow exists.

The navigation tests check that an undeclared route is logged by the single sink and sent to the not-found page when one exists, that the initial route extra is read only when debuggable and replaces the back stack root with popUpTo, and that the start destination is the initial page, otherwise the first.

## Snapshots, frame loop and literal tests
Lines: 4708-4827
These tests check that snapshots use one 358 dp column and a strict threshold, and that the svg image snapshot waits for the async decode only when it opts in. They check the frame loop: the kernel's frame call output folds through the same dispatch fold as a tap, the loop runs only when the app has ticks and is resumed, and pause is in a finally block so it also runs on cancellation. The bridge test checks the native frame symbols exist, and another test checks that a live trait reports its presence through DisposableEffect.

## How the crate uses this file
Lines: 4828-5027
The last tests cover payload nullability, a hoisted enum for a literal union in a payload field, legal Kotlin identifiers for operator members such as the double equals sign, a text default of a node field as a JsonPrimitive, an optional entity id, map defaults as mapOf, and lists of literal union members.

The rest of the crate uses this file through the crate root, which re-exports AndroidBackend, classify_oir_type and ANDROID_EXTRA_SNAPSHOTS. The shell module, defined elsewhere, drives AndroidBackend, and pack.rs supplies the renderer pack this file reads. The generated Kotlin leans on templates under hosts and runtime that this file includes at compile time.
