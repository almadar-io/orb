## What this file is for
Lines: 1-8

This is a generated Kotlin file in the Compose renderers of the Android shell. Its header comment says it comes from the emojilib data that the web UI package imports (ordered.json and emojis.json), built the same way the web EmojiPicker builds its EMOJI_ITEMS list. The point is parity: the Android picker offers the same emojis, labels, categories and search keywords as the web picker. Nobody edits it by hand, because the generator would overwrite the change.

The file declares package generated.patterns.core and holds two things. The first is AlmadarEmojiItem, a small class with four fields: id, label, category and keywords. The id is the emoji character itself, written as Unicode escapes. The class and the object below it are marked internal, which in Kotlin means they are visible anywhere in the same module but not outside it, so the data stays private to the shell.

The second is the AlmadarEmoji object. A Kotlin object is a singleton: the language creates exactly one instance, so the table exists once per process. Its only public member is items, a List of AlmadarEmojiItem. Nothing else in this file reads the table. Searching and rendering live in other files.

```mermaid
flowchart LR
A[AlmadarEmojiItem] --> B[AlmadarEmoji]
B --> C[items]
C --> D[16 chunks]
```

## Lazy assembly of items
Lines: 7-9

The items property uses by lazy. A lazy delegate runs its initializer block the first time the property is read, stores the result, and returns the stored value on every later read. By default it is thread safe. So the table costs nothing at app start and is built only when a picker first asks for it.

The initializer joins sixteen lists with the plus operator, chunk0() through chunk15(). On lists, plus builds a new list holding the elements of both sides, so the final value is one flat list in chunk order. The order matters because the picker shows emojis in the order of the source data.

The table is cut into sixteen private functions instead of one big listOf call. The reason is not stated in the file. The usual cause is the JVM limit on method size: a single method may not exceed 64 KB of bytecode, and one listOf with more than 1,600 constructor calls would likely pass it. That is an inference, not something the file says.

## The chunk functions and their data
Lines: 9-1449

Each chunk function is private, so only the AlmadarEmoji object can call it. It has an explicit return type of List of AlmadarEmojiItem and returns listOf with many constructor calls. Each call has the shape AlmadarEmojiItem(id, label, category, listOf(keywords)). Kotlin allows a trailing comma before the closing parenthesis, which the generator uses on the last entry of each chunk.

The ids are written as escapes such as backslash uD83D backslash uDE00. Kotlin strings are sequences of UTF-16 code units, so an emoji outside the Basic Multilingual Plane is written as a surrogate pair of two escapes. Longer sequences chain code points with the zero width joiner (u200D), as in the family and profession emojis, and the variation selector uFE0F asks for the emoji style. Keycaps combine a plain character, uFE0F and u20E3. Because the data is escaped, the source stays plain ASCII and compiles the same on any machine.

The categories run in the order people, animals and nature, food and drink, activity, travel and places, objects, symbols and flags. Chunks 0 to 3 hold faces, hands, people, professions and clothing. Chunks 3 to 5 hold animals, plants and weather. Chunks 5 and 6 hold food and drink, and chunks 6 and 7 hold sports and vehicles. Chunks 8 to 10 hold buildings and objects, and chunks 10 to 13 hold symbols, arrows and clocks. Chunks 13 to 15 hold country flags. The category field is a plain String, not an enum, so the file carries no closed list of categories. A few entries sit in a neighbouring category, such as the skull and crossbones under objects, because the source data says so.

The keywords are a List of String used for search. The data is kept as the library gave it, quirks included: some keywords have a trailing comma, some contain accented letters written as escapes such as u00E5, and some are internal tags like blue-square. Chunk 13 begins with the last clock emojis and a few flag-like objects, then moves to the country flags, which share the keywords flag, nation, country and banner.

```mermaid
flowchart LR
A[chunk0] --> B[people]
C[chunk3] --> D[animals]
E[chunk5] --> F[food]
G[chunk10] --> H[symbols]
I[chunk13] --> J[flags]
K[10 more chunks] --> L[items]
```

## How the rest of the shell uses it
Lines: 1626-1627

The file ends with the closing brace of the object, after chunk15, which holds the final flags from reunion to zimbabwe. There are no functions here for search, filtering or lookup, so every consumer sees only the lazy items list.

Other files in the Compose renderers, defined outside this file, would be the ones that read AlmadarEmoji.items to draw the emoji picker, filter by label or keyword, and group by category. Since the class is internal, only code in the same Gradle module can reach it. The generated header also tells us a build step reproduces this file from the web package data, so a change to the emoji set is made at the source and regenerated, not edited here. The lazy list is built once and then shared, so repeated picker opens reuse the same objects.
