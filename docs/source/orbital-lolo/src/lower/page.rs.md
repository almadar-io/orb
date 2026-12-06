## What this file is for
Lines: 1-57
This module lowers a Page node from the parsed .lolo tree into the page shape the core schema expects. It sits in the lower module of orbital-lolo and starts with use super::*, which pulls in everything the parent module imports, plus the protocols module and ProtocolSide from orbital_core_base.

lower_page_decl is the entry point. It first runs check_protocol, using the question mark operator to return early on error. Then it branches on whether the page has a reference. A page that references another page becomes a PageRef Object. Its trait names are mapped to TraitReference Reference values with every other field left as None, and an empty trait list becomes None, which is the schema convention that absent beats empty. The remaining fields are cloned from the Page. A page with no reference falls through to lower_page.

```mermaid
flowchart LR
A[lower_page_decl] --> B[check_protocol]
A --> C[lower_page]
C --> D[page_name_from_path]
B --> E[check_protocol_word]
```

## Checking the protocol word
Lines: 59-120
protocol_error builds a LowerError Coded value from a static code string and a message. check_protocol returns Ok when the page has no protocol word. Otherwise it looks the word up with check_protocol_word and matches the spec's address against the page's address as a tuple. A protocol that takes no address but is given one yields ORB_P_ADDRESS_UNEXPECTED. A protocol with required address fields but no address, on a page without a reference, yields ORB_P_ADDRESS_REQUIRED, naming the required fields. Matching on a tuple with guards is the Rust idiom for checking two options together.

check_protocol_word reads the protocols table from orbital_core_base, converts its error with map_err, finds the row by name, and turns a missing row into ORB_P_UNKNOWN_PROTOCOL through ok_or_else, which builds the error lazily. A protocol whose side is Client is rejected too, since it is never written as a word. It returns a reference with the static lifetime into the table. written_protocols joins the allowed names for the error message, using filter, map and join.

```mermaid
sequenceDiagram
participant Caller
participant Check as check_protocol
participant Table as protocols table
Caller->>Check: Page
Check->>Table: find protocol word
Table->>Check: spec
Check->>Caller: Ok or coded error
```

## Building an inline page
Lines: 122-202
lower_page creates the page name from three cases in a match on a tuple: an explicit name, a path to derive one from, or a protocol page with neither, which is an error ORB_P_PROTOCOL_PAGE_UNNAMED. It then returns a PageRef Inline holding a PageDefinition. The code sets is_initial and is_not_found to Some(true) only when true, again preferring absent over false, and the traits are always wrapped in Some.

page_name_from_path trims slashes, returns Home for an empty path, and otherwise walks the characters, capitalizing the first letter and the letter after any slash, dash, underscore or colon, and dropping those separators. It shows a simple mutable state flag in a loop.

The Page type and PageRef types are defined elsewhere, in the AST and core schema. Other modules in the crate call lower_page_decl, lower_page, check_protocol_word and page_name_from_path when lowering orbitals.
