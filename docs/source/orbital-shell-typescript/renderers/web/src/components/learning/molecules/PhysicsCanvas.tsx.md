## What this file is for
Lines: 1-25
This file defines PhysicsCanvas, a learning molecule for physics. The header lists what it draws in 2D: bodies, constraints, velocity and force arrows, fixtures, fields and meters, or a 3D scene. It follows the same recipe as the other science canvases: data types, props and a wrapper that builds a pattern config for OrbitalSceneCanvas or OrbitalCanvas3D, both defined elsewhere.

From the LearningCanvas atom it imports particlesConfig as well as the placeholder and click helper, because it can draw packed particles. It also uses cameraConfig and the lighting and post types.

```mermaid
flowchart LR
A[PhysicsCanvas] --> B[PatternConfig physics-canvas]
B --> C[OrbitalSceneCanvas]
B --> D[OrbitalCanvas3D]
E[particlesConfig] --> B
```

## Bodies, constraints and fixtures
Lines: 26-87
LearningPhysicsBody has a position, an optional z for 3D, radius, colour, label, velocity and force components, and 3D height components vz and fz. LearningPhysicsConstraint links two ids with a colour and a kind of rod, spring or string, where 3D always draws a rod. PhysicsSceneObjectKind is a union of ground, wall, ramp, box and pivot. PhysicsSceneObject is a fixture whose kind reads a subset of the point, span and size fields, as its comments say, so one flat interface serves five shapes.

## Arrows, trails and angles
Lines: 89-138
PhysicsVector is a labelled arrow anchored to a point or to a body by id. A body anchor overrides the point, and the components are in pixels before a scale. PhysicsTrailPoint and PhysicsTrail describe a fading trajectory, which is a polyline in 2D and a tube in 3D with different meanings for the width, as the comment says.

## 3D surface and arrows
Lines: 140-198
PhysicsSurfaceBand is a colour from a minimum height. PhysicsSurface3D is a height field given as a flat row-major array of heights with a column and row count, where the comment gives the indexing formula, plus spacing, centre, bands, colour, opacity and flat shading. PhysicsVector3D is a labelled 3D arrow with a tail, components, colour and shaft radius. These are 3D only.

## Markers, fields and meters
Lines: 200-254
PhysicsAngleMarker is an arc between two bearings in degrees in the screen convention, with a label past the arc. PhysicsField is one uniform lattice of arrows, into-page or out-of-page glyphs over a region. Its kind is a union of arrows, into and out. PhysicsMeter is a labelled bar gauge, whose full value defaults to the largest meter value so bars stay comparable.

## The props
Lines: 256-319
PhysicsCanvasProps extends the aria attributes minus A11yProps and A11yProps. It has the shared fields, the mode, 3D camera, lighting and post, bodies, particles, constraints, showVelocity, showForces and their scales, sceneObjects, trails, vectors, surface3d, vectors3d with a vectorScale, angles, field, meters, shapes, readouts, traces, showGrid, shadows, interactive, animate and callbacks. Each comment says 2D only or 3D only, which shows that the same component serves two renderers through one prop set.

```mermaid
classDiagram
PhysicsCanvasProps --> LearningPhysicsBody : bodies
PhysicsCanvasProps --> PhysicsSceneObject : sceneObjects
PhysicsCanvasProps --> PhysicsTrail : trails
PhysicsCanvasProps --> PhysicsSurface3D : surface3d
```

## The component and rendering
Lines: 322-450
Defaults include velocity on, forces off and both scales at 20. The config is built in useMemo of PatternConfig of physics-canvas, with the camera converted by cameraConfig and the particles converted by particlesConfig, and a dependency list repeating every field. The click callbacks come from the shared helper.

Rendering has three branches. Loading or error gives a Card with the shared placeholder. In 3d mode a Card holds a Box that keeps the aspect ratio and limits its width relative to the viewport height, with role img and a title or translated label, around OrbitalCanvas3D, with the click callback passed only when defined. Otherwise the 2D branch renders OrbitalSceneCanvas with the callbacks and key maps. The file has no displayName and no default export.
