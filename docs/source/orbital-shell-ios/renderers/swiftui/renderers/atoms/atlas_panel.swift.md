## What this file is for
Lines: 1-11
This file renders the AtlasPanel pattern: a container skinned by an atlas slice, such as a nine-slice frame or tiled pattern. The doc comment says that with children, they lay out inside the border and the Rust renderer draws the frame behind them. It belongs to the atoms tier of the iOS shell. The struct AtlasPanelAtomView holds props and onEvent.

## Two branches of the body
Lines: 12-26
The body branches on whether props.children() is empty. With no children it returns LearningCanvasRenderer with the pattern name atlas-panel and fixedSize true, so the canvas draws the panel alone. LearningCanvasRenderer is defined elsewhere.

With children it computes a border: zero when mode is repeat, otherwise the borderWidth prop with default 16 as a CGFloat. A VStack holds AtomChildren, padded by the border and framed with the optional width and height from stylePx. A GeometryReader in the background measures the final size and passes it to LearningCanvasRenderer using the skin function. GeometryReader gives a closure the size of its container, which is how a view learns the room it was given.

```mermaid
flowchart LR
A[AtlasPanelAtomView] -->|no children| B[LearningCanvasRenderer]
A -->|children| C[VStack]
C --> D[GeometryReader]
D --> B
```

## Helper functions
Lines: 28-46
The static function stylePx reads a width or height from the style dictionary, either as a number or as text ending in px. It returns an optional CGFloat. A guard let statement unwraps values or returns nil. The text path drops the last two characters, trims spaces and converts with Double, which itself returns nil on bad input.

The static function skin copies props into a mutable dictionary, removes the children key, and writes width and height from the measured size into the style entry. Dictionaries are value types in Swift, so the copy leaves the original untouched. It returns a new dict value, which is the scene the canvas draws.

## The renderer
Lines: 48-55
AtlasPanelRenderer wraps the atom in AnyView for CorePatternRegistry, which stores it under atlas-panel.

```mermaid
sequenceDiagram
participant Atom as AtlasPanelAtomView
participant Geo as GeometryReader
participant Canvas as LearningCanvasRenderer
Atom->>Geo: background
Geo->>Atom: skin of size
Atom->>Canvas: scene
```
