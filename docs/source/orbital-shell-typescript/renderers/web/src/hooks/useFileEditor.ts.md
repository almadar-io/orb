## What this file is for
Lines: 1-23
This file defines useFileEditor, a React hook that holds the state of a small multi-tab text editor: which files are open, which is active, whether a save is running, and the operations that change those. It lives in the web renderer's hooks folder and composes two sibling hooks, useExtensions and useFileSystem, whose result types it imports with import type. An import type is erased at compile time, so it adds no runtime dependency.

The helper parseSchemaText takes text and returns an OrbitalSchema or null. It wraps JSON.parse in try and catch and returns null when parsing throws. The cast with as OrbitalSchema asserts the type without checking it, so the helper only proves the text is JSON, not that it is a valid schema. A comment says a non-JSON schema file is then saved as text.

## Types
Lines: 25-59
OpenFile is one open tab: path, content, isDirty and an optional language. UseFileEditorOptions carries the two sibling hook results plus an optional onSchemaUpdate callback that takes a schema and returns a promise. FileEditResult has a success flag, an optional action restricted to four string literals, and an optional error. A union of string literals is checked by the compiler, so only those four actions are accepted.

UseFileEditorResult lists everything the hook returns: the open files, the active file or null, the saving flag, and the functions openFile, closeFile, setActiveFile, updateFileContent, handleFileEdit, saveFile and saveAllFiles.

## Opening, closing and editing tabs
Lines: 65-119
The hook keeps three pieces of state: the open files array, the active path and the saving flag. The active file is not stored; it is derived on every render by finding the file whose path matches, or null.

openFile first checks whether the path is open already, in which case it only changes the active path. Otherwise it reads the file through fileSystem.readFile, asks extensions.getExtensionForFile for its language, builds an OpenFile with isDirty false, appends it with the functional form of the setter, and makes it active. A functional update receives the latest previous state, which avoids reading a stale array. Errors are logged, not thrown.

closeFile filters the file out, and if it was active, picks the first remaining file or null. updateFileContent maps over the array with the spread operator to produce a new object for the matching path, setting the content and marking it dirty. React needs new objects, not mutation, to see a change.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Clean : openFile
Clean --> Dirty : updateFileContent
Dirty --> Clean : saveFile
Clean --> Closed : closeFile
```

## Saving and schema updates
Lines: 121-187
handleFileEdit writes the content through the file system and then picks an action. A path ending in .orb or schema.json is parsed; on success it awaits onSchemaUpdate, using optional call syntax so a missing callback is skipped, and reports updated_schema. On failure it logs a warning. A path containing /extensions/ yields converted_extension when it ends in .new, else saved_extension. The default is saved. Any thrown error becomes a result with success false and a message, so callers get a value, not an exception.

saveFile finds the open file, sets the saving flag, writes, clears the dirty mark, and applies the same schema rule. The flag is reset in a finally block. saveAllFiles filters dirty files and saves them one after another in a for loop with await, so writes are sequential. Each saveFile call also toggles the saving flag, so the flag briefly flips off between files.

## How the rest of the crate uses it
Lines: 189-201
The hook returns all state and functions as one object. Who renders it is defined elsewhere; this file only exposes the editor logic. The file system behind it is the in-memory useFileSystem hook, and onSchemaUpdate is how a saved schema reaches whatever owns the program.
