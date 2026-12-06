## What this file is for
Lines: 1-4
IconMap is a generated Swift file. Its header says it comes from the orb shell-renderers icon-map command, which reads a JSON file in the TypeScript shell's web renderers. That keeps one icon vocabulary across hosts. A program names an icon the web way, such as check-circle, and this file translates it to an Apple SF Symbols name.

Because the file is generated, it is never edited by hand. A change goes into the JSON source and the file is regenerated.

The type is an enum with no cases, which in Swift is the idiom for a pure namespace: it cannot be instantiated and only holds static members.

## The lookup table
Lines: 5-347
The static constant table is a dictionary from String to String. The keys are kebab-case icon names in alphabetical order, from activity to zoom-out. The values are SF Symbols names such as waveform.path.ecg, exclamationmark.triangle or chevron.left.forwardslash.chevron.right.

Several keys share a value. For example bar-chart and bar-chart-2 both map to chart.bar, and trash and trash-2 both map to trash. The table is many to one, since SF Symbols has fewer glyphs than the web icon set. The dictionary literal ends with a trailing comma, which Swift allows.

```mermaid
flowchart LR
A[Web icon name] --> B[table]
B --> C[SF Symbol name]
```

## The fallback and resolve
Lines: 349-354
The static constant fallback holds questionmark.circle, shown when a name has no mapping. The static function resolve takes a name and returns table[name] ?? fallback. Subscripting a dictionary gives an Optional, and the double question mark operator unwraps it or uses the default. The function therefore always returns a usable symbol name and never fails.

The last section says how the rest of the crate uses this file. The icon renderer and any renderer that draws icons call IconMap.resolve and pass the result to a SwiftUI system image. Those callers are defined elsewhere.

```mermaid
flowchart LR
A[resolve] --> B[table]
A --> C[fallback]
```
