## What this file is for
Lines: 1-12
This file builds the deployment lens of the AVL diagrams: a published app's infrastructure as layered columns. The columns run from visitors to host to services to stores to external services. Each unit shows its health and one metric, and each wire shows its call count and health.

It imports the React Flow Node and Edge types, PreviewNodeData from the preview converter, and layeredGraph with the types LayeredColumnId, LayeredEdge and LayeredUnit from the layered graph module. COLUMNS is a readonly array of the five column ids: client, host, service, store and external. WIDTH is a Partial Record from column to pixels; Partial means any column may be missing. DEPLOYMENT_ROW is an exported constant with the row height, gap, a column gap of 160 and the header height.

## The function
Lines: 14-22
deploymentGraph takes an object with readonly arrays of units and edges and returns nodes and edges for React Flow. It calls layeredGraph, mapping each column id to an object with a width, using the nullish coalescing operator to default to 200 when WIDTH has no entry. It passes the units and edges through unchanged, with the row settings and handles set to facing, so each wire leaves and arrives on the side facing the other end. The other lens, dependencies, uses default handles.

```mermaid
flowchart LR
A[units and edges] --> B[deploymentGraph]
C[COLUMNS and WIDTH] --> B
B --> D[layeredGraph]
D --> E[nodes and edges]
```

## How the crate uses it
Lines: 22-22
The file is a thin configuration of the shared layout: it fixes the columns and spacing of the deployment lens. The caller that supplies units with health and metrics, and the component that draws the result, are defined elsewhere in the renderer.
