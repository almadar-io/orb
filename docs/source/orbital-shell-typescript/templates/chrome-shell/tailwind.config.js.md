## What this file is for
Lines: 1-13

This is the Tailwind CSS configuration of the chrome-shell template. It imports createRequire from node:module and path helpers, then creates a require function for the ES module, which lets it resolve packages by name. It finds the built files of the shell-web package, wherever node_modules hoists them, by resolving its package.json, taking the folder, and building a glob for every js file under dist.

The default export, annotated with a JSDoc type for editors, has three settings. presets loads the published tailwind preset of shell-web, which holds the token mappings, so the panel looks like every other client. content lists where Tailwind scans for class names: the panel.html page, the source files, and the shell-web dist glob. plugins loads the container queries plugin that the shell-web components use.

Unlike the almadar-shell client's config, this one has no text file of behavior class names, because the panel renders a single bundled program.

```mermaid
flowchart LR
A[shell-web preset] --> D[tailwind config]
B[panel and src files] --> D
C[container queries] --> D
```

## How the template uses it
Lines: 13-13

PostCSS runs Tailwind with this file during the Vite build of the side panel.
