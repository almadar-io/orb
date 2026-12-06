## What this file is for
Lines: 1-5
This small module builds the list of emoji that a picker shows. It sits in the molecules folder of the web renderer and imports the emojilib package for the data and a PickerItem type from the sibling GridPicker module. The import of the type uses import type, which is erased at compile time and adds no runtime code.

Line 4 destructures lib and ordered out of the emojilib default export. Destructuring pulls named fields from an object into local constants.

## Building the item list
Lines: 6-24
EMOJI_ITEMS is an exported constant typed as an array of PickerItem. It is built by an immediately invoked arrow function, so the loop variables stay local and the work runs once when the module first loads. The doc comment says it has its own module so that the emoji data is only loaded when a picker opens.

The loop goes through the ordered names, which keep emojilib's category grouping. For each name it looks up the entry in lib and skips it when the entry is undefined or its char is null or empty. Otherwise it pushes an item whose id is the glyph itself, whose label is the name with underscores turned into spaces using a regular expression with the g flag, whose category gets the same treatment, and whose keywords come from the entry. The function returns the array.

```mermaid
flowchart LR
A[emojilib] --> B[EMOJI_ITEMS]
B --> C[PickerItem]
```

## How the crate uses it
Lines: 24-24
Other code imports EMOJI_ITEMS to feed a grid picker. This file does not show the importers; the PickerItem shape is defined in GridPicker.
