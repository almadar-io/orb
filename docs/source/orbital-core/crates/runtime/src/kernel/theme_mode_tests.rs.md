## What this file is for
Lines: 1-33
This small test module checks how the kernel resolves a theme mode. It is compiled only for tests. kernel_with builds a server RuntimeKernel over an in-memory entity cache with the default configuration and registers a schema. schema_with_theme builds a one-orbital schema from JSON with a theme key at the top, so the tests can vary only the key.

## The tests
Lines: 35-60
The first test says a declared key ending in dark, here clay-dark, must resolve as Dark when set_theme_mode was never called. The kernel's unset toggle must not silently force Light over the key's own suffix. The assertions read the key and the mode of the resolved theme, comparing the mode with the ThemeMode enum.

The second test calls set_theme_mode with Light and shows an explicit call still overrides the suffix, so the resolved key becomes clay-light. Together they show the order of precedence: an explicit call wins, then the key's own suffix. The theme code that these tests protect lives in the kernel's presentation state and in orbital_core_base; nothing else uses this file.

```mermaid
flowchart LR
A[declared key] --> B[resolved_theme]
C[set_theme_mode] --> B
B --> D[key and mode]
```
