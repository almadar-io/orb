## What this file is for
Lines: 1-24
This module turns raw wheel and touch input into named gestures that a canvas's gestureMap can map to semantic events. GestureMap is a Record from a gesture name to an EventKey from core. Gesture is a union of six names: WheelUp, WheelDown and four swipe directions.

The exported constants set the thresholds: a wheel stream must travel 30 CSS pixels to count, a stream is over after 180 milliseconds of quiet, a swipe needs 48 pixels of finger travel, and a touch held longer than 900 milliseconds is a press or drag. Each has a comment that gives the reason, for example that a trackpad's inertia keeps a stream alive until the quiet time passes.

wheelPixels converts a wheel event's vertical delta into pixels, depending on the deltaMode: mode one is lines, converted with a 16 pixel line height, mode two is pages, converted with the page height, and anything else is already pixels. The parameter type is a small object type, so a real WheelEvent or a plain object both fit.

## One wheel stream, one gesture
Lines: 25-53
WheelGesture is an interface with one method, feed, taking pixels and a time and returning a Gesture or undefined. createWheelGesture returns an object that closes over three variables: the accumulated travel, a fired flag and the last event time, which starts at negative infinity. On each feed, a gap longer than the quiet period resets travel and the flag. After a gesture has fired, the rest of the stream returns undefined. Otherwise the pixels are added, and once the absolute travel reaches the threshold it fires WheelDown for positive travel or WheelUp for negative, once. Closures hold the state privately, which is the TypeScript counterpart of a struct with private fields.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Gathering : first event
Gathering --> Fired : travel reaches 30
Fired --> Idle : 180 ms quiet
Gathering --> Idle : 180 ms quiet
```

## Swipes and map checks
Lines: 54-71
swipeGesture takes the finger travel in x and y and the held time. A long hold or too little travel gives undefined. Otherwise the larger axis decides between horizontal and vertical, and the sign names the direction. mapsWheel and mapsSwipe check whether a gesture map declares any wheel or swipe entry, so a host leaves the default behavior alone when nothing is mapped.

OrbitalCanvas3D in the drawable folder imports createWheelGesture, mapsSwipe, mapsWheel, swipeGesture and wheelPixels from this file.
