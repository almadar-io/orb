## What this file is for
Lines: 1-26
This is the entry point of the logger package. It has no logic, only re-exports from the other source files. The first statement uses export type with braces to re-export the compile-time names LogLevel, Logger, LogData, LogFormat and LogOutput from the logger file. Types are erased at build time, so this adds no runtime code.

## Logger functions
Lines: 2-16
The first export block re-exports values from the logger file: createLogger, generateCorrelationId, the level getters and setters, namespace level functions, getEffectiveLevel, getKnownNamespaces, isLogLevelEnabled, configureLogOutput, getLogOutput and timeCall. A named re-export lists each name, so the package's public surface is exactly this list and anything else in the logger file stays private.

## Overrides, persistence and observers
Lines: 17-26
The next blocks re-export getRuntimeNamespaceFilter and setRuntimeNamespaceFilter from the runtime-override file, enableLogPersistence, disableLogPersistence and clearLogPersistence from the persistence file, and onLogConfigChange from the observers file. The env file and the timing file are not exported here: the timing file is built as a separate entry in the tsup config and exposed on its own subpath, so the browser-safe main entry never pulls in Node built-ins.

```mermaid
flowchart LR
A[index] --> B[logger]
A --> C[runtime-override]
A --> D[persistence]
A --> E[observers]
```

Other packages import createLogger from this package, as the kernel's EventBus and frame applier do.
