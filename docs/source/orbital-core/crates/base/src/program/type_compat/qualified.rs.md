## What this file is for
Lines: 1-55
This module handles type identity across composed behaviors. A behavior's local type, say T, becomes the program wide type Behavior::T when several behaviors are composed, so two behaviors can each declare T without collision. The module is part of type_compat in the base crate and has no dependency on the relation itself, only on the standard prelude gated by cfg.

TYPE_QUALIFIER is a public constant string slice holding the separator, two colons. qualified_type_name builds the qualified name with the format macro, which interpolates the two arguments and the constant by name. split_qualified_type_name goes the other way: rsplit_once splits at the last separator and returns an optional pair, and a match guard demands that both halves are nonempty, otherwise the name is treated as unqualified. The return type is a tuple of an Option of a string slice and a string slice, both borrowed from the input with one elided lifetime.

type_identifier turns a qualified name into a target language identifier. It splits the behavior name on dash or underscore, drops empty segments, uppercases each segment's first letter with to_uppercase and appends the rest from the Chars iterator as_str. short_type_name returns the second half of the split, and describe_type_name words it for findings, such as Item declared by behavior B.

```mermaid
flowchart LR
A[qualified_type_name] --> B[split_qualified_type_name]
B --> C[short_type_name]
B --> D[type_identifier]
B --> E[describe_type_name]
```

## Renaming inside type spellings
Lines: 57-94
is_name_char accepts alphanumerics, underscore, dollar and dash. rename_type_names takes a type spelling such as Name, [Name], Map<K,V>, Name? or a tuple, and replaces each whole type name that the rename closure answers for, keeping the surrounding structure untouched. The closure is passed as a trait object, dyn Fn from a string slice to an optional String.

The loop uses a peekable iterator over char_indices. It copies non name characters straight to the output. For a name it extends the end index while the next character is a name character, and also steps over a double colon when it is followed by a name character, so a qualified name is read as one word. Slicing the original text by byte index is safe because the indexes come from char_indices and from len_utf8. The word is passed to rename; Some gives the replacement and None keeps the word. Because the scan reads whole words, a longer name such as ItemRow is never partly replaced.

## Tests and how the crate uses it
Lines: 96-174
The tests check that a local type is qualified and splits back, that a qualified type becomes one Pascal case identifier and an unqualified one is unchanged, that findings word the name without the qualifier spelling, and that malformed names such as a leading or trailing separator have no behavior. Rename tests show whole names are replaced inside plain, list, optional, map and tuple spellings, while controls show longer names, primitives and other qualifiers are left alone.

The parent module re-exports all of these helpers. The parse code in compat_type.rs calls short_type_name to decide whether a name is capitalized, and code generators and validators elsewhere use the qualified name functions when composing behaviors.
