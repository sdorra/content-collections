---
"@content-collections/core": minor
---

Add `await transformedDocuments(source)` for typed joins on transformed documents in either configuration order. The existing `documents(source)` now consistently returns schema fields. If you relied on it exposing transformed values from an earlier collection, switch to `transformedDocuments`.
