## What this file is for
Lines: 1-25
This file defines ChemistryCanvas, a learning molecule for chemistry. The header says it shows atoms, bonds, arrows, containers and an equation in 2D, or a 3D scene, mapped and drawn by orbital-canvas. It has the same structure as its biology sibling: data types, a props interface and a wrapper that builds a pattern config for either OrbitalSceneCanvas or OrbitalCanvas3D, both defined elsewhere in lib/drawable/orbital.

```mermaid
flowchart LR
A[ChemistryCanvas] --> B[PatternConfig chemistry-canvas]
B --> C[OrbitalSceneCanvas]
B --> D[OrbitalCanvas3D]
E[LearningCanvasState] --> A
```

## Atoms, bonds, containers and arrows
Lines: 26-91
ChemistryAtom has a position, an optional z for 3D, an element symbol, radius, a colour whose default is a series tone chosen per distinct element in order of first appearance, an ionic charge text and a count of lone pairs, which the comment says is clamped to between zero and four. ChemistryBond has from, to, a type of single, double or triple, a colour and a state. ChemistryBondState is a union of default, forming, breaking and highlight, and forming and breaking bonds also render dashed.

ChemistryContainer describes a beaker outline with position, size, colours, line width, a divider style, three labels and a liquid level from zero to one with a colour. ChemistryArrow has a position, angle, length, colour and label.

## The lattice types
Lines: 93-155
ChemistryLatticeSite is a basis site of a crystal: a key that bonds reference, fractional offsets dx, dy and dz, an element, colour, radius, and three edge flags that replicate the site on a face so the boundary plane completes. ChemistryLatticeBond generates one cylinder for each valid pair of site instances, with integer cell displacements. ChemistryLattice3D collects a basis, the number of cells along each axis, a lattice constant, bonds, a bond radius, a highlightCell option that dims every site outside the first unit cell, dim colour, labels, and a selected generated id. The id format is documented as lat, the key and three cell indexes. These data types let a program describe simple cubic, body-centred, face-centred, rock salt or diamond crystals without any code, since the block is generated procedurally on the drawing side.

## The props
Lines: 157-213
ChemistryCanvasProps extends the aria attributes minus A11yProps and A11yProps. It has the shared fields, mode, camera, lighting and post, then atoms, bonds, arrows, bondStyle of thick or parallel, containers, an equation with a colour, lattice3d, shapes, readouts, traces, showGrid, shadows, interactive, animate and a click callback. The comments say which are 2D only or 3D only.

## The component
Lines: 216-281
Defaults include 600 by 400, 2d, empty arrays and a thick bond style. The useMemo config of PatternConfig of chemistry-canvas lists every field, converts the camera with cameraConfig and has a matching dependency array. The click callbacks are built by the shared helper.

```mermaid
stateDiagram-v2
[*] --> Placeholder : isLoading or error
Placeholder --> Scene2D : mode 2d
Placeholder --> Scene3D : mode 3d
```

## Rendering
Lines: 283-328
Loading or error shows a Card with the shared placeholder. In 3d mode it renders a Card with a Box that keeps the aspect ratio and a maximum width relative to the viewport height, with role img and an aria label of the title or a translated default, holding OrbitalCanvas3D. Otherwise it renders OrbitalSceneCanvas for 2D with the callbacks and key maps. There is no displayName and no default export.
