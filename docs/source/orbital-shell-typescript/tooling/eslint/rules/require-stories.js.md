## What this file is for
Lines: 1-19

This ESLint rule suggests that every organism and template component has a Storybook stories file. It is the only rule in this group that touches the file system. It loads the Node modules fs and path, and imports isStoryFile, isOrganism and isTemplateFile from the helpers module, defined elsewhere.

The meta declares a suggestion rule with one message, missingStory, that takes the component name. The schema is empty.

## Scoping
Lines: 21-30

create reads the filename and returns an empty visitor in four cases: the file is neither an organism nor a template, the file is itself a story, the extension is not tsx or jsx, or the file is an index file. Index files are barrels that do not define a component of their own.

```mermaid
flowchart LR
A[filename] --> B[organism or template]
B --> C[not story]
C --> D[tsx or jsx]
D --> E[not index]
```

## The Program visitor
Lines: 32-58

The visitor runs once per file at the Program node. It computes the directory with path.dirname and the base name without extension with path.basename and path.extname. It builds three candidate paths: a sibling stories tsx file, a sibling stories jsx file, and a tsx file inside a stories subdirectory.

It then calls fs.existsSync on each, which is a synchronous check, acceptable in a lint rule. If none exists it reports on the Program node with the base name as the component name. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[Program node] --> B[sibling tsx]
A --> C[sibling jsx]
A --> D[stories folder]
B --> E[missingStory]
C --> E
D --> E
```
