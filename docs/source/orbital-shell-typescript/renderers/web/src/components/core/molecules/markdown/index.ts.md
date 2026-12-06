## What this file is for
Lines: 1-20
This is the barrel file for the markdown folder. A barrel only re-exports names so that callers import from one path. There is no logic here.

The first statement re-exports MarkdownContent and its props type from MarkdownContent. The second re-exports from CodeBlock: the component, the props and language types, helper functions such as registerCodeLanguageLoader, preloadCodeHighlighter, applyCompletion and applySuggestions, and the types for completion, assist and diagnostic data. The inline type keyword marks the names that exist only for the compiler.

```mermaid
flowchart LR
A[index] --> B[MarkdownContent]
A --> C[CodeBlock]
```

## What it leaves out
Lines: 1-20
The folder also holds BufferCodeBlock, MermaidDiagram, SelectionAnnotator and other helpers. None of them are exported here. They are used inside the folder by MarkdownContent and CodeBlock.

## How the crate uses it
Lines: 20-20
The wider molecules index re-exports a similar list straight from the individual files, and adds names that this barrel leaves out, such as toCodeLanguage. This file does not show who imports it.
