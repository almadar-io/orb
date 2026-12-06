## What this file is for
Lines: 1-15
This is the Rust entry point of the Android native GPU host. The first line is an inner attribute, cfg with target_os equal to android, that makes the whole file compile only for Android; on other targets it is empty. The imports bring in serde's Deserialize, CString from the standard library for C style names, and the Read trait.

NativeHost is an enum with two variants: Embedded, and Server, which holds a backend_url string. The derive Deserialize macro generates parsing code. The serde attributes say the enum is tagged by a mode field, with kebab case names, and unknown fields are denied. The rename on backend_url maps it to backendUrl in JSON. An enum with data per variant is Rust's tagged union, and serde turns a JSON field into the variant choice.

## Reading assets
Lines: 17-39
read_asset takes the Android app handle and an asset name. It builds a CString, which cannot contain interior null bytes, and expect panics with a message if the name is invalid. It opens the asset through the app's asset manager, reads it into a String and panics with a clear message if reading or UTF-8 decoding fails. Panicking is acceptable here, since a missing bundled file means the app cannot start.

AssetLazySource wraps the AndroidApp in a tuple struct and implements the LazySource trait from orbital_core::runtime. Its read method returns a Result with a String error instead of panicking. It opens the named asset, reads the text, parses it with orbital_core::schema::parse_schema and wraps the schema in a LazyProgram. Every failure goes through map_err and ok_or_else with the file name in the message, and the question mark operator returns early on an error. The comment ties this to the rule EXEC-LOAD-2 about lazy pages, which is defined in the execution semantics, not here.

```mermaid
flowchart LR
A[asset manager] --> B[read text]
B --> C[parse_schema]
C --> D[LazyProgram]
```

## Exported entry points
Lines: 41-72
Four functions are marked no_mangle, so their symbol names stay as written and Java or the loader can find them. One is gated by the native-a11y feature and returns 1 as a version marker for accessibility. Three have the Java_ prefix naming the JNI form: nativeIsEditableAt passes a point to orbital_client_dioxus and returns whether a text field is there, as a u8; nativePresented reports whether the first frame has shown; and nativeSetReducedMotion sets the reduced motion flag from a byte. The environment and class pointers are unused and typed as raw void pointers. Extern system declares the platform calling convention.

```mermaid
sequenceDiagram
Java->>lib.rs: nativeIsEditableAt x y
lib.rs->>orbital_client_dioxus: android_is_editable_at
orbital_client_dioxus-->>Java: 0 or 1
```

## The android_main startup
Lines: 74-109
android_main is the app's entry, called by android_activity with the AndroidApp. It installs a tracing subscriber at info level, ignoring a double init. It sets a panic hook that logs the panic info and a forced backtrace, because a device has no terminal. Then it reads language.json and installs it as the language bundle with orbital_core::language_data, reads program.orb, and reads native-host.json into a NativeHost with serde_json.

carried is a closure that reads any bundled asset as bytes; it borrows app. register_bundled_files receives the list of bundled files, read from the asset named by orbital_core::native_bundle::BUNDLED_FILES, plus that closure. An Arc of a trait object wraps AssetLazySource, cloning the app handle. set_android_app takes ownership of app, so it comes after the last borrow. The schema is parsed, stylesheets are made from it, and a match on the host variant starts the program: Embedded calls start, and Server calls start_server with the backend URL. The final expect panics if the GPU mount fails.

```mermaid
sequenceDiagram
Android->>android_main: AndroidApp
android_main->>orbital_core: install language and parse program
android_main->>orbital_client_dioxus: start or start_server
```

The rest of the shell packages program.orb, language.json and native-host.json into the app's assets; this file reads them and hands the program to the kernel and the Dioxus client, defined in other crates.
