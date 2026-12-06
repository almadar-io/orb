## What this file is for
Lines: 1-12
This file gathers the translated text of a resolved program. Every loaded behavior can ship a catalog at locales/LOCALE/NAME.json, and the program's metadata lists these under message sources. The functions here merge those catalogs for each declared locale, with keys qualified as name, a separator and key, which is the shape the runtime i18n lookup reads. The result is stored in the program's messages, so the program carries its own text.

The imports bring in from_json_str, the NAMESPACE_SEPARATOR constant, OrbitalSchema, BTreeMap and Path. BTreeMap is used instead of HashMap so output order is sorted and stable.

## Merging the catalogs
Lines: 13-44
merged_catalogs takes a resolved schema and a program directory and returns a Result with a nested BTreeMap or a String error. It reads message sources through a chain of as_ref and and_then on Options, which borrows the values instead of moving them. For each declared locale it loops over the sources, and the call to into_iter().flatten() on an Option gives an iterator that is empty when there are none.

It builds the path with repeated join calls, then reads the file through the read_set module, which records each file as a dependency. A match on the io result handles three cases: success, a NotFound error that is skipped with continue because validation reports absent catalogs elsewhere, and any other error that returns a message with the file name. The text is parsed into a map of strings, and a failure uses map_err to add the file name and then the question mark to return early. Keys are inserted as name, separator, key.

```mermaid
flowchart LR
A[Locale loop] --> B[Source loop]
B --> C[Read catalog]
C --> D[Qualify keys]
D --> E[Merged map]
```

## Program-wide messages
Lines: 45-59
program_messages starts from the schema's own messages, using clone and unwrap_or_default. It then calls itself on each ResolvedLazy item, whose type is defined in the sibling lazy module, and extends the entry for each locale with the child's messages. The recursion handles nested lazy imports. The doc comment says this is what the compiled app's route manifest names its pages with.

## Tests
Lines: 60-165
The tests build a small schema with a helper, write catalog files into a tempfile directory and check the merged keys. One test confirms that English and Arabic catalogs merge with qualified keys, and that a missing Arabic catalog for one behavior simply contributes nothing. Another turns on the read set and checks that both read and absent files are recorded, so adding the absent file later makes the set stale. Others check that a program with no locales has no catalogs, and that a catalog that is not a flat object of strings fails naming the file.

```mermaid
sequenceDiagram
Caller->>merged_catalogs: schema and dir
merged_catalogs->>Disk: read locale file
Disk-->>merged_catalogs: text or NotFound
merged_catalogs-->>Caller: catalogs or error
```

The resolve code in the compiler stores the merged catalogs into the program, and the route manifest code uses program_messages. Both are defined elsewhere.
