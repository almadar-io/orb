## What this file is for
Lines: 1-28
This module derives the structural half of a behavior package's index. A behavior package is a tree of lolo programs, and this file works out from the tree and from the comment headers of each file which behaviors the package ships, what topic and level each one has, how it is exposed, which capabilities it declares and how it is described. The program-side half, which needs lowered programs, lives in the CLI crate, as the module documentation says.

There is no index file on disk. The old registry JSON held the same values, produced by a TypeScript extraction, and the rules here are ported one to one from that extraction. The module sits in the lang part of the base crate and leans on the sibling behavior_packages module for BehaviorPackage, DiscoverError and index_registry_source.

The imports show a few Rust habits. A cfg attribute pulls in the std prelude only when the std feature is off, which is how the crate supports no_std builds. BTreeMap and HashSet come from collections, Path and PathBuf from std::path, and from_json_str comes from the crate's own json_value module.

```mermaid
flowchart LR
A[BehaviorPackage] --> B[indexed_files]
B --> C[IndexedFile]
C --> D[topic and level]
C --> E[resolve_exposure]
F[Lolo header] --> G[header_tags]
G --> E
```

## Tiers, levels and IndexedFile
Lines: 20-102
TIER_DIRS and EXPOSURES are public constant arrays of string slices whose lengths are part of their type, four tier names and five exposure names. HAND_AUTHORED_FILE is a private constant naming the file that blesses hand-authored boards.

Level is a plain enum with Atom, Molecule and Organism. It derives Debug, Clone, Copy, PartialEq and Eq, so it is cheap to pass by value and comparable. as_str and tier both take self by value and match on it, returning a static string slice. A match must cover every variant, so adding a level forces both functions to change.

IndexedFile holds a name, a path and the directory names between the registry root and the file. topic returns an owned String and matches on a tuple of two Option references, using a guard to give ui a two-part topic like ui/core. level looks only at the direct parent directory: molecules and organisms give those levels and anything else is an atom. tier returns a borrowed str whose lifetime is tied to self, either the parent directory when it is a tier name or the level's tier. tiered_topic is private and uses rposition to find the last tier directory, returning a slice of the directory list before it, or an empty slice. Returning a slice avoids a copy.

## Finding the files of a package
Lines: 104-138
indexed_files takes a reference to a BehaviorPackage and returns a Result with a Vec of IndexedFile or a DiscoverError. It asks index_registry_source for name and path pairs, filters them through the package's ships method, which applies the files allowlist, sorts by path, and maps each pair through indexed_file_at. The question mark operator returns early on error. The pipeline is an iterator chain: into_iter, filter, collect, then another chain to map.

indexed_file_at derives the directory list. It takes the path's parent, strips the registry root with strip_prefix, walks the components, keeps only Normal components that are valid UTF-8 and collects them. and_then and map work on Option, and unwrap_or_default gives an empty vector when the path is not under the root. indexed_names simply collects the names into a HashSet.

## Reading the lolo header
Lines: 140-234
header_lines returns an impl Iterator of string slices: every line up to the first orbital block. It uses take_while with a closure that checks that a trimmed line begins with the word orbital and that the next character is not alphanumeric or an underscore, so a name like orbitalish does not stop the scan. The impl Iterator return type hides the concrete adapter type while keeping it lazy, and the elided lifetime ties it to the input text.

tag_rest has an explicit lifetime a because it returns a slice of its input. It strips the double semicolon, the at sign and the tag name using the question mark operator on Option, then requires whitespace after the tag. quoted extracts text between quotes, is_kebab checks a kebab-case name and lower_word accepts a lowercase word, quoted or bare.

HeaderTags is a struct with three optional strings and derives Default. header_tags walks the header lines and fills each tag once. An exposure outside EXPOSURES, a pattern that is not kebab-case and an empty capabilities string are returned as Err with a message, not silently defaulted. The error type is a plain String.

## Descriptions
Lines: 236-304
leading_header_comments reads the comment block after an app header, either after its bracket form or after a one-line form, and before the first orbital. It keeps a small state machine in two booleans, header_done and in_bracket, collects trimmed comment text and stops at the first non-comment line. It returns None when there are no comments, otherwise it joins them and normalises whitespace by splitting and rejoining.

build_description chooses a description by priority. The program's own description wins unless it is empty or equals the auto-generated stub that says name as a Function. Next come the leading comments of the lolo text, passed as an Option of a string slice, using and_then to call leading_header_comments. The last fallback is a built string from topic, level and the state pattern. It uses format! and the as_str of Level.

```mermaid
stateDiagram-v2
Scanning --> InBracket : app line opens
InBracket --> HeaderDone : closing bracket
Scanning --> HeaderDone : one line header
HeaderDone --> Collecting : comment line
Collecting --> Stopped : orbital or other text
```

## Exposure
Lines: 306-371
PackageSource is an enum with Std and Io, and of maps a package name to Option of Self, using a match on a string. Two constants list the io topics that are exposed and the io topics whose organisms default to app.

resolve_exposure documents its order in the comment: an explicit tag wins, then templates are internal, then io topics outside the exposed set are internal, then hand-authored files are both, then the ui substrate is palette, then non-ui atoms and molecules are both, then organisms follow per-topic defaults. The function returns Option of String. The line let source = source? returns None early for a package with no declared defaults, so such a package answers only its tags. The final if else chain builds a static answer and converts it with to_string.

## Hand authored boards and lolo paths
Lines: 373-412
hand_authored_behaviors takes a directory and returns a set of names or an error string. It defines an inner function walk that recurses over directories with a mutable reference to the output set. A let else handles an unreadable directory by returning Ok. For each file named HAND_AUTHORED_FILE it reads text, maps IO errors to messages with map_err, parses the text into a BTreeMap from string to serde_json::Value, and inserts the file stem of each entry's board value.

lolo_path_of returns Option of PathBuf. It uses the question mark on the optional lolo_source of the package, clones the root, extends it with the directory names and pushes the file name with the lolo extension. extend works because a Vec of String implements the needed iteration through a reference.

## Tests and how the crate uses this file
Lines: 414-543
The tests module builds IndexedFile values with a small helper and checks each rule. They cover topics, including ui domains and the empty case, levels that follow only the direct parent, header tags that stop at the first orbital and reject bad values, comment extraction in the bracket and old forms, the description priority, every step of the exposure order and hand-authored boards read by file stem. The last test uses tempfile to create a directory, writes a JSON file, and checks that a missing directory gives an empty set and invalid JSON gives an error.

Elsewhere, the CLI's behaviors index calls these functions to list behaviors, and the validator and the catalog read the exposure and capabilities from them. That code is defined in other crates and is not shown here.
