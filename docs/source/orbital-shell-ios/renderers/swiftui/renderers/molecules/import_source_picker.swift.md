## What this file is for
Lines: 1-15
This file renders the import source picker, a list of places to import from, including local files. It belongs to the iOS shell's SwiftUI renderers in the molecules tier. It imports UniformTypeIdentifiers, Apple's framework for file types.

ImportSourcePickerMoleculeView is a struct conforming to View, with props, onEvent and the theme. A State property named picking holds the file source being picked, an optional AnyCodable that is nil when no picker is open. The sources property reads the sources array.

## Selecting a source
Lines: 16-35
The eventName function chooses onFilesSelected for file sources and onSelect for others. The select function returns early for a disabled source or one with no event. For a file source it stores the source in picking, which opens the system file importer. For other sources it sends the event with a payload holding the sourceId.

The static contentTypes function converts a web style accept string. It splits on commas, trims spaces, and uses compactMap with a closure that returns UTType from an extension when the entry starts with a dot or from a MIME type otherwise. compactMap drops the nils. An empty result falls back to the generic item type.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Picking : file source tapped
Picking --> Idle : result
Idle --> Idle : other source event
```

## Reading picked files
Lines: 37-52
The picked function takes a Result of urls or an error. A guard case pattern exits unless it is success with at least one URL. For each URL it starts security scoped access and registers a defer block so access always stops, whatever path returns. It reads the Data with try?, and builds a dictionary with the name, byte size, MIME type and the contents decoded as UTF 8 text. If any files were read, it sends the onFilesSelected event with a files array payload.

## Rows and the body
Lines: 54-99
The row function draws one source as a tappable card with an optional icon, a label, an optional description, a clipped interactive shape and border, dimmed at half opacity when disabled. A tap calls select. Accessibility children are combined and the button trait is added.

The body stacks an optional title, a row per source and a slot for more sources. The fileImporter modifier takes an isPresented Binding built from get and set closures over picking, the allowed content types from the current source's accept prop, and a multiple selection flag. Its completion closure clears picking and calls picked.

## The public renderer
Lines: 101-108
ImportSourcePickerRenderer is the ViewBuilder entry returning AnyView, called by the registry defined elsewhere in the shell.

```mermaid
sequenceDiagram
participant U as User
participant V as Picker view
participant F as fileImporter
U->>V: tap file source
V->>F: show with types
F->>V: urls
V->>V: onFilesSelected
```
