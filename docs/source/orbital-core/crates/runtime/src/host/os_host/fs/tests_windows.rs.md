## What this file is for
Lines: 1-24
This is the Windows test module for the fs family, compiled only for tests on Windows through the cfg(all(test, windows)) declaration in the parent fs module. It is the twin of the Unix test file. Instead of a root path it uses a drive rooted glob, because grants on Windows name paths like /C:/x/y/**. The imports bring in the parent's items with use super::*, the argument helper bytes_value, the grant types FsGrant, FsMode and OsGrants, and the tempfile crate for scratch directories.

ALL is a constant array of the five FsMode values. glob_under turns a directory path into the grant glob for everything under it: it replaces backslashes with forward slashes, takes the first character as the upper cased drive letter, and formats the rest after a leading slash and the drive.

## The fixture and small helpers
Lines: 26-108
Fx owns a TempDir, a granted root inside it, the grants and the host handles. The field named with a leading underscore keeps the temporary directory alive until the fixture drops, which deletes it, a use of RAII. Fx::new creates the granted directory and a grant covering all five modes, so a sibling of the root is outside the grant. call builds an OsHost and runs the fs answer function, turning a None answer into a Closed error. ok panics with the op name if an operation fails, and kind returns the error kind of an operation that must fail.

Small helpers st, b and n build string, bytes and number Values, and get, num_of, str_of, bool_of and str_list unpack Values with a match that panics on an unexpected shape, which suits tests.

## Grants, directories and attributes
Lines: 110-174
The first test writes and appends a file under the drive rooted grant and then shows that a sibling file, a dot dot path, a path that climbs above the drive and a UNC path are all Denied. The second makes a directory tree, lists it, globs for text files, shows that rmdir of a non empty directory is an Io error and that the recursive form removes it.

The stat test checks the Windows rules from the ops module: mode follows the read only attribute (0o666 normally, 0o444 after chmod to a mode with no write bit), uid is 0, ctime is a real change time, access write fails on a read only file, and a directory reports 0o777. The next test confirms chown is Unsupported and utimes sets the modified time to the requested millisecond value.

```mermaid
flowchart LR
A[Fx] --> B[call]
B --> C[answer]
C --> D[Result]
D --> E[ok or kind]
```

## Path effects, descriptors and how the crate uses the file
Lines: 176-205
copy_rename_and_remove moves a file within the grant and checks removing a removed file is NotFound. The final test opens a file with w+, writes, seeks, reads and closes through a descriptor, then shows that a mode argument marks only files the call creates: a new file with mode 0o444 is read only, and writing an existing file with the same mode argument leaves it writable. This shows the open_mode and created_mode helpers working through the whole path. The tests run against the same ops module as the Unix tests; no other part of the crate uses this file.
