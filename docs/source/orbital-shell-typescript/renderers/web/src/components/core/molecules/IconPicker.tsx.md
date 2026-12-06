## What this file is for
Lines: 1-16

IconPicker is a React molecule in the web renderer of the TypeScript shell. It is a searchable grid of every icon in the lucide-react library, built on GridPicker. The header explains that the list of items is built once at module level from the library's exports, converted to kebab case names to match the canonical names that the Icon atom understands, and every cell draws its real glyph with that atom.

The file imports the whole lucide-react module as a namespace with the star import, so it can list the exports at run time. Because that pulls in every icon, this component is heavier than most molecules.

## Name conversion helpers
Lines: 17-32

pascalToKebab turns a name such as ShoppingCart into shopping-cart. It does this with two regular expression replacements and a lower case: one inserts a hyphen between a lowercase letter or digit and a capital, and the other splits a run of capitals before a capital followed by a lowercase letter. kebabToPascal does the reverse, splitting on hyphens and capitalizing each part, except that all digit parts are kept as they are. Its comment says it mirrors the resolution in the Icon atom.

```mermaid
flowchart LR
A[Export name] --> B[pascalToKebab]
B --> C[kebabToPascal]
C --> D[Same name check]
```

## Building the item list
Lines: 33-57

ICON_ITEMS is built by an immediately invoked arrow function, which runs once when the module loads. The comment explains that the library exports each icon in three forms, such as Camera, CameraIcon and LucideCamera, and that only the bare form is wanted. The loop uses Object.entries on the namespace and skips names that do not start with a capital, end with Icon or start with Lucide.

It then checks that the export is a component: not null, an object or a function, and having the dollar dollar typeof key, which marks React elements and exotic components such as forwardRef results. The in operator on that key also narrows the type. Finally it converts the name to kebab case and keeps it only if converting back gives the same export name. That round trip drops any name that the Icon atom could not resolve, which would otherwise show a fallback glyph. Each kept item uses the kebab name as both id and label, with one category called icons.

## The component
Lines: 58-88

IconPickerProps has a value, a required onChange and a className. The component reads translation and uses useMemo to copy the item list with a translated category, recomputed only when the translate function changes. It renders a GridPicker with the items, the value, the change callback, a translated search placeholder and a thumbnail renderer that draws an Icon by name, with a cell size of 32.

The file sets displayName. Forms and settings screens in the renderer use this picker to let a person choose an icon. GridPicker holds the filtering, paging cap and keyboard logic, and the Icon atom is defined in the renderer core.

```mermaid
flowchart LR
A[ICON_ITEMS] --> B[useMemo category]
B --> C[GridPicker]
C --> D[onChange name]
```
