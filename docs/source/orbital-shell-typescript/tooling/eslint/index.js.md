## What this file is for
Lines: 1-31

This file is the entry point of the almadar ESLint plugin. It is a CommonJS module: the use strict directive on the first line, then a series of require calls, each loading one rule module from the rules folder. The names are camel-cased variables, such as noRawDomElements or templateNoHooks, bound to the object each file exports. In CommonJS, require runs a file once and returns what it assigned to module.exports.

The first group of requires covers general and template rules: raw DOM elements, hooks and callbacks in templates, type props, the cast rules, the JSON round trip rule, unknown types, entity string types, generated imports, navigation, event bus, display names, closed circuit props, stories, event naming, translation, and the organism rules that keep organisms free of data state, fetching and callback props.

## More rule imports
Lines: 32-58

Later groups are marked with comments: the atom and molecule rule, the theme rule about hard-coded colors, the behavior rule that forbids organisms, and the service rules in three phases. The service rules check things such as lazy singletons, resettable singletons, no module side effects, screaming case event names, store isolation, barrel completeness, subpath agreement with the tsup config, no workspace references, declared externals, event bus use and no inline queries. The rule files are defined elsewhere in the folder.

```mermaid
flowchart LR
A[rules folder] --> B[plugin rules map]
B --> C[recommended config]
B --> D[strict config]
```

## The plugin object
Lines: 60-126

plugin is an object with a meta section naming the package and a version, a rules object mapping each rule's string name to its module, and an empty configs object filled in below. Rule names in the map are kebab-case strings and must match the names used in ESLint settings after the plugin prefix. The map is the one place where a rule becomes available.

## The configs
Lines: 128-272

The recommended config is an object in ESLint's flat config shape: a plugins field registering this plugin under the name almadar, and a rules field mapping prefixed rule names to a severity string. Hard rules such as the no as any rule, the no double cast rule, the no JSON round trip rule and the atom and molecule rule are errors; conventions such as display names, stories and event naming are warnings.

The strict config is built dynamically: Object.keys on the rules map, mapped to pairs of prefixed name and the string error, and turned into an object with Object.fromEntries. So any new rule is an error in strict mode automatically. The templates config lists only the template rules, the organisms config enforces the dumb organism pattern, the services config and the services-strict config differ in whether the phase four rules are warnings or errors.

The behaviors config sets a language parser, loaded with require, jsonc-eslint-parser, so that dot-orb files can be linted as JSON. The comment shows how to use it and what to install. It enables only the behavior-no-organisms rule.

```mermaid
flowchart LR
A[plugin] --> B[recommended]
A --> C[strict]
A --> D[services]
A --> E[behaviors]
A --> F[3 more configs]
```

## How the tooling uses it
Lines: 274-274

The file ends with module.exports set to the plugin, so a project's ESLint config can require it and spread one of its configs. The rule logic itself lives in the rules folder; two of those rules are shown in the neighboring lessons.
