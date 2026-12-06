## What this file is for
Lines: 1-42
AssetPicker is a molecule that lets a user choose an asset from a catalog. It is built on the GridPicker base molecule and adds the mapping from asset catalog entries to picker cells, with a thumbnail that depends on the asset kind. The header says it is purely presentational: the host supplies the catalog and owns the selected url.

The imports are React hooks useCallback and useMemo, the AssetCatalog and AssetCatalogEntry types from @almadar/core, GridPicker with its PickerItem type, and Icon. THUMB_PX is a constant of 32 pixels. AssetPickerProps has assets, an optional value, a required onChange that receives a url, and a className.

IMAGE_KINDS is a ReadonlySet built from four kinds: image, spritesheet, scene and portrait. Its type uses an indexed access, AssetCatalogEntry['kind'], which names the type of the kind field of an entry without repeating the union. iconForKind maps audio to music, model to box and everything else to file.

```mermaid
flowchart LR
A[AssetCatalog] --> B[AssetPicker]
B --> C[GridPicker]
D[IMAGE_KINDS] --> B
E[iconForKind] --> B
```

## Derived data with useMemo
Lines: 44-72
AssetPicker destructures its props. useMemo caches three derived values by the assets dependency. byUrl is a Map from url to entry, built by iterating the catalog with for of. items maps each entry to a PickerItem with id equal to the url, label equal to the name and the category. categories collects the distinct category names in first-seen order by checking an array with includes. useMemo recomputes only when its dependencies change, which avoids rebuilding the lists on every render.

## The thumbnail renderer
Lines: 74-95
renderThumbnail is a useCallback that depends on byUrl. It looks up the entry for the item id and returns null if it is missing, which the type makes explicit by the undefined check. For image kinds it returns an img using the thumbnailUrl when present and otherwise the full url, with lazy loading and fixed size and cover fit. For the other kinds it returns an Icon from iconForKind.

## Handing off to GridPicker
Lines: 97-111
The component returns GridPicker with the items, the selected value, the change handler, the category list, the thumbnail renderer and the cell size. Passing a render function as a prop is the render prop pattern: the base component decides where a thumbnail goes and the caller decides what it looks like. displayName follows.

```mermaid
sequenceDiagram
participant H as Host
participant A as AssetPicker
participant G as GridPicker
H->>A: assets and value
A->>G: items and renderThumbnail
G->>A: pick item id
A->>H: onChange url
```

## How the rest of the crate uses it
Lines: 110-110
Other molecules and builder panels can use AssetPicker wherever an asset url must be chosen. GridPicker and the catalog types are defined elsewhere. Because the url is both the cell id and the value, the host needs no extra lookup.
