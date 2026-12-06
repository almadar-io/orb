## What this file is for
Lines: 1-18
This file renders the image pattern on iOS. It is in the atoms tier of the SwiftUI renderers and holds two types: ImageAtomView, the public view, and a private generic helper, ImageSource, that fetches and paints the picture. The atom draws nothing at all when the src prop is empty: the body returns EmptyView in that case and otherwise returns the private content property.

## The content view
Lines: 19-57
The content property is marked ViewBuilder. It reads src, alt, fit (default cover) and rounded (default md). A pill role is used for a full rounding, else container, and a shape is built from AtomKit.shape.

ImageSource is called with three trailing closures: one that receives the loaded Image and applies the fit, one for failure and one for loading. A switch on fit makes the image fit, fill, stay at natural size, or by default fill the frame. The failure view is the muted color with an image icon, and the loading view is the muted color with a ProgressView. Passing views as closures is how a generic view accepts parts it cannot name.

After that the view gets an aspect ratio from the aspect prop, a clip shape, an optional border, and an accessibility label that is hidden when alt is empty. The private ratio function maps tokens such as 16/9 to numbers and returns nil for auto.

```mermaid
flowchart LR
A[ImageAtomView] --> B[ImageSource]
B --> C[painted]
B --> D[failed]
B --> E[loading]
```

## The generic ImageSource
Lines: 59-101
ImageSource is generic over three view types: Painted, Failed and Loading, each bound to View. Its properties are the src and three ViewBuilder closures. It reads the display scale from the environment and keeps State for the fetched result and the drawn width. A private nested enum Fetched has three cases: raster with a UIImage, svg with data and an intrinsic size, and failed. Enum cases may carry values, which is how the result and its data travel together.

The body switches on the optional Fetched. The pattern case .raster(let image)? matches a non-nil value. A raster image is painted as it is. An SVG is drawn by OrbitalSvg.image, defined elsewhere, at a resolution scaled by the display scale and the drawn width, and a GeometryReader in the background records the width so the SVG redraws sharply when the view is resized. A nil value means loading. The task modifier keyed by src starts the async fetch whenever src changes.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Raster : decoded
Loading --> Svg : svg data
Loading --> Failed : error
```

## Fetching
Lines: 103-141
The private static async function fetch returns a Fetched. It parses the URL and logs with NSLog on a bad one. A data URL is decoded by OrbitalSvg.decodeDataURL, and other URLs are loaded with URLSession.shared.data inside do and catch, using try await. The code destructures a tuple into data and mime with one assignment.

If OrbitalSvg.isSvg says the source is SVG, by url or content type, it asks OrbitalSvg.intrinsicSize and returns the svg case. Otherwise it decodes with UIImage(data:) and returns raster, or failed with a log. ImageRenderer wraps the atom in AnyView for the registry, which stores it under image.

```mermaid
sequenceDiagram
participant View as ImageSource
participant Net as URLSession
participant Svg as OrbitalSvg
View->>Net: data from url
Net-->>View: body and mime
View->>Svg: isSvg
Svg-->>View: svg or raster
```
