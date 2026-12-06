## What this file is for
Lines: 1-31
This small module exposes the gpu answerer for a browser host. There is one GpuHost per program instance. It sits over the handle table of the orbital-canvas crate and the page's WebGPU device. The header explains the flow: the host installs it in its Server through installGpu, the Server then holds every ask whose name starts with gpu, and answers it here by ticket through answerGpu, so no argument or answer ever crosses into JavaScript.

The only import is the wasm_bindgen prelude. The struct GpuHost is marked with the wasm_bindgen attribute, which makes it a class JavaScript can construct and hold. Its one field, inner, is an Rc of the orbital-canvas GpuHost, with crate visibility through pub(crate), so other modules in this crate, such as the Server code in the crate root, can reach it but JavaScript cannot. Rc is a reference counted pointer, which allows several owners in a single thread. It is the right choice here because WebAssembly in the browser runs on one thread, and it lets the server hold the same host that the page holds.

## Constructor and cleanup
Lines: 31-31
The Default trait is implemented by calling new, which satisfies a clippy rule that a public no-argument constructor should also have Default. The impl block with wasm_bindgen exposes the constructor through the constructor attribute, so JavaScript can write new GpuHost. It creates the inner host inside a new Rc. close_all, exported as closeAll, calls the inner close_all, which releases every handle in the table.

```mermaid
flowchart LR
A[Page] --> B[GpuHost]
B --> C[Rc GpuHost]
D[Server answerGpu] --> C
```

The crate root, defined elsewhere, uses the inner field when it installs the answerer into a kernel Server, and the Canvas3D type shares the same device.
