## What this file is for
Lines: 1-31
This small module has one function, retire, which frees a large value off the calling thread. A replaced scene tree can take milliseconds to drop, and dropping it on the frame thread would cause a visible hitch.

retire is generic over T with bounds Send and 'static: the value must be safe to move to another thread and must not borrow anything short lived. On non-wasm targets it keeps a static OnceLock holding an optional Mutex around an mpsc Sender. The first call spawns a named thread, canvas-retire, that receives boxed values and drops each one. Garbage is a boxed Send trait object, so any type fits one channel.

Sending takes the lock, recovering from poisoning with into_inner. If the send fails because the receiver is gone, the error gives the value back and it is dropped in place. On the web, or if the thread could not start, the value is simply dropped where it is.

```mermaid
flowchart LR
A[retire] --> B[BIN sender]
B --> C[canvas-retire thread]
C --> D[drop]
A -->|fallback| D
```

## The test and how the crate uses it
Lines: 33-50
The test defines a Marks type whose Drop implementation sends the current thread id through a channel. After retiring a Marks, it waits up to five seconds for the id and asserts it differs from the test thread. As a control, a plain drop must report the test thread itself.

Other host modules call retire when a scene is replaced, so the old tree is freed in the background. It is pub(crate), so it is not part of the public API.

```mermaid
sequenceDiagram
participant T as test
participant R as retire
participant B as canvas-retire
T->>R: Marks value
R->>B: send
B-->>T: thread id on drop
```
