## What this file is for
Lines: 1-29

MapView is a React molecule in the web renderer of the TypeScript shell. It shows an interactive map using react-leaflet with OpenStreetMap tiles. It supports callbacks for programmatic use and event names for the event bus for programs.

The header explains the odd structure. Leaflet reads window.requestAnimationFrame when its module loads, which crashes any server rendering environment that imports it. To stay safe on the server, the Leaflet bindings are loaded lazily inside a React.lazy callback, so the Leaflet module is evaluated only when the component first renders on the client, and on the server the Suspense fallback shows instead.

The file imports a type from leaflet with the type modifier. The comment says a type only import is erased at compile time and never pulls Leaflet at run time.

## Types and defaults
Lines: 30-99

MapMarkerData is an object type with an id that is a string or a number, a latitude, a longitude, an optional label and a category. MapRouteWaypoint and MapRouteData describe a route: an id, an ordered list of waypoints, and optional color, weight, opacity, dash pattern and label. MapViewProps extends A11yProps with a surface mode, markers, routes, center coordinates that may be null, a zoom, a height, two callbacks, two event names, a flag to show a pin where the user clicked, a className and an attribution flag.

The two event props use EventEmit with different payloads: the map click carries a latitude and longitude, and the marker click carries a whole marker. The default center constants are documented as the pattern contract's declared center, which is London.

```mermaid
classDiagram
MapViewProps --> MapMarkerData : markers
MapViewProps --> MapRouteData : routes
MapRouteData --> MapRouteWaypoint : waypoints
```

## The lazy implementation
Lines: 100-168

MapViewImpl is the result of React.lazy with an async function. Inside, Promise.all loads react-leaflet and leaflet at the same time, then the Leaflet stylesheet is imported dynamically, so no CSS reaches a server bundle. The code destructures the components it needs from the library, and fixes the default marker icon with explicit URLs, since the bundler normally breaks Leaflet's own icon lookup. It assigns the icon on the Marker prototype's options. It also takes hooks from React and loads Typography and useEventBus with dynamic imports so the closures below capture them.

MapUpdater is a small component that renders nothing. It gets the map object from the useMap hook and keeps the previous center and zoom in a ref. An effect calls setView only when one of the three values changed. MapClickHandler subscribes to the map's click event with map.on, and its cleanup calls map.off with the same handler, so it does not leak listeners. The handler takes a LeafletMouseEvent, the type imported earlier.

## The inner component
Lines: 169-282

MapViewInner holds the real logic. It resolves the center from the props or the defaults, reads the surface context and the event bus, and keeps the clicked position in state. handleMapClick optionally stores the position for a pin, calls onMapClick, and emits UI followed by the map click event with a latitude and longitude. handleMarkerClick calls onMarkerClick and emits the marker click event with a spread copy of the marker.

It renders through contentSurface.provide. A Box with a test id and the given height holds a MapContainer. The container has a key that changes with the center and zoom, which makes React rebuild the map when those change, and it also has a MapUpdater. The tile layer uses the OpenStreetMap URL template and an attribution line. Markers and routes are mapped to Marker and Polyline elements, with popups for labels. The Polyline positions are mapped with a return type of a number pair tuple, so the compiler accepts them. The component returns an object with a default key, which is the shape React.lazy expects from a module.

## The server safe wrapper
Lines: 283-304

MapView is the exported function. It reads the surface context and wraps MapViewImpl in Suspense. The fallback is an empty Box of the same height with a muted background and the same test id, so the layout does not jump. On the server, and until the lazy code finishes loading, only the fallback renders.

Pages that show locations in the renderer use this component. Leaflet, react-leaflet and the surface hook are defined outside this file.

```mermaid
sequenceDiagram
MapView->>Suspense: render fallback
Suspense->>MapViewImpl: lazy load
MapViewImpl->>Leaflet: import modules
Leaflet->>MapViewImpl: MapViewInner
MapViewImpl->>MapView: real map shown
```
