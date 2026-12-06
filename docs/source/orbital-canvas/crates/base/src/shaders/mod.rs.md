## What this file is for
Lines: 1-4
This module holds the WGSL shader text that a canvas assembles from parts. WGSL is the shader language of WebGPU. The module comment names two assemblies: the SDF material prelude that every 2D material is appended to, and the lit 3D pass, with its image-based lighting and transmission, that every 3D surface shader is appended to. The mappers check a program's WGSL against these modules before a scene is accepted, and the GPU passes compile the same text.

## Constants built at compile time
Lines: 5-21
Each public constant is a static string slice produced by include_str, a macro that reads a file at compile time and embeds its text in the binary. SDF_PRELUDE, PRELUDE_3D, CUBE_UV and TRANSMISSION each include one .wgsl file that sits next to this module. IBL joins two files with the concat macro, which also works at compile time, so the cube-map helpers come before the environment lighting code. The private constants LIT and SURFACE include two more files, and PLAIN_SHADE is a literal with a shade function that returns the pixel colour. The files themselves are defined elsewhere.

```mermaid
flowchart LR
A[SDF PRELUDE] --> B[material source]
C[PRELUDE 3D] --> D[lit source]
E[IBL] --> D
F[TRANSMISSION] --> D
D --> G[surface source]
```

## Assembling and checking sources
Lines: 22-53
material_source concatenates the SDF prelude and a program's WGSL with the slice concat method, which makes a new String from an array of string slices. plain_material_source does the same with PLAIN_SHADE for a shape that has no material. lit_source joins the 3D prelude, the lit pass, IBL and transmission. surface_source adds the surface fragment stage and the program's WGSL after the lit source; it borrows the temporary string with as_str so the array holds only slices.

check_material and check_surface return Result of unit or String. Each calls check_module in the shader_check module of the support code, passing a kind name, the program text and a closure that builds the full module only when needed. A closure here delays the work until the cache misses.

```mermaid
sequenceDiagram
Mapper->>check_surface: program WGSL
check_surface->>check_module: kind and closure
check_module-->>check_surface: Ok or error text
check_surface-->>Mapper: Result
```

## How the crate uses it
Lines: 1-53
The mappers call check_material and check_surface so a scene whose shader would not run on every host is refused before any device sees it. The GPU passes, defined elsewhere, call the source functions to get the text they compile.
