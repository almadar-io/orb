## What this file is for
Lines: 1-12

This file is generated data for the iOS shell's SwiftUI renderers. A comment on line 3 says it is built from the emojilib package that the web UI package imports, using the same ordering and the same construction as the web EmojiPicker component builds its EMOJI_ITEMS list. The point is parity: the native emoji picker on iOS shows the same emoji, in the same order, with the same search words as the web picker.

The file holds two declarations. AlmadarEmojiItem is a struct and AlmadarEmoji is an enum used as a namespace. It sits in the renderers folder of the swiftui renderer tree inside the orbital-shell-ios crate. The only import is Foundation. Nothing else is defined in the file, so how an item is drawn or filtered lives in other renderer files that are not shown here.

```mermaid
flowchart LR
A[Emojilib data] --> B[Generator]
B --> C[AlmadarEmoji]
C --> D[items array]
D --> E[AlmadarEmojiItem]
```

## The AlmadarEmojiItem struct
Lines: 4-9

AlmadarEmojiItem is a plain Swift struct with four stored constants declared with let: id, label, category and keywords. Because every property is a let and there is no explicit initializer, Swift synthesizes a memberwise initializer that takes all four arguments in order. That is the initializer every row below calls.

The id is the emoji character itself, written as a String. The label is a lowercase human name such as grinning or sweat smile. The category is a string group name. The keywords field is an array of strings used for search matching.

The struct is a value type, so each item is copied on assignment and cannot be changed after it is created. The type is not marked Identifiable or Hashable in this file, so any conformance for list views would have to come from elsewhere.

## The AlmadarEmoji namespace and its items array
Lines: 11-12

AlmadarEmoji is an enum with no cases. A caseless enum cannot be instantiated, which makes it a common Swift way to group static members without creating objects. It holds one member, a static let named items, typed as an array of AlmadarEmojiItem.

A static let is initialized lazily on first access and only once, in a thread-safe way. The whole literal array is therefore built the first time something reads AlmadarEmoji.items, then reused for the life of the process. The array literal opens on line 12 and closes on line 1583, so every row is one element.

## How each row is written
Lines: 13-360

Each row is a single call to the memberwise initializer. The id strings use Swift's unicode scalar escape, written as a backslash, u, and a hexadecimal code point in braces. This keeps the source plain ASCII and avoids editor or encoding problems with literal emoji characters.

Some emoji are one scalar. Others are sequences joined together. A trailing variation selector scalar, FE0F, asks for the colorful emoji form. Many person emoji use a zero width joiner, 200D, followed by a gender sign or an object scalar. This is how the woman and man variants, the profession emoji, and the family and couple emoji are built from several scalars that render as one glyph.

The first rows are the smiling faces in the people category. The people block continues through gestures, body parts, person roles, fantasy figures, family groupings and finally clothing and accessories. Some rows use a different category than the nearby ones. The skull and crossbones row is in objects, and the space invader row is in activity. This shows the category is carried over as given by the source data, not recomputed by position.

The keywords array holds loose search words and a few emoticons such as a colon followed by D. The data is kept exactly as the source package gave it, including odd entries.

## Nature, food, activity and travel
Lines: 362-852

After the people block the data moves to the animals and nature category. It covers animals, then plants and flowers, then moon phases, weather and water. Then food and drink covers fruit, vegetables, prepared dishes, sweets and drinks. Next come activity rows for sports, games and music, and travel and places rows for vehicles, buildings, landscapes and religious sites.

The order inside the array is the display order, so the picker can show categories in the same sequence as the web. A category change is just a different string on the row; there is no separate category list in this file. Some rows sit outside their natural block, for example the chestnut row is in animals and nature in the middle of the food rows.

Several variants appear as separate rows. Woman and man versions of sports and activities each get their own item, with the woman version carrying a zero width joiner and a female sign scalar. A few labels carry digits, like tiger2 or clock130, which are the original short names from the source data.

```mermaid
flowchart LR
A[people] --> B[animals and nature]
B --> C[food and drink]
C --> D[activity]
D --> E[travel and places]
E --> F[3 more groups]
```

## Objects and symbols
Lines: 853-1325

The objects category covers devices, tools, household items, office and stationery items, money and mail. The symbols category follows with hearts, religious and zodiac signs, warning and prohibition signs, keycap digits, media control buttons, arrows, geometric shapes, sound icons, card suits and speech bubbles. The clock faces run from clock1 to clock1230.

The keycap rows show another kind of id. The digit keycaps start with an ASCII digit, then the variation selector FE0F, then the combining enclosing keycap scalar 20E3. The asterisk and hash keycaps use the same pattern, so a few ids begin with a plain ASCII character and not an escaped scalar.

Some small encodings matter for correctness. A few keywords use escapes too, such as an A with ring above in the Aland islands entry later on, which keeps non ASCII letters safe in source. One symbols row, zzz, is in the people category, again showing the category text comes straight from the source data.

## Flags and the end of the array
Lines: 1326-1583

The last block is flags, plus a few flag-like rows in objects and travel and places such as the white flag, black flag, triangular flag and checkered flag. A pirate flag and the rainbow flag use joiner sequences. Most country flags are regional indicator pairs, two scalars in the range 1F1E6 to 1F1FF that spell the two letter country code, which the system font draws as a flag.

The England, Scotland and Wales rows are longer. They start with the black flag scalar 1F3F4, then a run of tag characters in the E00xx range, then the cancel tag E007F. These are tag sequences, a different mechanism from the regional indicator pairs.

Some country rows have short labels such as cn, fr, de, uk and us, while others use full names. Their keywords usually hold the country code, then the words flag, nation, country and banner. The array ends on line 1583 with a closing bracket and a trailing comma on the last element, which Swift allows.

## How the rest of the crate uses it
Lines: 1584-1584

Line 1584 closes the enum. This file only declares data. Other SwiftUI renderer files in the same folder would read AlmadarEmoji.items to build a picker, filter by category, or match typed text against label and keywords. This file does not define those views, so how they search or group is defined elsewhere.

Since the file is generated, hand edits would be lost the next time the generator runs. A change to the list should be made at the source, the emojilib data and the web builder, and then the file regenerated, so the iOS list stays identical to the web list.

```mermaid
flowchart LR
A[AlmadarEmoji] --> B[items]
B --> C[Picker view]
B --> D[Search filter]
C --> E[SwiftUI screen]
```
