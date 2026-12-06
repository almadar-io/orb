## What this file is for
Lines: 1-11
This file is the root of the util module in the eval crate. Its comment says it holds small cross-crate utilities that belong to no single schema or intermediate-form concern, and it notes that orbital-core is the most upstream crate, so orbital-lolo, orbital-compiler and orbital-cli all depend on it. A helper that two of them need therefore lives here.

## Submodules and re-exports
Lines: 5-11
The file declares three public submodules: canonical_json, shared_log and visit_key. It then re-exports the main items with pub use: canonical_json and into_canonical_json from the first, SharedLog from the second, and dispatch_visit_key and DispatchVisits from the third. The visit_key file is not part of this lesson, so its contents are defined elsewhere.

Re-exporting with pub use shortens import paths for callers while keeping the source files separate. A single braced list in one use declaration brings several names from one module.

```mermaid
flowchart LR
A[util] --> B[canonical json]
A --> C[shared log]
A --> D[visit key]
```

## How the rest of the crate uses it
Lines: 11-11
The evaluator uses SharedLog to hold the log of previous events and states across a dispatch. The canonical JSON functions are used wherever a schema is serialized so the bytes are the same every run. Both are described in their own lessons.
