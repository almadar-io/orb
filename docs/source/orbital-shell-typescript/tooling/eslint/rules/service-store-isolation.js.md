## What this file is for
Lines: 1-21

This ESLint rule isolates database imports. Packages for Firestore, Postgres, MySQL, Mongo, Redis, Prisma and other stores may be imported only in store files, so that elsewhere code uses the StoreContract abstraction and databases stay swappable. It has no imports.

DB_PACKAGES is an array of fourteen package names, including firebase-admin/firestore, pg, mysql2, mongoose, redis, ioredis, the Prisma client, drizzle-orm, better-sqlite3, knex, typeorm and sequelize.

## Allowed paths
Lines: 23-35

isAllowedPath takes a filename and returns true when any of six regular expressions matches: a stores directory, a lib/db file, a store file, a test or spec file by extension, a __tests__ directory, or a test directory. The returned value is the or of several tests, so it is a boolean without any branching.

```mermaid
flowchart LR
A[DB_PACKAGES] --> C[ImportDeclaration]
B[isAllowedPath] --> C
```

## Rule metadata
Lines: 37-50

The meta declares a problem rule in the Almadar Services category with one message, dbOutsideStore, that includes the import source and points to StoreContract. The schema is empty.

## The visitor
Lines: 52-70

create reads the filename and returns an empty visitor when the path is allowed. Otherwise the ImportDeclaration visitor reads the source string and uses some over DB_PACKAGES to test whether the source equals a package or starts with the package name plus a slash. The slash check matches subpath imports without matching a different package that merely shares a prefix. A match reports on the import with the source as data. Only static imports are checked, not require calls or dynamic imports. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[import source] --> B[equals or prefix of package]
B --> C[dbOutsideStore]
```
