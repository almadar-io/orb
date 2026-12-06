## What this file is for
Lines: 1-31
This is the barrel for the renderer's lib folder: utility functions and registries for the Almadar UI library. It defines nothing itself; it gathers re-exports so that consumers import from one path. Some comment banners are left with nothing under them, such as the class name utility and data utilities headings, which shows names that were moved out.

The first group uses export star for the API client and the debug helper file, and the brace form for four debug-mode functions from debugUtils: setDebugEnabled, toggleDebug, onDebugToggle and initDebugShortcut. The brace form picks names, which leaves isDebugEnabled unexported, with a comment saying the debug file answers whether DEBUG logging is on. Entity debug and debug registry follow with export star. Export star forwards every public name of a module, so name collisions between two star exports would be an error.

## Registries and transport
Lines: 27-56
The guard, tick and trait registries are re-exported with export star. The command send pump is exported with a comment saying it serves both the interpreted server bridge and the compiled TypeScript shell's generated hooks, with a single owner. The perf module is described as a React-facing layer over a framework-free ring in the runtime package. The verification registry, getNestedValue and keyMapEvent come next, the last described as the keyboard input layer shared by every key map consumer.

```mermaid
flowchart LR
A[lib index] --> B[debug modules]
A --> C[registries]
A --> D[command-send-pump]
A --> E[verificationRegistry]
A --> F[11 more modules]
```

## Content, diagrams and editor
Lines: 57-74
parseContentSegments is exported with a type-only re-export of LessonSegment from a component file. The jazari folder is exported, described as a state-machine diagram layout that is framework free, so server-side SVG renderers can use it. editorMotions is exported, and the comment says the CodeBlock consumes it and no DOM is involved. themeTokens, with its comment about mapping theme tokens to CSS custom properties, and iconNativeMap are exported with star, and the line diff function and type, and four enter helpers, are named explicitly.

## Push
Lines: 75-77
The last lines export webPushSubscribe and PUSH_WORKER_URL from push-subscribe and registerHostPushSubscribe from host-actions, with a comment that the shell installs the push subscription with its server's address. Where these modules are defined is in their own files, and the package's public entry point re-exports this barrel in turn.
