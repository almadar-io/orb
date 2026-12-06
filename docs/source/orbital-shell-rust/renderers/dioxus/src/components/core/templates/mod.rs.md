## What this file is for
Lines: 1-6
This file is the module index of the core templates folder in the Dioxus renderer. Its doc comment calls it the core templates renderers. It holds no code of its own, only four public module declarations.

pub mod auth_layout, counter_template, dashboard_layout and generic_app_template tell the compiler to load each file from this folder and make it visible to the rest of the crate. A file belongs to the program only when a parent module declares it, so adding a template takes a new file and one line here.

```mermaid
flowchart LR
A[templates mod] --> B[auth_layout]
A --> C[counter_template]
A --> D[dashboard_layout]
A --> E[generic_app_template]
```

## How the crate uses it
Lines: 6-6
Each of the four modules defines a renderer struct for one template pattern. The register.rs file in the parent folder imports those structs from these module paths and adds them to the registry. The auth layout also imports helper functions from dashboard_layout by a relative path, which works because both are siblings declared here.
