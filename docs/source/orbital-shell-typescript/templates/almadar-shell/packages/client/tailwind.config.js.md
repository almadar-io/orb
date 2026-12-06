## What this file is for
Lines: 1-14

This is the Tailwind CSS configuration of the generated client. It uses createRequire from the module package to get a CommonJS style require function inside an ES module, since import.meta.url is passed to it. That lets the file resolve packages by name.

It finds the built files of the shell-web package without caring about how node_modules is hoisted: require.resolve on the package.json gives its location, dirname takes the folder, and join builds a glob that matches every js file under dist. Tailwind scans these files for class names. The long comment explains the container-queries plugin: shell-web's dashboard layout and some molecules use container-query variants, and without the plugin Tailwind silently drops those classes, leaving the chrome without navigation.

## The exported config
Lines: 15-34

The JSDoc line with type import gives editors the config type. The default export is an object. The presets entry loads the published preset from shell-web, and the comment says it is the single source of truth for token mappings and must not be forked, because a local copy would go stale silently.

The content list tells Tailwind where to look for class names: the index.html, the source files, a text file named tailwind-content.txt, and the shell-web dist glob. The comment explains that the text file lists every class token of the installed behaviors, written by the orb tailwind-content command, because a program's classes arrive at runtime and the utilities must already be in the stylesheet. The theme extends nothing and the plugins array holds the container queries plugin.

```mermaid
flowchart LR
A[shell-web preset] --> D[tailwind config]
B[content files] --> D
C[container queries] --> D
```

## How the template uses it
Lines: 34-34

PostCSS runs Tailwind with this file, as postcss.config.js lists the plugin. Vite triggers that during the build.
