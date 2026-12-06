## What this file is for
Lines: 1-12
This file renders a QR code scanner for the iOS shell using the camera. It lives in the SwiftUI renderers under molecules, the tier of token styled grouped containers, and imports AVFoundation, Apple's media capture framework.

AtomQrPreviewView is a final class that subclasses UIView. It overrides the class property layerClass so the view's backing layer is an AVCaptureVideoPreviewLayer, the layer type that shows live camera frames. The previewLayer property casts the layer back to that type with the optional cast operator.

## The capture session
Lines: 14-83
AtomQrSession is a final class that subclasses NSObject and adopts AVCaptureMetadataOutputObjectsDelegate. It owns an AVCaptureSession, a private serial DispatchQueue, a metadata output and the last scanned value. Two closure properties, onScan and onState, have no-op defaults, so the owner can plug in callbacks later.

The apply function takes a facing mode and a running flag and does all camera work on the private queue, which keeps the main thread free. When not running it stops the session and reports ready false. Otherwise it picks the front or back wide angle device with guard let, and reports an error if none exists. A switch on the authorization status starts the session when authorized, asks for access when not yet determined, and reports permission denied otherwise.

The start function configures inputs and outputs between beginConfiguration and commitConfiguration, so changes apply as one batch. It removes old inputs, adds the new one if the session allows, adds the metadata output once with the QR type, starts running and reports ready. A do and catch block turns a thrown error into a failure report. The delegate method takes the first QR code in the metadata objects and calls onScan only when it differs from the last value, which avoids reporting the same code on every frame.

```mermaid
stateDiagram-v2
[*] --> Stopped
Stopped --> Asking : not determined
Asking --> Running : granted
Asking --> Failed : denied
Stopped --> Running : authorized
Running --> Stopped : not running
```

## The camera bridge and overlay
Lines: 85-160
AtomQrCamera conforms to UIViewRepresentable, the protocol that embeds a UIKit view. Its nested Coordinator class owns the AtomQrSession and remembers the last applied key. makeUIView creates the preview view, attaches the session and sets resize aspect fill. updateUIView refreshes the callbacks and calls apply only when the key made of facing and running has changed. dismantleUIView, a static method SwiftUI calls on removal, stops the session.

AtomQrOverlay is a plain View that draws corner brackets and a center line with Path inside a GeometryReader. Coordinates are fractions of the size at fifteen and eighty five percent. It ignores hits and is hidden from accessibility.

```mermaid
flowchart LR
A[AtomQrCamera] --> B[Coordinator]
B --> C[AtomQrSession]
C --> D[Capture session]
A --> E[Preview view]
```

## The molecule
Lines: 162-215
QrScannerMoleculeView holds State for the facing mode, paused flag, a failure message and a ready flag. The init seeds facing and paused from props. The hasFallback property checks whether a fallback prop holds a non empty string, array or dictionary.

The emit function sends the scanEvent with a payload of the text, the format QR_CODE and a millisecond timestamp. The control function draws a round icon button with an inverse color, accessibility label and button trait. The failureLayer shows a camera icon, Camera unavailable and the failure message.

## The body
Lines: 217-263
When a failure occurred and a fallback exists, the fallback slot replaces the scanner. Otherwise a ZStack layers a dark background, the camera, the overlay when ready and not paused, the failure layer, a Paused scrim when paused, and pause and camera switch controls. The camera callbacks set failure and ready. The scanner is square, clipped, and onChange handlers sync paused and facing from the props.

## The public renderer
Lines: 265-272
QrScannerRenderer is the ViewBuilder entry returning AnyView. The renderer registry defined elsewhere calls it.

```mermaid
sequenceDiagram
participant V as QrScanner view
participant C as AtomQrCamera
participant S as AtomQrSession
V->>C: facing and running
C->>S: apply
S->>V: onState ready
S->>V: onScan text
```
