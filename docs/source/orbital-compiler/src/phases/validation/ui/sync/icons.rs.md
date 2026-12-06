## What this file is for
Lines: 1-33
This file knows the Lucide icon names so the validator can warn about a wrong icon and suggest a close one. The header says the list is synced from the lucide-react package.

COMMON_LUCIDE_ICONS is a static LazyLock of a HashSet of string slices. Its closure uses include_str to embed the text file lucide-icons.txt into the binary at compile time, then lines, filter and collect build the set. Because include_str gives a static string, each slice has the static lifetime and no copies are made.

is_common_icon normalizes a name and tests membership. normalize_icon_name converts a PascalCase name to kebab case and lowercases anything else, so Plus and plus compare equal.

```mermaid
flowchart LR
A[Icon name] --> B[normalize_icon_name]
B --> C[is_common_icon]
C --> D[COMMON_LUCIDE_ICONS]
```

## Case conversion
Lines: 34-61
is_pascal_case checks that the first character is uppercase and the rest are alphanumeric. It uses chars, an iterator over Unicode characters, and unwrap on the first one, which is safe because an empty name returns first. pascal_to_kebab walks characters with enumerate, adds a hyphen before each capital except the first and lowercases it. kebab_to_pascal is not written here: it is a re-export from orbital_core_base::str_utils, so there is a single definition.

## Finding similar icons
Lines: 62-90
find_similar_icons returns a Vec of icon names with the static lifetime. It maps every icon to a pair of name and score, keeps scores above 0.3, sorts in descending order with sort_by and a closure, truncates to the requested count and maps back to names. partial_cmp on floats returns an Option, and unwrap_or supplies Equal for a value that cannot be compared.

similarity is a simple measure: the number of characters the two names share divided by the larger count of distinct characters. It guards against dividing by zero.

## Tests
Lines: 91-123
The tests check known icons, both cases, normalization of ChevronRight and Trash2, kebab_to_pascal and a suggestion for a misspelled name. How the crate uses it: the sync module re-exports is_common_icon, normalize_icon_name, find_similar_icons, kebab_to_pascal and the icon set for the icon checks in render-ui validation.
