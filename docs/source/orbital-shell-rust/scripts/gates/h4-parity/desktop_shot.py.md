## What the script is for
Lines: 1-9
desktop_shot.py asks the orb-desktop binary to take one screenshot of a program item. Its docstring gives the call shape: a resolved orb file, an item, an output folder, and an optional route and server. It is the desktop half of the h4 parity gate: the web half is cdp_shot.mjs and the pair is merged by composite.py.

The imports are json, os, subprocess and sys, all from the standard library. The three required values are unpacked from sys.argv. The route and server are optional, so each is read with a conditional expression that checks the argument count and falls back to None. The path of the desktop binary is read from the ORB_DESKTOP environment variable with indexing, which raises a KeyError when it is not set. That is a deliberate fail early: running the gate without the binary should stop at once and say which variable is missing.

```mermaid
flowchart LR
A[orb file and item] --> B[envelope]
C[route and server] --> B
D[ORB DESKTOP] --> E[subprocess]
```

## Sending the request
Lines: 10-19
The script builds an envelope dict. It has a protocol number of one and a request dict with the command screenshot, the renderer dioxus, the item, the whole schema loaded from the orb file with json.load, and the output directory. The route and server keys are added only when given, using the double star unpacking inside a dict literal with a conditional dict, which yields an empty dict when the value is None. This keeps the request free of null fields.

It runs the binary with the single word argument request using subprocess.run. The envelope is serialized with json.dumps and passed on standard input with the input argument. Output is captured as text with capture_output and text, and a timeout of one hundred eighty seconds stops a hung renderer. The standard output of the binary is copied to the script's own standard output, which is how the caller learns which files were written, and the standard error is copied to standard error. If the binary exited with a nonzero code, the script exits with the same code, so a failure passes up to the shell driver of the gate.

This is the same request and answer envelope shape used by the other host binaries of the Rust shell: a JSON request on standard input and a JSON or text answer on standard output. The script only transports it and does not interpret the answer.

```mermaid
sequenceDiagram
participant S as desktop shot
participant B as orb desktop
S->>B: run request with envelope
B-->>S: files written
S-->>S: copy output
S-->>S: exit with same code
```
