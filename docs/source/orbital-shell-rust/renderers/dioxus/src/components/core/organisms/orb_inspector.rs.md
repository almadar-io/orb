## What this file is for
Lines: 1-34
This file is the Dioxus renderer for the orb-inspector pattern, a side panel that shows details of a selected node or pattern in an Orbital program. It sits among the organisms of the Dioxus renderer in the Rust shell.

The imports bring in cn, js_string, pattern_spec and the renderer trait and view, plus the registry, helpers and Value. BOX is a class string that strips background, rounding and shadow. OrbInspectorRenderer is a unit struct with a NAME constant, and InspectorProps derives Props, Clone and PartialEq. The helper small builds a small typography spec from a class and some content.

```mermaid
flowchart LR
A[OrbInspectorRenderer] --> B[Inspector]
B --> C[pattern_tree]
B --> D[token_contract]
C --> E[tree_value]
```

## Token contracts and value display
Lines: 35-94
token_contract returns a static slice of static strings. Its return type is a reference with a static lifetime, which means the data lives for the whole program, so the function can hand out a borrowed list without allocating. A match on the pattern type gives the CSS variables that pattern depends on, for button, badge, card, input, typography, divider, avatar, alert, modal and toast, and an empty slice for anything else.

tree_value renders one value of a pattern config. It matches on the Value enum with guards. A string that starts with an at sign is coloured as a binding, and other strings are shown in quotes. An array whose first item is a string with a slash is shown as an expression in brackets, and other arrays are joined with commas. An object shows a fixed marker, and the last arm shows any other value through js_string. Match guards add an if condition to a pattern.

## The pattern tree
Lines: 96-138
pattern_tree draws a config recursively. Two let-else statements return an empty element unless the config is an object with a type string. It collects up to five other entries with filter, take and map, and the children array if present. The depth sets the left padding, twelve pixels per level.

The rsx shows the type as a title, then each key and value pair, then calls itself for each child with depth plus one. Recursion in Rust works like any function call, and each call borrows the registry and view.

```mermaid
sequenceDiagram
participant I as Inspector
participant P as pattern_tree
participant V as tree_value
I->>P: config at depth 0
P->>V: each entry
P->>P: each child at depth plus 1
```

## Inspector state and header
Lines: 140-222
Inspector is the component. It reads the node, the user type, the default tab and the selected pattern from props. A signal named active holds the current tab. A series of get_string_or calls pull orbital name, trait name, event, from and to states, entity name, effect types, patterns and guard from the node.

Because inspector_has_content is a fixed false, the inspector tab is never shown and the design tab shows in its place. The header title is a match over Option: the pattern type, a transition label or event when a trait is selected, or the orbital name. The tab list is an array of pairs, filtered so that the code tab appears only for the architect user type. Many class strings are built with cn.

## Tab bodies
Lines: 224-367
The body is a match on the shown tab. The code tab for the architect shows an empty box. The prototype tab shows a transition arrow drawn as an svg with a marker, the trait and entity line, the event name, the guard text and a numbered list of effects, each section guarded by the architect and expanded flags.

The default arm builds a styles section. With no pattern selected it shows a hint, and with one it shows the pattern name and the tokens from token_contract. For the architect it also lists each render-ui entry as a slot name and a pattern_tree. The shape of the match is that each arm returns an Element built by rsx, so the arms have the same type.

## Final markup and crate use
Lines: 369-414
The final rsx draws a header with the title and a close button, a tab bar, and a scrolling body. The close button's onclick closure sends the onClose event to the sink when both exist, using a tuple of Options in an if let. Each tab button sets the active signal with a cloned string. The closure captures by move.

The DioxusPatternRenderer impl names the pattern orb-inspector and mounts Inspector. The crate registry registers this renderer by name, and the typography pattern it draws with is defined elsewhere.
