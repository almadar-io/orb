## The root view
Lines: 1-7
This Swift template file defines ContentView, the view shown inside the app's window. It imports SwiftUI and declares a struct that conforms to the View protocol, which requires a body property returning some View. The some keyword is an opaque return type: the compiler knows the exact type while callers only see that it is a View.

The body returns GeneratedApp, a view that is not defined in this file. It is produced by the iOS backend when it generates the project, so ContentView is a stable seam between the fixed template and the generated code.

```mermaid
flowchart LR
A[App] --> B[ContentView]
B --> C[GeneratedApp]
```

## How the project uses it
Lines: 7-7
App.swift builds this view inside its WindowGroup. Changing the generated part never requires editing this file, because ContentView only names GeneratedApp.
