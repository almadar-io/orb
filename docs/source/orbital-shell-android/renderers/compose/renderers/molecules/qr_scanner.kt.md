## What this file is for
Lines: 1-57
This file defines QrScannerRenderer, a camera view that scans QR codes and sends each new code to the program. It is a molecule in the Android shell, and it is one of the few that talks to hardware: it imports CameraX for the camera, ML Kit for barcode recognition, and Android permission classes.

The first private function, almadarQrAnalyze, receives a camera frame as an ImageProxy. If the frame has no media image it is closed and the function returns early. Otherwise it passes the image and its rotation to the scanner, and on success calls onCode with the first non-null raw value, or an empty string. The frame is closed in a complete listener, whatever the outcome, which matters because CameraX stops delivering frames until each one is closed. The annotation OptIn for ExperimentalGetImage acknowledges the experimental API that gives access to the media image.

```mermaid
flowchart LR
A[ImageProxy] --> B[BarcodeScanner]
B --> C[onCode]
B --> D[close frame]
```

## The overlay
Lines: 58-75
AlmadarQrOverlay is a private composable that draws with a Canvas. It computes a square at 15 to 85 percent of the size, builds a Path with four corner brackets using moveTo and lineTo, strokes it, and draws a faint line across the middle like a scan line.

## State, permission and errors
Lines: 76-117
QrScannerRenderer reads the Android context and the lifecycle owner from CompositionLocals. rememberUpdatedState keeps current props and callbacks available to long-lived camera callbacks. paused and facing are state initialized from props and kept in sync with LaunchedEffect blocks. hasCamera checks the device features. The camera permission is state, and rememberLauncherForActivityResult registers a permission request whose result updates granted and denied. A LaunchedEffect asks for permission when there is a camera but no grant. previewView is a CameraX PreviewView created only if a camera exists.

error is a when without subject giving a message for no camera, denied permission, or the last failure. emit is a local function that sends the scanEvent with the text, format and a timestamp.

## Binding the camera
Lines: 118-163
DisposableEffect runs setup when its keys change and an onDispose block when they change again or the composable leaves, which is Compose's way to pair acquiring and releasing a resource. When there is no view, no permission or the scanner is paused, it resets ready and returns an empty dispose through a labeled return. Otherwise it creates an executor, a QR only scanner and a camera provider, and in the listener builds a Preview and an ImageAnalysis with the keep only latest strategy. The analyzer calls almadarQrAnalyze and emits a code only when it differs from the last one in lastCode, so a code held in front of the camera is sent once. The front or back selector follows facing, and any exception is caught and stored as the failure. onDispose unbinds the camera, closes the scanner and shuts down the executor.

```mermaid
sequenceDiagram
participant Effect
participant Camera
participant Scanner
participant Runtime
Effect->>Camera: bind preview and analysis
Camera->>Scanner: frame
Scanner->>Runtime: onEvent scanEvent text
```

## The scanner surface
Lines: 164-223
If there is an error and the program supplied a fallback node, the fallback is drawn instead. Otherwise a square clipped Box shows the AndroidView with the preview, the overlay when ready, an error message or a Paused scrim, and two round control buttons that toggle paused and flip the facing between environment and user. The controls are built by a local composable lambda, and they are local actions, so toggling never reaches the runtime. The renderer registry of the shell maps the QR scanner pattern to QrScannerRenderer.
