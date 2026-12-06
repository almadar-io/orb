## The app entry point
Lines: 1-10
This is a Swift template file, not Rust. It is part of the SwiftUI project that the iOS shell copies out for each generated app. The token {{APP_CLASS_NAME}} is a placeholder that the shell replaces with the app's name when it writes the project, so the compiled struct is named after the program followed by App.

The struct conforms to the App protocol from SwiftUI, and the @main attribute marks it as the program entry. The App protocol requires a body property that returns a Scene. The body here returns a WindowGroup, a scene that creates the app's window, and its content is ContentView.

```mermaid
flowchart LR
A[App struct] --> B[WindowGroup]
B --> C[ContentView]
```

## How the rest of the project uses it
Lines: 10-10
The file only starts the app and shows ContentView, which lives in a sibling file. Everything displayed comes from the generated code that ContentView references. The placeholder replacement is done by the Rust side of the shell, which is defined in other files.
