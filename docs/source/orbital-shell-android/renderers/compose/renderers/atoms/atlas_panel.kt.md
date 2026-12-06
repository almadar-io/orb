## What this file is for
Lines: 1-22
atlas_panel.kt defines AtlasPanelRenderer, the Compose function for the atlas-panel pattern: a panel framed by a nine-slice image or a tiled pattern, with optional child content inside. It is in generated.patterns.core under atoms. An extra import of foundation.border appears, though the body below does not use it. A comment at the top of the body says that with children, they lay out inside the border and a Rust renderer draws the frame behind them. That Rust renderer is reached through LearningCanvasRenderer, which is defined in another file.

## The childless case and the border
Lines: 23-33
children is read first. If it is empty, the function calls LearningCanvasRenderer with the pattern name atlas-panel and fixedSize set to true, then returns early. The return keyword inside a Unit function ends the composable, which is a normal early exit in Compose.

Otherwise it works out the border thickness: a hairline in repeat mode, else the borderWidth prop in dp, default 16. A local function stylePx reads a width or height from the nested style object. It uses the safe cast and the elvis return to give up with null when anything is missing, accepts a number or a string ending in px, and strips the suffix with removeSuffix before converting.

## Layering frame and content
Lines: 34-49
boxed starts as the incoming modifier and is a var, extended with a width and a height when stylePx returned a value; the let function runs only for non-null results.

A Box then stacks two layers. The first is AlmadarBoxWithConstraints sized by matchParentSize. Inside it, the code copies the props map with toMutableMap, removes the children key, copies the style map, sets its width and height to the measured maxWidth and maxHeight, and calls LearningCanvasRenderer with these new props so the Rust frame is drawn at exactly the box's size. The second layer is a Column padded by the border width that renders every child with RenderChild.

```mermaid
flowchart LR
A[AtlasPanelRenderer] --> B[No children]
A --> C[Box]
B --> D[LearningCanvasRenderer]
C --> D
C --> E[Child column]
```

The registry maps atlas-panel here, and the sizing helper and canvas renderer come from other files of the package.
