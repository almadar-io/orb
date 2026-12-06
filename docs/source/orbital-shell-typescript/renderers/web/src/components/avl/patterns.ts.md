## What this file is for
Lines: 1-10
patterns.ts is a short barrel that lists the AVL components allowed to act as render-ui patterns. The comment explains that a tool called pattern-sync walks the tree, finds every patterns.ts file, and admits exactly the names exported here. Each name takes its tier from its source path. The effect is that AVL glyph atoms in SVG groups, canvas nodes and editor chrome never become standalone patterns by accident.

The file is a curated allow list expressed as code. Because it is made only of export statements, the compiler checks that each name really exists in the file it points to.

## The curated exports
Lines: 11-19
Nine named re-exports use the form export { Name } from a relative path. Six come from the molecules folder: AvlStateMachine, AvlGlyph, BehaviorView, ModuleCard, AvlTransitionExplainer and AvlTransitionDetail. Three come from the organisms folder: FlowCanvas, LayersPanel and OrbInspector. Since the folder names decide the tier, the molecules sit at molecule tier and the organisms at organism tier. What each component does is defined in those files, not here.

```mermaid
flowchart LR
A[patterns.ts] --> B[6 molecules]
A --> C[FlowCanvas]
A --> D[LayersPanel]
A --> E[OrbInspector]
F[pattern-sync] --> A
```

## How the rest of the crate uses it
Lines: 19-19
Only the pattern-sync discovery step reads this file. Application code does not import it. Compare it with organisms/index.ts, which exports many more names for ordinary imports; this file is deliberately smaller.
