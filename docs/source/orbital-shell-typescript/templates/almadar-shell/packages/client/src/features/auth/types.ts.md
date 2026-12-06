## What this file is for
Lines: 1-10

This file holds the type definitions of the auth feature. It has no runtime code. The first line re-exports two types from the shell-web auth package under local names with export type and the as keyword: AuthContextValue becomes AuthContextType and SignedInUser becomes AuthViewer. Renaming at the boundary gives the app its own vocabulary while the real definitions stay in the package.

LoginCredentials is an interface with a required email and password, both strings. SignUpCredentials extends it, so it has all the same fields plus an optional displayName. Interface extension is how TypeScript reuses a shape, and the question mark marks a field that may be absent.

```mermaid
classDiagram
LoginCredentials <|-- SignUpCredentials
```

## How the template uses it
Lines: 10-10

The auth index re-exports all four names. Which component uses them is not shown in this file; the Login component in this template reads its form values from its own state instead.
