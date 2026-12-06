## What this file is for
Lines: 1-44
This file renders an interactive map with markers, routes and a clicked pin, using the osmdroid library, an Android map view that works with OpenStreetMap tiles. It is a molecule in the Android shell. Unlike most renderers it wraps a classic Android View, so it bridges Compose and the View system.

Three private helpers come first. almadarMapNumber reads a double from a JSON object by key, returning null if it is missing or not a number. almadarMapPoint builds a GeoPoint from lat and lng, returning null when either is absent, using an Elvis return. almadarMapDash splits a dash string on spaces and commas and scales the numbers by screen density into a FloatArray.

## Drawing the pin
Lines: 45-67
almadarMapPin draws the teardrop marker image by hand with the Android graphics API. It creates a Bitmap and a Canvas, a Paint with anti-aliasing, and works out the tangent points of the tail with trigonometry. It draws a circle, a triangle path for the tail and a smaller hole circle, then returns a BitmapDrawable. The size ratio of 25 to 41 copies the web map's pin.

## Rebuilding the overlays
Lines: 68-147
almadarMapOverlay clears all overlays and rebuilds them from the data. It first adds a MapEventsOverlay with an anonymous object implementing MapEventsReceiver, Kotlin's object expression, which reports single taps through onMapClick. For each route with at least two waypoints it creates a Polyline, sets its color with opacity packed into the alpha bits with bit operations, plus width, round caps, optional dashes, a title and a click listener. For each marker it creates a Marker anchored at the bottom center with the pin icon, label as title, category as snippet and a click listener that fires onMarkerClick and shows the info window. A clicked pin marker shows its coordinates, and a copyright overlay is added if attribution is on. Finally map.invalidate asks Android to redraw.

```mermaid
flowchart LR
A[routes] --> D[overlays]
B[markers] --> D
C[pin] --> D
D --> E[MapView]
```

## The Compose renderer
Lines: 148-217
MapViewRenderer reads the event names, the center, the zoom, flags, markers and routes. routes.associate builds a map from color text to an ARGB integer. State holds the clicked pin, and an applied array of two strings remembers what was last pushed to the map. rememberUpdatedState gives lambdas the newest props and callback without restarting the view.

contentKey and viewKey are strings that summarize the data and the camera. AndroidView takes a factory that runs once to configure osmdroid and create the MapView, and an update block that runs on each recomposition. The update compares the keys with applied and only moves the camera or rebuilds the overlays when something changed, which avoids redrawing a heavy view needlessly. Taps send latitude and longitude to the map click event, and marker taps send the marker object.

```mermaid
sequenceDiagram
participant Compose
participant AndroidView
participant MapView
Compose->>AndroidView: update
AndroidView->>MapView: setCenter if viewKey changed
AndroidView->>MapView: rebuild overlays if contentKey changed
```

The renderer registry of the shell maps the map view pattern to this function.
