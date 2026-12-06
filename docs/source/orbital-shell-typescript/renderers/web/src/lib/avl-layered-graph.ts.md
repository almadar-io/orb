## What this file is for
Lines: 1-11
This file is the one layout behind several AVL views: the app's dependencies, one orbital's trait flow and a deployment's infrastructure. The header calls it labelled columns of pills, left to right, with edges between the pills. Callers choose the columns, their widths and spacing, and whether edges attach on the side facing the other end.

It imports React Flow's Node and Edge types and PreviewNodeData from the preview converter. LayeredColumnId is defined as NonNullable of the dependencyColumn field of PreviewNodeData, a type taken from another type with an indexed access, so the column names stay in one place.

## Input types
Lines: 13-37
LayeredColumn has an id and a width. LayeredUnit has an id, a column, a label, an optional status and metric, and two optional counts for the trait flow view. LayeredEdge has an id, source and target, an optional label drawn on the wire, and an optional status; the comment says a down or degraded wire draws in the error or warning colour.

## Edge styling
Lines: 39-51
EDGE_STROKE is a Partial Record from a status to a CSS variable string, with entries for down and degraded only. edgeExtras builds a partial Edge object. It uses conditional spreads, each adding a key only if a value exists: the label, a data object holding the status and a style with the stroke. When a status has no stroke entry, such as healthy, no style is added.

## The row and graph input
Lines: 53-68
LayeredRow has a row height, a gap between rows, a column gap and a header height. LayeredGraphInput has the columns, units, edges, row and a handles field restricted to facing or default. The comment says facing means each wire leaves and arrives on the side facing the other end, looping out on the right within one column.

## The layout function
Lines: 70-121
layeredGraph keeps a running x and walks the columns in order. For each column it filters the units belonging to it and skips an empty column. It pushes a header node of type dependencyColumn, not draggable and not selectable. Each unit then becomes a node of type dependency at the column's x and a y of the header height plus the row index times the row height and gap. Its data uses conditional spreads for optional values. After each column, x advances by the column's width and the column gap.

With default handles the edges are returned with only their ids, ends and extras. Otherwise the function builds a map from node id to x and chooses handle names by comparing positions: a target to the right uses out-right and in-left, a target to the left uses out-left and in-right, and the same column uses out-right and in-right so the wire loops out on the right. Missing positions default to zero.

```mermaid
flowchart LR
A[columns] --> D[layeredGraph]
B[units] --> D
C[edges] --> D
D --> E[nodes]
D --> F[edges with handles]
```

## How the crate uses it
Lines: 121-121
The dependency graph and deployment graph modules call this function with their own columns and row settings, and the trait flow view does too according to the header. The pills are drawn by node components defined elsewhere.
