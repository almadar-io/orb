## What this file is for
Lines: 1-2

This is a barrel file, an index that gathers the components of a folder under one import path. It has two lines. Each uses export default-as re-export syntax: the default export of Login and of UserProfile is re-exported under a named export, Login and UserProfile respectively.

A module with a default export can only be imported with a name chosen at the import site; re-exporting it by name gives all importers one agreed name and lets them import several components from one path.

```mermaid
flowchart LR
A[Login] --> C[components index]
B[UserProfile] --> C
```

## How the template uses it
Lines: 2-2

The auth feature index, defined in the parent folder, can re-export from here. The PersonaSwitcher component is not listed in this barrel; the app reaches it through the feature index instead, which is defined elsewhere.
