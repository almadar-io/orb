## What this file is for
Lines: 1-35
This file defines the asset vocabulary of the runtime: semantic asset references, resolved assets, sprite and texture atlases, cameras, game audio, and the adapter from the kflow-assets manifest to the inspector's catalog. It lives in the types folder of the TypeScript shell's core package and imports only zod. The header says assets are referred to by role and category and resolved to real paths at compile time.

The first vocabulary is ENTITY_ROLES, a constant array of ten roles ended with as const, with EntityRole derived by indexed access and EntityRoleSchema as z.enum of the same list. This three-part pattern, a literal tuple, a derived union type and a zod enum, repeats for almost every vocabulary in the file. One list serves as runtime data, compile-time type and validator.

## Vocabularies for assets and animation
Lines: 36-126
VISUAL_STYLES lists five art styles. ASSET_DIMENSIONS is 2d or 3d and is set by the consuming canvas. ASSET_ASPECTS lists seven aspect ratios as strings such as 16:9 and 5:7. FX_KINDS names the effect stage kinds. ANIMATION_NAMES names the rows of a sprite sheet, and the comment says it is the canonical home, which the UI package re-exports. SPRITE_DIRECTIONS lists se, sw, ne and nw, and the comment explains that legacy packs ship only two and mirror the others, while 3D-baked sheets ship all four. SHEET_PROJECTIONS lists the camera projections a baked sheet can ship.

```mermaid
flowchart LR
A[Literal tuple] --> B[Derived union type]
A --> C[zod enum schema]
```

## Atlases and tilesheets
Lines: 128-317
AnimationDef is an interface with a row, a frame count, a frame rate and a loop flag, and AnimationDefSchema checks the same fields with int, nonnegative and positive. SpriteSheetAtlas describes the manifest an animated sheet resolves to: frame size, columns, rows, directions, sheet paths per direction, animations and optional per-projection sheets. Its sheets and animations fields use Partial of Record, so keys may be absent. The schema uses z.partialRecord for the same idea.

SubTexture and TextureAtlas mirror the TexturePacker format that Kenney spritesheets ship: a named rectangle, optionally with trim offsets, inside a packed sheet. Tilesheet describes a uniform grid cut by column and row index, with optional margin, spacing and names. Each interface has a matching zod schema defined right after it. Keeping both next to each other makes it easy to see that they agree, although nothing but review enforces it here.

```mermaid
classDiagram
SpriteSheetAtlas --> AnimationDef : animations
TextureAtlas --> SubTexture : subTextures
Tilesheet --> TextureAtlas : alternative
```

## Semantic references and the unified Asset
Lines: 319-489
SemanticAssetRef is an object type with a free-string role and category, optional animations, style, variant, dimension and aspect. The comment says core no longer limits the role to the EntityRole list, so genre boards can use their own. Its schema requires non-empty strings.

Asset extends SemanticAssetRef with a resolved url, an optional atlas URL, a sprite selector, a name, thumbnail, prompt, choreography and fxKind. The comment calls it the single asset type, so render metadata travels with the asset. AssetSchema builds on the reference schema with extend. AssetPackManifest describes a board's assets.json, keyed by group and name. AssetCatalogEntry and its schema back the inspector pickers, with a kind union of seven values, and AssetCatalog is an array of entries.

AssetUrl is a plain alias of string. The comment explains it is not branded, but the name lets the pattern-sync tool recognise an asset prop by type identity.

## Scene positions, cameras and helper functions
Lines: 491-674
ScenePos is an x and y with an optional z, shared by every drawable and camera, in logical space rather than pixels. CAMERA_MODES lists six framings. Camera has optional pos, target, zoom, fov, mode, azimuth, elevation and controls, and every field is optional so an omitted camera means the host default.

