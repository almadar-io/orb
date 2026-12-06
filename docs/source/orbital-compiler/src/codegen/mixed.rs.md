## What this file is for
Lines: 1-32
This file holds what a compile reports and what a mixed frontend and backend compile adds around the shells' own files: the docker-compose file, the frontend's env file and the steps to run both. It sits in the codegen module of orbital-compiler and is pure text generation with no I/O.

MixedShell is a Copy enum with seven variants: Typescript, Python, Rust, Android, Ios, ChromeExtension and Os. Deriving Copy lets it be passed by value everywhere. CompileReport is a struct with public fields for lines, a file count, warnings and next steps, deriving Default so an empty report is easy to create. The impl of MixedShell has a private method port_url that matches on self and returns a static string: the server style backends use port 3030 and the others 8000.

```mermaid
classDiagram
MixedShell <|-- Typescript
MixedShell <|-- Python
MixedShell <|-- Rust
MixedShell <|-- Android
MixedShell <|-- 3 more shells
```

## Backend URL and pair refusal
Lines: 33-52
backend_url returns the URL a browser reaches the backend at, using map_or on an Option with the method path MixedShell::port_url as the function. The default is port 8000 when there is no backend. refuse_pair returns an Option of a static string explaining why a pair cannot compile together. It checks whether either side is the chrome extension by putting both in an array and calling contains on a Some value, and then matches on the backend to refuse Android and iOS as backends.

## The docker-compose file
Lines: 53-90
docker_compose builds the text in a String starting with a version header. It matches on the backend, adding a service with port 3030 for Python, and for Typescript or Rust with an or pattern inside Some, and nothing for others, using an empty arm. It then computes the URL and matches on the frontend: Typescript gets a build with a VITE_API_URL argument, Python gets an environment variable, Rust an argument, and Android, iOS, the extension and the OS image get only comments, since they are not services. The format macro with an inline url interpolates the value.

```mermaid
flowchart LR
A[backend] --> C[docker_compose]
B[frontend] --> C
C --> D[backend_url]
C --> E[compose text]
```

## Env file and run steps
Lines: 91-119
frontend_env returns the env text: the Typescript frontend uses VITE_API_URL, while Python, Rust, Android and iOS use API_URL, and the extension, the OS and no frontend give an empty string. The match covers every case, and the compiler checks that it is exhaustive. run_steps returns the commands that run a generated pair as a vector of strings, built from an array and turned into a vector with to_vec; a blank entry separates groups.

## Tests and how the crate uses this file
Lines: 120-174
The tests use a glob import of the enum variants. They check the Typescript over Python compose output and env file, a native frontend getting comments rather than a service, the refused pairs, and that the run steps start with a change to the output directory.

The compile command and the generate code in the compiler and command line use these functions to assemble the extra files and report lines around the shells' own output.
