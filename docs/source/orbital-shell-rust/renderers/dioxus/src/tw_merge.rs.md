## What this file is for
Lines: 1-38
This file is a Rust port of the tailwind-merge library, the tool the web renderer uses to resolve conflicting Tailwind classes, together with the web's own cn extension. Given a string of classes, it keeps the last class of each conflicting group, so p-4 after p-2 leaves only p-4.

The header says the class-group data is generated into tw_merge_table.rs by a script from the library's own default config, so the data cannot drift from the web, and golden test cases come from another script. The module includes that table with a path attribute on a private mod named table.

The enum V lists validator kinds such as Any, Integer, Length, Number, Percent, TshirtSize and several arbitrary value kinds. It derives Clone and Copy so it can be passed around freely. The enum Def describes a class group definition with four variants: S for a static word, V for a validator, T for a theme key and O for an object of nested definitions. Because Def holds static references, the generated table can live in the binary. IMPORTANT is the exclamation mark that marks important classes.

```mermaid
flowchart LR
A[tw_merge_table] --> B[config]
B --> C[class_group_id]
C --> D[tw_merge]
```

## Number and unit helpers
Lines: 40-276
js_number mimics JavaScript's Number conversion on a string: it trims, returns zero for empty text, handles hex, octal and binary prefixes with from_str_radix, reads a sign, accepts Infinity, then scans digits, a fraction and an exponent by hand over bytes, and finally parses with parse::<f64>. Scanning bytes with an index loop shows how Rust code can work on a string without allocating.

is_number, is_integer, is_fraction, is_length, is_percent and is_tshirt are small predicates built on it. has_unit_at checks whether a CSS unit starts at a position, including viewport and container query units, using closures that capture the remaining bytes. is_length_only finds a digit run followed by a unit, or a calc, min, max or clamp call with a closing parenthesis, and rejects color functions. call_body, is_color_function and is_image test for a function name followed by parentheses, with a slice of names and iterator any.

## Shadows and arbitrary values
Lines: 277-393
shadow_component reads one part of a shadow value, a number with letters as unit or a zero, using an immediately called closure so it can use return inside. is_shadow strips an inset prefix and checks the first two components.

Arbitrary is a struct with a lifetime a, holding an optional label and the inner text of a bracketed value, so it borrows from the input and copies nothing. arbitrary parses the square bracket form, including a label before a colon. arbitrary_check takes a function pointer as test, written fn(&str) -> bool, and applies it unless a label decides. never is a function that always returns false.

The impl block on V adds check, a match over all variants that sends each to the right predicate. This is the one place validator semantics live.

## Building the lookup tree
Lines: 395-459
Node is a trie node: a HashMap from static strings to child Nodes, a list of validators with group names, and an optional group. The Default derive lets entry(...).or_default() make empty nodes. Config holds the root plus two conflict maps.

theme_defs finds a theme entry in the generated table. part walks or creates the path of a dashed string, returning a mutable reference with the lifetime a, which shows how a mutable borrow is passed down a chain. process recurses on Def: S sets a group on a node, V adds a validator, T follows a theme, and O walks nested entries.

config builds all this once in a static OnceLock with get_or_init, so the first call pays and the rest are free.

```mermaid
flowchart LR
A[CLASS_GROUPS] --> B[process]
B --> C[Node trie]
C --> D[Config]
```

## Finding a class's group
Lines: 461-587
group_recursive splits a list of parts with split_first and descends the trie. If a child leads to a group, it returns it. If not, it joins the remaining parts and tries each validator at the node. arbitrary_property_group gives bracket classes like a property in brackets a group name of arbitrary dots followed by the property.

Group is an enum with a Static and an Arbitrary String variant, with an id method returning a borrowed str from both. class_group_id splits on dashes, drops an empty leading part and tries the trie, then the arbitrary property rule.

Parsed holds the modifiers, an important flag, the base class and a postfix position. parse_class_name scans bytes tracking square bracket depth, so a colon inside brackets is not a modifier, and finds the slash for opacity postfixes. sort_modifiers sorts modifiers between arbitrary bracket ones, so hover:focus and focus:hover share an identity. floor_boundary steps back to a valid character boundary.

## The merge function and tests
Lines: 597-735
tw_merge is the public function. It splits the input on whitespace, then walks the classes from last to first. For each class it parses modifiers, looks up the group, and handles postfix fallback. It builds a class id from the sorted modifiers, the important marker and the group id. If that id is already in the conflict set, the class is dropped. Otherwise it is kept, and every group it overrides is added to the set, with extra modifier conflicts when a postfix exists. Unknown classes are always kept. The kept list is reversed and joined, so the original order is restored. Walking backward is what makes the last class win.

The tests load over three hundred golden cases from a JSON fixture with include_str and collect failures, then check cases for last wins, non conflicting classes, modifier scoping, arbitrary values, important markers and unknown classes. The renderer module calls tw_merge from cn, so every class string in the renderers passes through here.

```mermaid
sequenceDiagram
participant C as cn
participant M as tw_merge
participant G as class_group_id
C->>M: class string
M->>G: each class from the end
G-->>M: group id
M-->>C: merged string
```
