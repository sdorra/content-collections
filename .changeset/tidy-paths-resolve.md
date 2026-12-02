---
"@content-collections/core": patch
---

Do not fail if the `tsconfig.json` extends a file which could not be resolved, e.g. `$app/tsconfig` of SvelteKit 3 before `svelte-kit sync` was executed (#827).
