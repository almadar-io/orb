## What this file is for
Lines: 1-33
This file defines cn, the class name merging helper used across the renderer's components. It combines two libraries: clsx, which builds a class string from conditional inputs, and tailwind-merge, which resolves conflicts so the last Tailwind class in a group wins.

The imports bring in clsx with the ClassValue type, extendTailwindMerge, and THEME_SCALE_KEYS from the theme-scale module. The small helper scale copies a readonly array into a mutable array with spread, because the library wants mutable arrays.

twMerge is built with extendTailwindMerge, which takes a configuration extending the library's defaults. The theme section teaches it the preset's custom spacing and border radius scale names. The classGroups section declares groups for height, min height, width, font size and shadow, each listing the custom keys, so that, as the comment says, h-auto replaces h-button-md and text-display-1 stays a font size rather than being mistaken for a color.

cn is a function with a rest parameter of ClassValue values. It calls clsx to flatten the inputs into one string and passes that to twMerge. The return type is inferred as string.

```mermaid
flowchart LR
A[THEME_SCALE_KEYS] --> B[twMerge]
C[clsx] --> D[cn]
B --> D
```

Almost every component in the renderer calls cn to combine its base classes with a className prop, and the core index re-exports it. The scale key lists are defined in theme-scale.
