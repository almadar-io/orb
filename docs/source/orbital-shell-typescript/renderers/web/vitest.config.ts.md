## What this file is for
Lines: 1-3

This is the vitest configuration for the web renderer. It imports defineConfig from vitest/config. RENDER_KERNEL_SETUP is an array of three setup file paths: the main vitest setup, a kernel evaluator setup and a default kernel engine setup, both in the test ui helpers folder. Setup files run before each test file in a project.

## Top-level options and the host project
Lines: 5-16

The configuration passes passWithNoTests, so a run with no matching tests succeeds. It uses the projects option, which splits one run into named sub-configurations, each with its own include patterns, environment and setup. The first project is named host. It includes test files directly under test, under test runtime, and in the runtime source folder's tests directories. It runs in the node environment with globals turned on, so describe and expect are available without imports.

## The core project
Lines: 17-25

The second project is core. It includes tests under the core source folder and runs in jsdom, a simulated browser DOM, with globals on. Its setup files are the vitest setup and the kernel evaluator setup, so core tests get the matchers and the evaluator but not the full kernel engine.

## The render project
Lines: 26-48

The third project is render. A comment says every circuit runs on the kernel, so the setup supplies the test kernel where a host would pass its loader. It includes tests under test ui and in tests directories anywhere under src, and excludes node_modules, dist, the core and runtime folders already covered, and three test files listed under a burndown comment dated in August. The comment says they drifted while the component glob was orphaned, with a target of zero such exclusions. The environment is jsdom, globals are on, and the setup files are the three in RENDER_KERNEL_SETUP.

```mermaid
flowchart LR
A[vitest config] --> B[host node]
A --> C[core jsdom]
A --> D[render jsdom and kernel]
```

The package's test scripts run these projects. The setup files are defined in the paths named at the top.
