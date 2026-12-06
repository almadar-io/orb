## What this file is for
Lines: 1-33

This ESLint rule prevents Firestore queries and direct database access from being written inline in route handler files. Data access belongs in a service layer such as DataService or the StoreContract abstraction. It has no imports.

The meta declares a problem rule in the Almadar Services category, marked recommended, with three messages: inlineFirestore, directDbAccess and firestoreImport. The schema allows one option, routePatterns, an array of strings with the default list routes/, src/routes/ and api/.

## Deciding what a route file is
Lines: 35-45

create reads the option and falls back to the default patterns. A file is a route file when its path includes any of the patterns, tested with the array method some. The variable hasRouteHandlerPattern starts false and is a mutable flag in the closure. Visitors set it as they find evidence that the file defines HTTP routes, so a file outside the route folders can still be treated as one.

```mermaid
flowchart LR
A[routePatterns] --> B[isRouteFile]
C[app or router verb call] --> D[hasRouteHandlerPattern]
B --> E[report allowed]
D --> E
```

## Imports and route detection
Lines: 47-69

The ImportDeclaration visitor reports an import of firebase-admin or the Google Cloud Firestore package, but only when the file is a route file.

Two visitors use ESLint selectors, written as strings with attribute tests. They match calls where the object is named app or router and the method name matches a regular expression of get, post, put, delete or patch. Their handlers take an unused node parameter and just set the flag. ESLint selectors are a compact way to match node shapes without writing the checks by hand.

## Firestore calls and direct db access
Lines: 71-117

A third selector matches every call whose callee is a member expression. It reads the method name and checks it against a list of Firestore method names such as collection, doc, where, orderBy and runTransaction. It then derives an object name from the callee object, either its own name or its property name, and lower-cases it to see whether it contains db, firestore, admin, firestoreDb or firebase. If so, and the file is a route file or has route patterns, it reports inlineFirestore.

The last selector matches any member expression whose object is named db and reports directDbAccess under the same condition. Because the flag may be set after an earlier call was visited, order in the file matters. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[Firestore method] --> B[Firestore like object]
B --> C[route file or handler]
C --> D[inlineFirestore]
```
