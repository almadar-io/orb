## What this file is for
Lines: 1-69

This file defines OrbitalVisualization, a decorative picture that draws a schema's complexity as an atomic orbital, using CSS transforms and gradients instead of a 3D library. The header lists seven orbital types from 1s for simple schemas to 4f for the most complex. It sits in the web renderer's molecules folder and uses the Box and Typography atoms.

The types come first. OrbitalVisualizationPageSummary holds an optional section count. OrbitalVisualizationSchemaSummary holds optional counts for data entities, pages and traits. The comments say these are counts only, so the caller computes them and this component never needs the full schema. OrbitalVisualizationProps extends A11yProps and adds schema, a direct complexity override, size, showLabel, animated, onClick, className, isLoading and error.

## Configuration tables
Lines: 70-155

OrbitalConfig is a private interface with a type, name, color, glow color, lobe count, a flag for a central node, and a scale. ORBITAL_CONFIGS is a Record from string to OrbitalConfig with seven entries. Each color is a CSS variable for a theme series tone, and the glow uses color-mix to make a transparent version. SIZE_MAP gives the pixel size for each size name.

## Pure functions
Lines: 156-191

calculateComplexity takes an optional schema and returns a number. With no schema it returns one. Otherwise it reads counts with the or operator to default missing values to zero, uses optional chaining for the pages, and sums sections with reduce. The formula in the comment is entities times three, plus pages times two, plus traits times two, plus sections.

getOrbitalType is a chain of threshold checks that maps a score to one of the type names.

```mermaid
flowchart LR
A[schema] --> B[calculateComplexity]
B --> C[getOrbitalType]
C --> D[ORBITAL_CONFIGS]
```

## Shape components
Lines: 192-381

OrbitalSphere, DumbbellOrbital and CloverleafOrbital are private React.FC components, each with its own props interface. They share config, size and animated, and a few interfaces carry unused fields like isLoading, which are simply not destructured.

OrbitalSphere computes a diameter from size and the config scale, then draws one absolutely positioned circle with a radial gradient, inset and outer shadows, centered by left and top at fifty percent and a translate of minus fifty percent. It attaches a CSS animation name when animated.

DumbbellOrbital draws two lobes, one above and one below the center, with offsets computed from size. A rotation prop, default zero, is applied to the container. When config.hasNode is true, a small dark circle marks the nucleus.

CloverleafOrbital maps Array.from over the lobe count. For each lobe it converts an angle to radians and uses cosine and sine to place the lobe around a circle, then rotates each lobe to point outward. Template strings build the CSS values, and the key is the index.

```mermaid
classDiagram
OrbitalConfig <-- OrbitalSphere : config
OrbitalConfig <-- DumbbellOrbital : config
OrbitalConfig <-- CloverleafOrbital : config
```

## The main component and its use
Lines: 382-521

OrbitalVisualization destructures its props, with the rest going through domPassthrough later. useMemo caches complexity, preferring the override when it is defined, and the orbital type. The config is looked up in the table and the pixel size comes from SIZE_MAP.

renderOrbital uses a switch on the lobe count. One lobe gives a sphere. Two gives a dumbbell, plus two smaller dumbbells rotated by 60 and 120 degrees when there is a node. Four and six share the cloverleaf case through case fall-through, where two case labels share one body. The default case is a sphere.

The root Box becomes role button with tabIndex zero when onClick exists, and otherwise passes through the role and tabIndex from rest. It holds the perspective container, a blurred background glow, the shape, an optional label, and a style element with two keyframes, orbital-pulse and orbital-rotate, which the shape styles refer to by name. The label shows the type name and the complexity number as plain text.

The file has a named export and a default export. Which pages use it is defined elsewhere.

```mermaid
sequenceDiagram
OrbitalVisualization->>renderOrbital: config lobes
renderOrbital->>OrbitalSphere: 1 lobe
renderOrbital->>DumbbellOrbital: 2 lobes
renderOrbital->>CloverleafOrbital: 4 or 6 lobes
```
