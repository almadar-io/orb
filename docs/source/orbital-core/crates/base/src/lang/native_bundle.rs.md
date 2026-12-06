## What this file is for
Lines: 1-24
This file describes the prebuilt native renderer library that a shell links into an app it generates. A bundle is a directory with a manifest.json and one library per target. The manifest records the contract version, the shell version, a feature set and the SHA-256 hash of each library. A shell refuses any bundle that does not match what it expects.

NativeBundleManifest is a struct that derives Serialize and Deserialize from serde. The attributes rename_all camelCase and deny_unknown_fields mean the JSON keys are camel case and any unexpected key is a parse error. The libraries field is a BTreeMap, which keeps keys sorted, so the written manifest is stable.

## Expectation and error types
Lines: 26-43
NativeBundleExpectation holds what a shell needs: a contract version, a shell version, a feature set, the library file name and the list of targets. Its fields are borrowed string slices, so the struct carries a lifetime parameter named a. A lifetime parameter tells the compiler that the struct cannot outlive the data it borrows, which avoids copying.

NativeBundleError is an enum with three variants, Io, Manifest and Library, each carrying a path. It derives Error through the thiserror crate. The Io variant names its inner error source, so the error chain is kept.

```mermaid
classDiagram
NativeBundleManifest --> NativeBundleExpectation : compared with
NativeBundleError <|-- Io
NativeBundleError <|-- Manifest
NativeBundleError <|-- Library
```

## Bundled files and hashing
Lines: 45-89
BUNDLED_FILES is the file name bundle-files.json. BundledFiles lists the remote files a generated native app carries instead of downloading, each as a BundledFile with a url and a relative path. BundledFiles derives Default, so an empty list is easy to make. The method theme_fonts takes an OrbitalSchema, asks the theme module for the painted themes and their font files, and numbers them with enumerate to make paths such as fonts/0. The theme module is defined elsewhere.

file_sha256 opens a file and reads it in chunks of 65536 bytes into a fixed array, feeding each chunk to a Sha256 digest. Reading in chunks keeps memory use constant for large libraries. The io closure builds an Io error from a source; it is passed directly to map_err. The result is formatted with the x format specifier as lowercase hex.

## Verifying the libraries
Lines: 91-150
verified_libraries takes the bundle directory, the expectation and a header check passed as impl Fn on a byte slice. It reads and parses the manifest with from_json_slice, then compares three fields to the expectation and returns a Manifest error describing the difference if they differ.

For each expected target it looks up the recorded hash with let else, builds the library path, and reads the first 64 bytes into a header array. The header function must accept those bytes, for example a check for an archive magic string, otherwise a Library error says it is not a library for that target. Finally the real hash must match the manifest. On success the function returns a Vec of target and path pairs. Slicing header with the count read avoids looking at unread zero bytes.

```mermaid
flowchart LR
A[manifest.json] --> B[compare versions]
B --> C[header_ok]
C --> D[file_sha256]
D --> E[library paths]
```

## Tests and how the crate uses it
Lines: 152-220
The test module builds a program from JSON and checks that theme_fonts lists each distinct font url once, in sorted order, with its own path, and that a theme with no font file lists none. A second test writes a bundle into a temporary directory and shows that a matching bundle is accepted, while another feature set, a missing target, a foreign header and a changed library are each refused. The helper expect has its own lifetime, and the tests show the closure type being given for header_ok.

Shells for android and ios call verified_libraries before linking, and the compile step uses BundledFiles to write bundle-files.json. Those callers are defined in other crates.
