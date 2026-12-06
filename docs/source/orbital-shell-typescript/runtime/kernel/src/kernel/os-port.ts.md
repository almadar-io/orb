## What this file is for
Lines: 1-24
This file defines the os ports of a kernel host, written with no Node built-in modules so the browser bundle can import them. The header says the only os answerer a host ships is the native add-on's OsHost, reached through createNativeOsPort. A wasm kernel installs none, so every os ask there is unsupported. The grant check is the Rust OsGrants, never TypeScript.

It imports types only, from the core package, the core kernel-wire module and the sibling wire file. Several literal union types name the kinds of file modes, network kinds, stdio kinds, system kinds and desktop kinds. OsRequirement is a discriminated union: each member has a need field with a distinct literal, such as fs, exec, net, env, stdio, sys or desktop, and its own extra fields. It mirrors the Rust OsRequirement as JSON.

## The grant port
Lines: 26-44
OsGrantPort is an interface for the grant decisions the kernel owns: allows, globMatches, isPublicAddress, anchor and resolveArgs. The comments name the Rust functions behind each, so TypeScript only forwards the question. resolveArgs returns Settled, an ok or error union. OsAnchorProblem reports an anchored grant that grants nothing.

## The host port and completions
Lines: 46-88
OsHostPort is what a host answers an os ask with. The required answer method returns a promise of Settled. The optional methods defer, stream and cancel add keyed completions: defer runs a completion-deferring operation in the background and delivers its outcome once, and stream binds, answers once and then calls message until the stream ends, with fail and ended callbacks. A host without them answers in place. close drops every handle.

OsCompletionEvent, OsCompletionPort, OsTlsStep and OsTlsPort describe the event a deferred call fires and the kernel's TLS state machine for sockets, where a raw outcome goes in and either the next raw ask or the program's outcome comes out, citing EXEC-HTTP-7.

```mermaid
classDiagram
OsHostPort --> OsGrantPort : grants
OsHostPort --> OsCompletionPort : completions
OsHostPort --> OsTlsPort : tls
```

## Ports over the wasm kernel
Lines: 90-153
kernelOsTls, kernelOsCompletions and kernelOsGrants each take a small interface of kernel exports and return a port object whose methods JSON.stringify their input, call the kernel and JSON.parse the answer. They are factories: functions that return objects of closures. kernelOsCompletions reads the list of deferring and streaming operations once, then answers defers and streams with includes. Nothing is copied from Rust; the comments name OsOp::defers_completion, OsOp::is_stream and the other rules these call.

## Anchors
Lines: 155-200
OsAnchors holds the home, start, executable directory, executable and environment, all optional and readonly. AnchoredPath is a union of plain, anchored and unknown. expandAnchor reads a tilde or dot prefix with startsWith and slice and joins it onto the anchor directory, trimming trailing slashes with a regular expression. anchoredForms lists a path and its tilde and dot forms. anchoredGrants returns a port that spreads the original and overrides allows so a filesystem need matches any form with some.

## The native os port
Lines: 202-297
NativeListener is a union of defer and stream listeners, and NativeAnswer is Settled or a deferred marker. createNativeOsPort builds an OsHostPort over the native add-on class. A Map holds listeners by key. A WeakSet records which server handles already received the anchors, so setOsAnchors runs once for each handle.

The native host is constructed with a callback that receives completions by key, kind and JSON. It routes each to its listener: a deferred listener gets the outcome once and is removed; a stream listener gets messages until its message callback returns false, which cancels the key, or a complete or ended event. The returned object has answer, defer, stream, cancel and close. Each wraps the native call in try and catch and turns a thrown cause into an invalid error, so a native failure is a typed answer.

```mermaid
sequenceDiagram
Host->>NativeOsPort: defer key
NativeOsPort->>OsHost: answerKeyed
OsHost->>NativeOsPort: completion callback
NativeOsPort->>Host: deliver outcome
```

The host file imports OsHostPort, OsCompletionPort, OsTlsPort and OsCompletionEvent for its os handling, the fetch port file implements OsHostPort for browsers, and the engine calls the kernel for anchors and grants. The package index re-exports this file.
