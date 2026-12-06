## What the script is for
Lines: 1-16
themed.py makes a themed copy of a .lolo behavior so the h4 gate can render the same behavior under different themes. Its docstring says the copy has an app header that declares the chosen theme, replacing any existing theme line, composes the std mock page seed the way orb serve would, and has its locale catalogs copied beside it so the program validates as the original does.

The imports are os, re, shutil and sys. The three arguments are the source file, the theme name and the output file. The source text is read whole with open and read. The script then looks for the app header with a regular expression compiled by re.match with the re.S flag, which lets a dot match a newline. The pattern has three groups. The first captures leading whitespace, any comment lines starting with two semicolons and the word app, a name made of word characters and dashes, and an opening bracket. The second captures the body lazily up to the third, which is a newline followed by the closing bracket. If the pattern does not match, the script exits with a message that names the file.

A regular expression is used because the script only needs the header block and does not parse the language; the lowering of .lolo stays in the toolchain.

```mermaid
flowchart LR
A[source lolo] --> B[header pattern]
B --> C[three groups]
C --> D[theme edit]
```

## Rewriting the header and adding the seed
Lines: 17-21
The body of the header is cleaned with re.sub: any line that sets theme to a quoted string, with its optional trailing comma, is removed. Then the header is rebuilt from the first group, a new line with the theme and a comma, the cleaned body and the closing group, so the theme line always comes first and appears exactly once. An f-string builds the new text.

The rest of the file after the header is taken by slicing from the end of the match. The script then decides whether to add a seed. If the text contains neither the mark name mock_seed_marks nor the name std-mock-page-seed, it appends two lines: a uses declaration that imports the std mock page seed behavior, and an orbital line that instantiates its MockData orbital. If either name is already present, the behavior composes the seed itself and nothing is added, which avoids a duplicate declaration.

It creates the output directory with os.makedirs, passing exist_ok through the default behavior of the call path only when the folder is new, and writes header, rest and seed in order. The seed is appended at the end so it does not change line numbers of the original body.

```mermaid
flowchart LR
A[header] --> D[output file]
B[rest of file] --> D
C[mock seed lines] --> D
```

## Copying the locale catalogs
Lines: 22-31
The last block copies translation files. The behavior name is the base name of the source without its extension, and the output name is the same for the output. The script looks for a folder called locales next to the source. If it exists, it walks each language folder inside it, and for each one checks whether a catalog named after the behavior and ending in .json is present.

When one exists, the script makes the matching language folder under the output's own locales folder and copies the catalog there with shutil.copy, renaming it to match the output name. The rename matters because the language runtime finds a catalog by the program's file name. Without the copy the themed program would fail validation because its catalog would be missing.

The script returns nothing and prints nothing on success, which keeps a batch run quiet. Its callers are the shell steps of the h4 parity gate: they call it once per behavior and theme, then run orb to resolve the result and capture it with the web and desktop capture scripts that sit beside this file.

```mermaid
sequenceDiagram
participant T as themed
participant D as Disk
T->>D: list locales folders
D-->>T: language folders
T->>D: copy catalog with new name
```
