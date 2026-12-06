## What this file is for
Lines: 1-39
This file renders the map-view pattern for the Dioxus renderer: a map container with markers and routes placed over a Web Mercator projection. The header comments say what it leaves out: the OpenStreetMap tile layer, popups and click-to-coordinate need a map engine and are not drawn. MapViewRenderer is a unit struct with an associated constant NAME, and MARKER_ICON is the address of the marker image.

world_px turns a latitude, a longitude and a zoom into pixel coordinates in a world of 256 times two to the power of the zoom. The x coordinate is linear in longitude. The y coordinate uses the natural logarithm of the sine ratio, the Mercator formula, which stretches the map near the poles. The function returns a tuple of two floats.

Pin and Line are plain structs. Pin holds an offset from the center and the marker Value. Line holds a points string, a color, a weight, an opacity and an optional dash pattern.

## Reading props and placing pins
Lines: 41-105
render reads the center, zoom and height, with defaults near London. The class is joined with cn, with a surface class unless the surface prop says otherwise. The center is converted to world pixels.

Each marker becomes a Pin with an offset from the center: its own world position minus the center position. Each route becomes a Line, with its waypoints turned into an SVG points string of offsets, joined by spaces. into_iter on the array consumes it, so each marker Value is moved into its Pin instead of copied.

```mermaid
flowchart LR
A[lat and lng] --> B[world_px]
B --> C[offset from center]
C --> D[Pin or Line]
```

## The markup
Lines: 106-172
The marker click event name decides whether pins look clickable. The output copies the class names of the Leaflet library, so a Leaflet style sheet could style it, but the code draws everything itself. An SVG layer holds a polyline for each route, with stroke settings and an optional dash.

Each pin is an img with a position computed by calc with the offsets, so it sits at the right place relative to the center of the container. Its onclick closure sends the marker click event with the marker object as payload, or an empty object when the marker is not an object. Zoom buttons are drawn but are plain links without behavior, and an attribution line is shown when showAttribution is on.

The registry module registers MapViewRenderer under map-view. It ignores its registry argument, because it draws no child patterns.

```mermaid
sequenceDiagram
participant U as User
participant P as pin image
participant S as sink
U->>P: click
P->>S: markerClickEvent with marker
```
