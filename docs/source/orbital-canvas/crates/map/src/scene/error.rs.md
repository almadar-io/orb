## What this file is for
Lines: 1-4
This small module holds the single error type of the map crate, CanvasSceneError, which says why a render-ui canvas node could not be turned into a draw-list packet. It lives in the scene directory but is declared at the crate root as the public error module. The derive attribute on the enum asks the compiler to generate Debug, Clone, PartialEq and Eq implementations, plus the Error trait from the thiserror crate. A derive is a macro that writes a trait implementation for you from the shape of the type.

## The variants
Lines: 5-26
CanvasSceneError is an enum, a type that is exactly one of several variants, each of which may carry its own data. The error attribute above each variant is a thiserror attribute holding a format string, which becomes the Display text. In that string the zero in braces refers to the first field of a tuple variant, and a name in braces refers to a named field.

NotAnObject has no data. UnsupportedMode and NothingToDraw and Unsupported3DContract and UnresolvedSprite each carry a String as a tuple field. InvalidProp and MissingField are struct variants with named String fields, field and detail for the first, pattern and field for the second, so a message can name both. Three variants wrap errors from other types: Fx wraps FxError from orbital_canvas_base, Skin wraps SkinError from the same base crate, and SkinnedMesh wraps SkinMeshError from the crate's own skinned_mesh_2d module. The first two use the from attribute, which generates a From implementation so the question mark operator converts those errors automatically. SkinnedMesh has no from, so it is built explicitly. The transparent attribute forwards Display and the source to the inner error instead of adding its own message.

```mermaid
classDiagram
CanvasSceneError <|-- InvalidProp
CanvasSceneError <|-- MissingField
CanvasSceneError <|-- Unsupported3DContract
CanvasSceneError --> FxError : Fx
CanvasSceneError --> SkinError : Skin
```

## How the crate uses it
Lines: 1-26
Every mapping function in the crate returns a Result with this type, so one error enum covers 2D and 3D. The 3D scene code builds the Unsupported3DContract message with a path such as a drawables index and a field name, and its tests extract that string. Because the type derives Eq, tests can compare errors by value, and because it implements Error, callers can print it or box it.
