## What this file is for
Lines: 1-19

EntitiesTab is one tab of the runtime debugger. It shows a snapshot of the entities the running program holds, grouped in three kinds: singletons, runtime entities and persistent entities. The header says it uses the existing component library atoms and molecules, so the file has no styling logic of its own beyond class names.

The imports are the EntitySnapshot type from a lib module (defined elsewhere), an Accordion and EmptyState from the molecules, and Badge, Typography and Stack from the core module. EntitiesTabProps is a private interface with one field, a snapshot that is either an EntitySnapshot or null. A union with null is the usual way to say that data may not have arrived yet.

## Empty cases
Lines: 19-43

EntitiesTab is a plain function component. It takes the translation function from useTranslate and returns an EmptyState when the snapshot is null, with a hint on how to turn debug mode on. Then it splits the snapshot into three: Object.entries turns the singletons and persistent records into arrays of key and value pairs, and the runtime part is already an array. If all three are empty it returns a second EmptyState with a different message. These early returns come before any hooks other than the translation hook, so the order of hooks does not change between renders.

## Building accordion items
Lines: 45-81

Singleton items are made by mapping each name and data pair to an object with an id, a header element and a content element. The header shows a Badge and the name, and the content is a pre element with JSON.stringify of the data, indented by two spaces. JSON.stringify turns a value into text, so any plain data can be printed.

Runtime items are made the same way from the first twenty runtime entities, which is done with slice. The header shows the entity type and the first eight characters of its id. The limit keeps the panel from rendering a long list of large objects.

## Rendering the three groups
Lines: 83-133

The returned div shows each group only if it has items. Singletons and runtime entities each get a small heading with a translated count and an Accordion with the multiple flag, which lets several items stay open at once. When there are more than twenty runtime entities a line says how many were left out, computed by subtraction.

Persistent entities are not accordions: each entry is a row with the entity type and a Badge that is green and shows a count when loaded, or grey and says not loaded. The conditional expression in the Badge picks the variant and the text from the same flag. displayName is set at the end, as in the other components.

How the crate uses it: RuntimeDebugger imports it directly and puts it in the entities tab, passing it the entity snapshot from useDebugData, which polls for it every half second.
