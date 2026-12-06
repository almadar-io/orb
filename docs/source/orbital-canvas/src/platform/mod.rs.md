## What this file is for
Lines: 1-2
This module holds the platform specific glue for creating a surface. It does nothing itself except declare submodules, and the doc comment calls it platform specific surface initialization glue.

## Conditional modules
Lines: 3-5
Each submodule is declared under a cfg attribute. The android module exists only when target_os equals android, and the ios module only when target_os equals ios. On other targets the files are not even compiled, so the code in them can use platform handles that exist only there. This is conditional compilation: an attribute decides at build time whether an item exists.

```mermaid
flowchart LR
  A[platform] -->|target_os android| B[android]
  A -->|target_os ios| C[ios]
```

## How the crate uses it
Lines: 6-7
The root of the crate declares this module as public with pub mod platform, so a shell can call platform::android::init_from_native_window or platform::ios::init_from_metal_layer when built for that target. Desktop and web builds see an empty module.
