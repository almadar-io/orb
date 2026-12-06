## What this file is for
Lines: 1-22
This file defines AlgorithmCanvas, a learning molecule for algorithms. The header lists what it can show: bars, cells, pointers, ranges, slots, frames and buckets, mapped and drawn by orbital-canvas. It is a thin wrapper that forwards data as a pattern config to OrbitalSceneCanvas, which is defined elsewhere.

It imports the LearningCanvasState placeholder and shapeClickCallbacks helper from the LearningCanvas atom, along with shape types, some of which are unused here.

```mermaid
flowchart LR
A[AlgorithmCanvas] --> B[PatternConfig algorithm-canvas]
B --> C[OrbitalSceneCanvas]
D[LearningCanvasState] --> A
```

## Data types for the visuals
Lines: 23-104
The file declares one interface or union for each visual. AlgorithmBar has a value, colour and label. AlgorithmCellCorner has four optional corner texts, and AlgorithmCell has a row, column, value, colour, label and corner notes, drawn only when the cell is big enough. AlgorithmPointer is an index cursor. AlgorithmRange has from and to indexes, a colour, label and a kind of fill or bracket.

For slots there is a three-value state union and AlgorithmSlot with a value that may be a string or a number. For recursion there are AlgorithmFrameState and AlgorithmFrame with a label, detail and state. For hash tables there are AlgorithmBucketEntryState, AlgorithmBucketEntry and AlgorithmBucket, an index and a chain of entries. AlgorithmAxisLabel labels a row or column. Optional fields are marked with a question mark, so a program can send only what it has.

## The props
Lines: 106-147
AlgorithmCanvasProps extends the aria attributes minus A11yProps, and A11yProps. It lists general fields (size, title, background, series, key maps) and then one array per visual: bars, cells, pointers, ranges, slots with an orientation, frames, buckets, auxBars for a secondary strip, rowLabels and colLabels, plus extra shapes in pixel coordinates, interactive, animate, onShapeClick, isLoading and error. The comments say bars are laid out left to right with height proportional to value, frames stack bottom-up like a real call stack, and pointers sit beneath the referenced column.

## The component
Lines: 150-204
AlgorithmCanvas is a React.FC with defaults for every array, an empty array, and a horizontal slot orientation. The config is built in useMemo with the type algorithm-canvas and each field, and the dependency array repeats all of them. The long list is typical of the pattern: the wrapper owns no layout, and the drawing code reads the config.

shapeClickCallbacks turns the click function into the callbacks object, memoised on the function.

```mermaid
stateDiagram-v2
[*] --> Placeholder : isLoading or error
Placeholder --> Scene : data ready
Scene --> Scene : config changes
```

## Rendering and use
Lines: 206-225
During loading or error it renders a Card with an optional title and the shared placeholder. Otherwise it renders a Card with a vertical stack containing the title and the OrbitalSceneCanvas with the pattern name algorithm-canvas. The file has no displayName and no default export. The drawing code that understands the pattern is defined elsewhere in orbital-canvas.
