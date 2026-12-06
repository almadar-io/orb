## What this file is for
Lines: 1-19
This file draws a standalone chart legend on iOS: a list of colored dots with labels. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. ChartLegendMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The body reads the items array and a gap from AtomKit.space for the medium size. It chooses a layout by the direction prop: a left-aligned VStack for vertical and AtomFlowLayout, which wraps items, otherwise. Both call the same entries method inside their content closures, so one function serves two layouts.

## Entries and the entry point
Lines: 21-44
The entries method returns a ForEach over the item indices. Each entry is an HStack with a circle filled by a color that AtomKit.cssColor resolves from the theme, a size from a computed swatch property made of two spacing tokens, and a small muted label. The circle is hidden from accessibility and the HStack combines its children, so a screen reader reads each label once. The return type is some View, an opaque type: the caller sees a View and the compiler knows the exact type.

ChartLegendRenderer is a ViewBuilder function that wraps the view in AnyView and has the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name. The chart molecule in the same folder draws its own legend inside itself instead of using this one.

```mermaid
flowchart LR
A[props items] --> B[entries]
C[direction] --> D[VStack or flow layout]
B --> D
```
