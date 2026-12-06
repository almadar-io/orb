## What this file is for
Lines: 1-93
This is the root module of the compiler's validation phase. Its doc comment says it provides comprehensive validation of an OrbitalSchema and lists the specialised validators it organises: entity, trait, page, effect, render_ui, sexpr, service, binding and icon checks. It owns the shared context, a few shared constants and the single driver function that runs every phase in order.

The file starts by declaring child modules. Some are written as plain mod lines, such as error and value_walk, where value_walk is pub(crate). Many others use the path attribute, as in path equals identity/user_identity.rs followed by pub mod user_identity. That attribute tells the compiler to load a module from a file whose location does not follow the folder name, which lets the folders be grouped by concern, such as circuit, expressions, types and ui, without nesting module names.

After the modules, the file re-exports error types: ErrorCode, Severity, ValidationError and ValidationResult come from the error module, and canonical_operators comes from orbital_core_base. Re-export with pub use makes a short public path for callers.

```mermaid
flowchart LR
A[validation] --> B[effect]
A --> C[sexpr]
A --> D[render_ui]
A --> E[page]
A --> F[7 more modules]
```

## Paths and small types
Lines: 95-146
trait_path builds a readable path for a trait, naming both the orbital and the trait, such as orbitals[0 (App)].traits[1 (Form)]. It matches on TraitReference: an Inline trait gives its name, and a Reference gives the name or the reference string with a fallback of anonymous, using as_deref and unwrap_or chains on Options.

PageInitPayload is a struct deriving Debug, Clone and Default, which stores the required and all field names of a page's INIT event. SchemaLanguage is an enum with English as the default, marked with the default attribute on the variant, and NonLatin carrying a String. should_check_ascii_naming uses matches! to say whether naming conventions apply.

## The validation context
Lines: 148-237
ValidationContext accumulates results across all validators and holds shared lookup data: entity names, entity definitions, trait names and ids, page paths, service names, the schema language, page INIT payloads, extra patterns, the service registry and the installed behavior packages. The doc comments explain why each exists, such as packages being installed and not baked in.

The Default impl is written by hand, because ServiceRegistryData and other members need explicit construction. The methods new, add_error, add_errors, merge, is_valid and into_result are thin wrappers over ValidationResult. add_errors takes impl IntoIterator of ValidationError, a generic argument that accepts any collection or iterator of errors. into_result takes self by value, so it consumes the context and moves the result out.

## Constants and the trait iterator
Lines: 239-351
STD_TRAITS lists standard library trait names, and is_std_trait accepts those or any name starting with std/. field_type_str serializes a field's type with serde and takes its string, giving the lowercase vocabulary the compatibility checks use.

inline_traits returns impl Iterator over pairs of a borrowed TraitDefinition and a path String. It uses enumerate and flat_map over orbitals, and a filter_map with a move closure over each orbital's traits that keeps only Inline ones. The move keyword makes the closure take ownership of the outer index i, which it needs because the closure outlives the iteration step. Reference traits are skipped since the inline phase resolved them earlier.

VALID_SLOTS, VALID_FIELD_TYPES, VALID_VIEW_TYPES and RESERVED_SOCKET_EVENTS are const slices. VALID_FIELD_TYPES is not a copy: it points at core's FIELD_TYPE_NAMES, the one list. VALID_SLOTS mirrors a TypeScript list and a test pins them together.

## The driver
Lines: 353-473
validate_comprehensive_without_services runs the full validation with an empty service registry, for tests. validate_comprehensive_full is the driver. It builds a ValidationContext, stores the options, and calls the phases in a fixed order: collect_names first, then entity field defaults, config types, pages, effects, emit payloads, generic types and union arms, render-ui and finally sexpr validation. Each phase takes the schema and a mutable context and merges its own results into it. Many phase comments remain in the body with no call beneath them, which shows validators that were moved out of this function into other lints. The function ends by calling ctx.into_result.

```mermaid
sequenceDiagram
participant C as Caller
participant V as validate_comprehensive_full
participant X as ValidationContext
C->>V: schema and options
V->>X: collect_names
V->>X: phases in order
V->>C: ValidationResult
```

## Collecting names
Lines: 475-658
collect_names is Phase 1. It builds a trait map and walks every orbital. It registers inline entity names, auxiliary entity names that came from imports, names promised by expects entity declarations through expected_entity_names from the inline phase, trait names and ids, page paths with their INIT payloads, expected page paths from expects page declarations, and service names. At the end it handles lazy pages and sets entity_definitions with entity_definitions_of.

The comments record reasons for each rule. For example an expected entity registers only a name and never a definition, because an expectation carries no field authority. For pages, entry or_default keeps a real page's payload authoritative.

entity_definitions_of builds a map of inline entity definitions, primary and auxiliary. It tracks primary names in a HashSet and uses insert's boolean return to spot a duplicate primary name, then removes duplicated names from the map so field-level checks do not guess which definition is meant.

collect_page_init_payload reads a page's traits, resolving references through the trait map with copied, and collects the INIT event's payload schema into a PageInitPayload, avoiding duplicate names.

## Tests and how the crate uses it
Lines: 660-749
The tests check is_std_trait, the context starting valid and becoming invalid after an error, and the parity test that VALID_SLOTS equals a hand-copied canonical list. A second test module checks that behavior value types are valid field types and that the compiler's list is core's list, with the sized integer names.

The rest of the crate uses this file in several ways: validate_comprehensive_full is the entry point for validating a program, ValidationContext is passed to every phase, and helpers like inline_traits, trait_path and entity_definitions_of are shared by sibling validators, as the sexpr and effect modules show.
