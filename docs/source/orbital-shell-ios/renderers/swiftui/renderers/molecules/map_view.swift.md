## What this file is for
Lines: 1-33
This file renders an interactive map for the iOS shell using Apple's MapKit, which it imports. It sits in the SwiftUI renderers under molecules. Because SwiftUI has no native annotated map with custom overlays here, the file wraps a UIKit MKMapView.

AtomMapPointKind is an enum with three cases: marker, pin and route. AtomMapPoint is a final class that subclasses MKPointAnnotation and adds a kind and an optional payload. Its init sets the stored properties before calling super.init, as Swift requires, then sets coordinate, title and subtitle. AtomMapRouteStyle is a plain struct holding color, weight, dash pattern and label, and AtomMapRoute subclasses MKPolyline with a mutable style property.

## Map geometry helpers
Lines: 35-64
AtomMapGeometry is an enum with no cases, used only as a namespace for static functions. The distance function returns the distance from a point to a line segment by projecting onto the segment and clamping the parameter t between zero and one, then using hypot. The region function converts a web style zoom level and the view size into an MKCoordinateRegion, using degrees per point of 360 over 256 times two to the zoom, with latitude scaled by the cosine of the center latitude.

The dash function parses a comma or space separated string into NSNumber values. The signature function encodes markers and routes as sorted key JSON and joins them with a bar, giving a cheap key to detect changed content.

```mermaid
flowchart LR
A[Zoom and size] --> B[region]
C[Point and segment] --> D[distance]
E[Markers and routes] --> F[signature]
```

## The UIViewRepresentable
Lines: 66-110
AtomMapView conforms to UIViewRepresentable, the protocol that embeds a UIKit view in SwiftUI. It stores markers, routes, center, zoom, size, display options and callbacks. makeCoordinator creates a Coordinator, an object SwiftUI keeps alive to act as the delegate. makeUIView builds the MKMapView, sets the delegate and adds a tap gesture recognizer.

updateUIView runs whenever props change. It keeps two string keys on the coordinator. When the region key changes, it sets a new region without animation. When the content signature changes, it removes old overlays and non pin annotations and adds the new markers and routes. Comparing keys avoids redoing work on every update. If the pin should not show, it removes the pin.

```mermaid
sequenceDiagram
participant S as SwiftUI
participant M as AtomMapView
participant K as MKMapView
S->>M: updateUIView
M->>K: setRegion if key changed
M->>K: replace annotations if content changed
```

## The Coordinator
Lines: 112-219
Coordinator is a final class that inherits NSObject and conforms to MKMapViewDelegate and UIGestureRecognizerDelegate. The marker and route functions turn raw dictionaries into AtomMapPoint and AtomMapRoute, returning nil through guard when coordinates are missing, and a route needs at least two waypoints.

The delegate methods supply a reusable marker view tinted by the theme, a polyline renderer using the route style, and a selection callback that forwards marker payloads. The gesture delegate methods skip touches that land on an annotation view by walking superview links, and allow simultaneous recognition with the map's own gestures.

The hitRoute function converts route vertices to screen points and tests each segment with the distance helper plus a hit slop. The tapped method, marked objc so the selector works, reports the tapped coordinate, clears an old popup, drops a pin if allowed, and shows a popup annotation with the route label when a labeled route was hit.

## The molecule and how it is used
Lines: 221-268
MapViewMoleculeView holds props, onEvent and the theme. The clicked and markerClicked functions send the mapClickEvent and markerClickEvent through eventEnvelope when those names are set. The body builds a center from centerLat and centerLng, defaulting to London, and wraps AtomMapView in a GeometryReader so the map gets its size. The marker callback is passed only when a marker event exists. The frame height comes from a CSS style length, the view is clipped to the container shape, and atomAction registers the click event.

MapViewRenderer is the ViewBuilder entry returning AnyView, called by the shell's renderer registry, defined elsewhere.
