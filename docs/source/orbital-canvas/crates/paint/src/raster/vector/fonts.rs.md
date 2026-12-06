## What this file is for
Lines: 1-37
This file holds the faces that text is drawn in: the bundled fonts, faces a host supplies for scripts nothing else covers, and a generation counter that moves whenever a face is added. It is a child of the vector module and uses use super::star to share the parent's imports.

The first part is a list of pub(super) statics whose type is a static byte slice, each initialized with include_bytes. That macro embeds a file into the compiled binary at build time, so the fonts ship inside the program with no runtime file access. The files are a Latin face, Arabic regular and bold, mono regular and bold, serif regular and bold, display regular and bold, body regular and bold, and an emoji face.

## FontId
Lines: 38-85
FontId is a Copy enum naming every face. It has one variant for each bundled face and two variants that carry data: Host with a u16 index for a face the host supplied, and Url with a u16 index for a theme family file. The derive of Hash, Eq and Copy lets the value be used as a map key and passed by value.

faux_bold says whether a face needs to be emboldened by stroking. For Url faces it asks the url_face_real_bold function. For the others it uses matches with an or pattern to list the faces that have a real bold or are never emboldened.

```mermaid
classDiagram
FontId --> LatinBytes : Latin
FontId --> HostFaces : Host
FontId --> UrlFaces : Url
```

## Looking up faces
Lines: 87-139
font_for maps a FontId to a rustybuzz Face with a static lifetime. A function-local static OnceLock holds an array of twelve optional faces, each parsed from the bundled bytes with Face::from_slice, which borrows the byte slice and so needs it to be static. The match picks an index. Host and Url variants look in a registry through a read lock, with the question mark operator inside an Option function, where read().ok()? turns a poisoned lock into None.

features_for returns a static slice of shaping features. For the mono faces it returns two features that turn off the contextual alternates and ligatures, so code is drawn as typed, and for all others an empty slice. The array is created once through OnceLock.

## Theme font files by url
Lines: 141-213
UrlFace holds a url, a bold flag, an optional face and a real_bold flag. UrlFaces is a type alias for an RwLock around a Vec of them, and url_faces creates the global registry. url_font loads the face of a theme family, asking orbital_canvas_base::faces for the file, and uses a closure named found with a slice parameter to find an existing entry by url and weight. It checks under a read lock, fetches bytes through the asset module, takes the write lock and checks again.

The notable idea here is Box::leak. It turns a heap allocation into a reference that lives for the rest of the program, giving the static lifetime that rustybuzz faces need. The bytes are leaked, the parsed face is leaked, and the faces are never freed, an accepted trade for a cache that lives for the whole process. If the file has a weight axis, set_variations picks 400 or 700, clamped to the axis range, and real_bold is recorded. A non-font file is logged and stored as None so it is not parsed again. The function bumps FONT_GENERATION with a sequentially consistent atomic add and returns the new FontId. url_face_real_bold reads the flag back.

## Host faces and missing scripts
Lines: 215-304
HostFaces is a registry of pairs of Script and face. MissingScripts is a struct with a list of pending reports and a map of one sample character per script; it derives Default. MissingScript is a public serializable report with the ISO name and a sample string. The registry is again a OnceLock around a Mutex.

add_font_face is the public entry for a host to supply a face. It parses the script name, leaks the bytes, parses the face, and refuses a face with no glyph for the sample character the script was reported with, returning an Err string. It stores the face once per script and bumps the generation. take_missing_scripts drains the pending list with std::mem::take, which swaps in an empty Vec and returns the old one. font_generation reads the counter. note_missing records a script once, using the HashMap entry API with the Vacant variant. face returns the Latin face.

A test-only mutex, FONT_GENERATION_TEST_LOCK, is compiled under cfg any of test or the test-support feature, so tests that change the generation take turns with tests that rely on it staying still.

The shaping and glyph modules in the vector directory call font_for, features_for and url_font, and bounds.rs reads font_generation to invalidate its cache.
