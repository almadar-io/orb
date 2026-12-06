## What this file is for
Lines: 1-10
This file renders the progress-bar pattern in three forms: a linear bar, a circular ring and a stepped bar. It is in the atoms tier of the iOS SwiftUI renderers. ProgressBarAtomView holds props and onEvent and reads the theme.

## The body
Lines: 11-42
The body reads max (default 100) and value and computes a fraction clamped to the range zero to one, guarding a zero maximum. The percent text comes from AtomKit.formatted applied to the rounded percentage with the percent format. It reads the label, a tint from the color or variant prop through the fill function, whether to show the percentage, and the progressType, default linear.

A Group chooses a ring, steps or the linear layout. The linear layout is a VStack with an optional row of label and percent text above the track. Accessibility ignores the children, labels the element with the label or the word Progress and gives the percent as its value.

```mermaid
flowchart LR
A[progressType] -->|circular| B[ring]
A -->|stepped| C[steps]
A -->|linear| D[track]
```

## Ring, track and steps
Lines: 44-83
The ring function draws two Circle strokes in a ZStack: a muted full circle and a tinted one trimmed to the fraction with trim(from:to:), rotated by minus 90 degrees so progress starts at the top. The line width is the heavy border times four and the ends are round. The percent text sits in the middle when requested.

The track function uses a GeometryReader to get the width, puts a muted color under a tint color whose width is the full width times the fraction, and clips and borders it with square corners. The steps function reads the steps prop, at least one, rounds the fraction times the total to a filled count and draws that many tinted cells followed by muted ones with a loop over a range.

## Sizes, colors and the renderer
Lines: 85-110
The ringSide function maps sm, lg and the default to sums of theme spacing. The fill function maps success, warning, error or danger to theme colors, and primary otherwise. ProgressBarRenderer wraps the view in AnyView, and CorePatternRegistry stores it under progress-bar. Other renderers, such as AtomFieldProgress in AtomKit.swift, call it directly with a value and a max.

```mermaid
sequenceDiagram
participant Field as AtomFieldProgress
participant Renderer as ProgressBarRenderer
participant View as ProgressBarAtomView
Field->>Renderer: value and max
Renderer->>View: props
```