Four type exports use z.input to name the pre-parse shape of a schema. createAssetKey joins a role and a category with a colon, and parseAssetKey splits a key and returns null unless it has exactly two parts. getDefaultAnimationsForRole is a switch over the role with a default branch. validateAssetAnimations returns whether required animations are all present and which are missing, using filter and includes.

## Sheet layout, manifest entries and audio
Lines: 676-900
SPRITE_SHEET_LAYOUT is an object ended with as const: 256 pixel frames, 8 columns, 5 rows and a charcoal background. The comment calls it the single source, which the asset tool derives from. DEFAULT_UNIT_ANIMATION_ROWS is a readonly array of the name plus AnimationDef intersection type. defaultUnitAtlas builds a SpriteSheetAtlas from direction sheets, defaulting directions to the keys that exist, and uses object rest destructuring to split the name from each definition.

The manifest vocabularies follow: entry kinds, canvas affinities, source catalogs and licences. ManifestFrameSpec is a union of an iso-tile object, a sprite-sheet object, an atlas path string or null. SoundEntry describes one game sound with a path or several, volume, loop, pool size and crossfade settings. AudioManifest is a record of cue names to entries, and AudioPlay is a resolved sound that a std atom hands to the host. ManifestEntry is one row of the kflow-assets manifest, with a schema and a z.input type. ASSET_CATALOG_ENTRY_KINDS begins the adapter section.

```mermaid
flowchart LR
A[SPRITE_SHEET_LAYOUT] --> B[defaultUnitAtlas]
C[DEFAULT_UNIT_ANIMATION_ROWS] --> B
B --> D[SpriteSheetAtlas]
```

## Deriving catalog fields from the manifest
Lines: 901-945
MODEL_URL_EXTENSIONS and AUDIO_URL_EXTENSIONS list file endings, and urlEndsWithAny lower-cases a URL and tests each ending with some. deriveManifestAssetKind applies an ordered rule: a string frame spec, a sprite-sheet spec or a spritesheet kind wins, then model, then audio, then image, else other. The comment says no filename-keyword guessing is used.

parseAssetAspectRatio splits a ratio string, maps both halves to numbers and divides. deriveManifestAssetAspect returns an aspect only when width and height are positive and the ratio matches one known aspect within one percent, and otherwise leaves it out rather than guessing.

## Resolving URLs and building the catalog
Lines: 946-977
ABSOLUTE_URL_PATTERN is a regular expression for a scheme and double slash. resolveManifestUrl keeps absolute URLs and joins a relative one to an optional CDN prefix with exactly one slash between. manifestToAssetCatalog maps each manifest row to an AssetCatalogEntry. It derives the kind, sets the dimension to 3d only for the 3d affinity, derives the aspect, resolves the URL, and sets the aspect and the thumbnail only when they apply. The comment says the Kura assets server route and any other manifest consumer share this single derivation.

```mermaid
flowchart LR
A[ManifestEntry] --> B[deriveManifestAssetKind]
A --> C[deriveManifestAssetAspect]
A --> D[resolveManifestUrl]
B --> E[AssetCatalogEntry]
C --> E
D --> E
```

## The asset query grammar
Lines: 979-1052
The last part defines a small search grammar in the style of Unity: a token starting with t: filters by kind, a token starting with l: names a label, and other tokens are free text. isAssetCatalogEntryKind is a type predicate that checks a string against the kind list. ParsedAssetQuery is an internal interface with text, an optional kind, labels and an unknownKind flag.

parseAssetQueryTokens splits the trimmed query on whitespace and sorts each token into kind, labels or text, flagging an unrecognised kind. parseAssetQuery returns the public parts and omits kind when it is undefined. matchAssetQuery returns false for an unknown kind or a different kind, requires each label to equal the entry's category ignoring case, and requires the free text to appear in the name and category joined, ignoring case. The comments say the server route and the client's query code import these instead of reparsing.

The rest of the crate uses these types through the types index, and the pattern-sync tool, the asset workflow and the UI package named in the comments consume them. Those are defined elsewhere.
