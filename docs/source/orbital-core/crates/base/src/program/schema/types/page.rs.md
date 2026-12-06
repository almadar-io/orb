## What this file is for
Lines: 1-136
page.rs defines the page side of the schema: a page definition, its metadata modifiers, site-wide metadata, and the domain and design hints. It is a submodule of the schema types module, and the parent re-exports its public items.

PageDefinition is the route or protocol page. It uses deny_unknown_fields so unknown keys are a read error. Required fields are name and path. Everything else is Option or a defaulted Vec: an id, a protocol word such as http, stdio or boot, an address expression for a protocol page, forwarded config knob names, view type, primary entity, initial and not-found flags, the traits active on the page, deprecated sections, a nav icon, label and roles, the access, indexing, title and description modifiers, the source page and translationOf for language alternates, a share image, and a head stamped by the compiler. Many names are renamed to camelCase for the wire format.

NavEntry is a plain struct of href, label, icon and roles. nav_entries builds the app's nav list from a set of pages. Its parameter is impl IntoIterator over references with a named lifetime. It chains filter_map with the path PageRef::as_inline, passed as a function path, and filter with is_route. A let-else skips pages with no label. A HashSet tracks seen paths, and insert returns false for a duplicate, so the first page on a path wins. Pages with a colon in the path are skipped.

```mermaid
flowchart LR
A[PageRef list] --> B[as_inline]
B --> C[is_route filter]
C --> D[label and path checks]
D --> E[NavEntry list]
```

## Tests and route helpers
Lines: 137-236
A nested test module, nav_entry_tests, is compiled only under cfg(test). It parses page lists from JSON, and checks that nav_entries returns only labelled root routes, once per path and in order, and that protocol pages are skipped.

The impl of PageDefinition gives is_route, true when there is no protocol, and protocol_name, which returns the protocol or the crate's ROUTE constant, with as_deref and unwrap_or.

PageAccess and PageIndexing are small Copy enums that are lowercased in JSON. PageMeta is an untagged enum of a literal string or a PageMessage. PageMessage is a tuple struct of an I18nHead and a key string, which serializes as a two element array. I18nHead has one variant renamed to i18n/t, so the array reads as the i18n/t call. PageMeta::message builds one, and resolve takes a lookup closure of type impl Fn that returns an optional borrowed str, with the lifetime a tying the answer to either self or the lookup.

## Modifiers, head and site metadata
Lines: 237-332
PageModifiers collects the modifiers that a pages remap entry may declare for one imported page: access, indexing, title, description, translation, nav label, icon, roles and image. It derives Default and PartialEq.

HOST_SIGN_IN_ROUTE is the constant slash login, a route every host provides itself. is_host_sign_in_route compares a path with trailing slashes trimmed.

LocaleAlternate pairs a locale and a path. PageHead holds a resolved title, description, list of alternates and share image; the compiler stamps it into routes.json. SiteMeta holds app-level modifiers: origin, icon, name, image, sign-in route and entry routes. is_empty compares self with the default value using the PartialEq derive.

## Sections and hints
Lines: 333-380
SectionDefinition and PatternDefinition are marked deprecated in favor of render-ui effects. A section holds an optional slot, pattern and props object. DomainContext holds a category, a vocabulary map and a request fragment. DesignHints holds a style and UX hints.

OrbitalSchema and Orbital in sibling modules hold these types: an Orbital has a list of PageRef values and optional DomainContext and DesignHints, and the compiler and the hosts read the page and site data when building routes.
