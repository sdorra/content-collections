---
"@content-collections/core": patch
---

Prevent content from injecting code into the generated collection files. Imports can only be created with `createDefaultImport` and `createNamedImport` and no longer by content which looks like an import, import paths are escaped, export names are validated and strings such as `__v_1` are no longer replaced with a reference to an import. Cached values are recomputed once after the update, because the format of the cache files changed to keep imports which are returned from the `cache` function.
