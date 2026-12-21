# @content-collections/core

## 0.15.6

### Patch Changes

- [#853](https://github.com/sdorra/content-collections/pull/853) [`8e294b5`](https://github.com/sdorra/content-collections/commit/8e294b58450e9d0bc8511280c50c793f6a221f71) Thanks [@sdorra](https://github.com/sdorra)! - Write the compiled configuration only once and remove compiled configurations of previous revisions from the cache directory

- [#850](https://github.com/sdorra/content-collections/pull/850) [`b79a97f`](https://github.com/sdorra/content-collections/commit/b79a97fe1b86f5b9dc9d0153b8efca2302a8d4c1) Thanks [@BalderSKY](https://github.com/BalderSKY)! - Reload updated configuration on Bun by importing a content-addressed compiled config file

- [`fdd4d05`](https://github.com/sdorra/content-collections/commit/fdd4d0584da12689094dbf53b48f921a9bd8ad7c) Thanks [@sdorra](https://github.com/sdorra)! - Prevent content from injecting code into the generated collection files. Imports can only be created with `createDefaultImport` and `createNamedImport` and no longer by content which looks like an import, import paths are escaped, export names are validated and strings such as `__v_1` are no longer replaced with a reference to an import. Cached values are recomputed once after the update, because the format of the cache files changed to keep imports which are returned from the `cache` function.

- [#851](https://github.com/sdorra/content-collections/pull/851) [`af2fca7`](https://github.com/sdorra/content-collections/commit/af2fca7637919db4620d6112268affa0f90425eb) Thanks [@BalderSKY](https://github.com/BalderSKY)! - Serialize builder sync operations so overlapping configuration reloads cannot leave stale watchers running.

- [#852](https://github.com/sdorra/content-collections/pull/852) [`a0c6620`](https://github.com/sdorra/content-collections/commit/a0c662028706a84c6134e39700b3f007a7c32465) Thanks [@sdorra](https://github.com/sdorra)! - Do not start a new watcher when a configuration reload finishes after the watch subscription was unsubscribed.

## 0.15.5

### Patch Changes

- [#840](https://github.com/sdorra/content-collections/pull/840) [`082848d`](https://github.com/sdorra/content-collections/commit/082848d93de8772cacab8c4433f668851fe36d73) Thanks [@sdorra](https://github.com/sdorra)! - Do not fail if the `tsconfig.json` extends a file which could not be resolved, e.g. `$app/tsconfig` of SvelteKit 3 before `svelte-kit sync` was executed (#827).

## 0.15.4

### Patch Changes

- [#837](https://github.com/sdorra/content-collections/pull/837) [`dbe977a`](https://github.com/sdorra/content-collections/commit/dbe977a2eeddab8b591277f0a5530dbf35649761) Thanks [@phibr0](https://github.com/phibr0)! - The Vite plugin now uses the Vite dev server's watcher instead of starting its own. The builder exposes `watchPaths()` so integrations with their own watcher can watch the same paths.

## 0.15.3

### Patch Changes

- [`8691108`](https://github.com/sdorra/content-collections/commit/8691108c8bc87162b9469630e15bfefb5dc4070a) Thanks [@sdorra](https://github.com/sdorra)! - Replace gray-matter with @11ty/gray-matter, see issue #798

## 0.15.2

### Patch Changes

- [`407238f`](https://github.com/sdorra/content-collections/commit/407238f1cd8ea4d4c0117a44b6001761431b0cf5) Thanks [@sdorra](https://github.com/sdorra)! - Allow TypeScript 7 as peer dependency (#776).

- [#775](https://github.com/sdorra/content-collections/pull/775) [`493c548`](https://github.com/sdorra/content-collections/commit/493c5488fc181d08ef435d2e8e9036d008b49ea0) Thanks [@jeremy-code](https://github.com/jeremy-code)! - Fix installation with pnpm and trust policy no-downgrade

## 0.15.1

### Patch Changes

- [`ff55570`](https://github.com/sdorra/content-collections/commit/ff555701ade36475c81e09bae5c4884078e2a9eb) Thanks [@sebastienbarre](https://github.com/sebastienbarre)! - Fix preserve built-in object types in ResolveImports (#769).

- [#767](https://github.com/sdorra/content-collections/pull/767) [`faced7b`](https://github.com/sdorra/content-collections/commit/faced7b01ad2932ce4dcdef921d09b64f106829e) Thanks [@sdorra](https://github.com/sdorra)! - Ignore hidden files only within watched trees

## 0.15.0

### Minor Changes

- [#751](https://github.com/sdorra/content-collections/pull/751) [`4dfd60a`](https://github.com/sdorra/content-collections/commit/4dfd60a16b08dd1c2598eecd1d950d99e04cd15b) Thanks [@sdorra](https://github.com/sdorra)! - Add support for writer hooks.

### Patch Changes

- [#745](https://github.com/sdorra/content-collections/pull/745) [`8558ccc`](https://github.com/sdorra/content-collections/commit/8558ccc3a40f127b616af69e79b3a63ea09f79c3) Thanks [@eyelidlessness](https://github.com/eyelidlessness)! - Explicitly allow TypeScript 6 as peer dependency

## 0.14.3

### Patch Changes

- [#734](https://github.com/sdorra/content-collections/pull/734) [`fbe2f14`](https://github.com/sdorra/content-collections/commit/fbe2f14c7f5469892dc10cca84822e6ad4402d90) Thanks [@nihgwu](https://github.com/nihgwu)! - Shorten cache directory names to avoid `ENAMETOOLONG` on deeply nested documents.

## 0.14.2

### Patch Changes

- [#722](https://github.com/sdorra/content-collections/pull/722) [`dd6e16d`](https://github.com/sdorra/content-collections/commit/dd6e16dad415e6e4a24b035b907d99202955d247) Thanks [@sdorra](https://github.com/sdorra)! - Fix usage of content-collection with NODE_ENV=test

- [#728](https://github.com/sdorra/content-collections/pull/728) [`a6f9fff`](https://github.com/sdorra/content-collections/commit/a6f9fff155313fff57e05c4ad9613e72bf675bd0) Thanks [@sdorra](https://github.com/sdorra)! - Update serialize-javascript to fix vuln [GHSA-5c6j-r48x-rmvq](https://github.com/advisories/GHSA-5c6j-r48x-rmvq)

## 0.14.1

### Patch Changes

- [#719](https://github.com/sdorra/content-collections/pull/719) [`3e019b1`](https://github.com/sdorra/content-collections/commit/3e019b1879dc49f690aba618bcaca35495e2c875) Thanks [@sdorra](https://github.com/sdorra)! - #718 fix serializer handling of import arrays

- [#716](https://github.com/sdorra/content-collections/pull/716) [`d6e9da2`](https://github.com/sdorra/content-collections/commit/d6e9da2308d97789aba7145c71781b95397225fe) Thanks [@nihgwu](https://github.com/nihgwu)! - Respect `cacheDir` option for transform cache directory

## 0.14.0

### Minor Changes

- [#708](https://github.com/sdorra/content-collections/pull/708) [`9d68701`](https://github.com/sdorra/content-collections/commit/9d68701de6244d5a2dd9c8e87cb1441f151ec148) Thanks [@ExpensiveKoala](https://github.com/ExpensiveKoala)! - Support for singletons #300

## 0.13.1

### Patch Changes

- [#699](https://github.com/sdorra/content-collections/pull/699) [`6aa4fec`](https://github.com/sdorra/content-collections/commit/6aa4fecb6d56f6f70925ca515ad3e0e963cc18bd) Thanks [@fauziralpiandi](https://github.com/fauziralpiandi)! - Handle Windows backslashes in import paths by automatically normalizing them to forward slashes in import creator functions.

## 0.13.0

### Minor Changes

- [#695](https://github.com/sdorra/content-collections/pull/695) [`92abb38`](https://github.com/sdorra/content-collections/commit/92abb380a8c39c558a5fc10ac347008b8a4ceb03) Thanks [@sdorra](https://github.com/sdorra)! - Fix regression: (#692) exit the build on validation errors in production

### Patch Changes

- [#695](https://github.com/sdorra/content-collections/pull/695) [`1457630`](https://github.com/sdorra/content-collections/commit/1457630ef3c109dfb54179f578e9db1272d73834) Thanks [@sdorra](https://github.com/sdorra)! - Improve validation error messages by including the property path

## 0.12.0

### Minor Changes

- [#668](https://github.com/sdorra/content-collections/pull/668) [`a56192f`](https://github.com/sdorra/content-collections/commit/a56192f22f2712ed2251ca57c4fcfebd65e6b0aa) Thanks [@sdorra](https://github.com/sdorra)! - **Breaking:** Remove deprecated schema as a function feature.
  See [Deprecated Schema as Function](https://www.content-collections.dev/docs/deprecations/schema-as-function) for more details.

  This change will also remove the dependency on Zod.
  See [Issue #656](https://github.com/sdorra/content-collections/issues/656) for more details.

### Patch Changes

- [#687](https://github.com/sdorra/content-collections/pull/687) [`b4ae2cd`](https://github.com/sdorra/content-collections/commit/b4ae2cd9dbe150af4c78552ebee03576afd23a3c) Thanks [@sdorra](https://github.com/sdorra)! - Deprecate the implicit addition of the content property to the document when using the frontmatter parser (the default parser).
  For more information and migration instructions, see [Deprecated Implicit Content Property](https://content-collections.dev/docs/deprecations/implicit-content-property).

## 0.11.1

### Patch Changes

- [`475b888`](https://github.com/sdorra/content-collections/commit/475b888c3554ca38fbbe7f1a8f55e4133ea22577) Thanks [@sdorra](https://github.com/sdorra)! - Throw an error if a collection is defined with invalid parser

- [`7129c62`](https://github.com/sdorra/content-collections/commit/7129c62872f8d77f83ed871b5959f01b3e8d1716) Thanks [@sdorra](https://github.com/sdorra)! - Fix suppressing of all deprecation warnings

## 0.11.0

### Minor Changes

- [#633](https://github.com/sdorra/content-collections/pull/633) [`86490bc`](https://github.com/sdorra/content-collections/commit/86490bc8815ba03ede8c3a9dcb45931cd686db9c) Thanks [@sdorra](https://github.com/sdorra)! - Add option to skip a document to context

### Patch Changes

- [#629](https://github.com/sdorra/content-collections/pull/629) [`4a47b19`](https://github.com/sdorra/content-collections/commit/4a47b191f75dd1f409fc354236befe76caa85357) Thanks [@sdorra](https://github.com/sdorra)! - Accept ReadonlyArray as valid return type of transform function

## 0.10.0

### Minor Changes

- [#612](https://github.com/sdorra/content-collections/pull/612) [`5aae6f3`](https://github.com/sdorra/content-collections/commit/5aae6f347e30d671e515272f9af1821c4011eb95) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Migrate file watcher from @parcel/watcher to chokidar to fix duplicate build events on Windows.

### Patch Changes

- [#603](https://github.com/sdorra/content-collections/pull/603) [`bec682f`](https://github.com/sdorra/content-collections/commit/bec682f1a22755baaa60ac0f03bcf52eeb29dfdd) Thanks [@sdorra](https://github.com/sdorra)! - Fix synchronizing of nested files on windows.

## 0.9.1

### Patch Changes

- [#594](https://github.com/sdorra/content-collections/pull/594) [`f232837`](https://github.com/sdorra/content-collections/commit/f2328373b057520a3c9b35cd10d511b079fb999e) Thanks [@sdorra](https://github.com/sdorra)! - Fix missing content property when accessing other collections

## 0.9.0

### Minor Changes

- [#570](https://github.com/sdorra/content-collections/pull/570) [`846c36a`](https://github.com/sdorra/content-collections/commit/846c36a2a8bb5d873aa13edf3ebff802866e3a89) Thanks [@sdorra](https://github.com/sdorra)! - Use any library compliant with [StandardSchema](https://standardschema.dev) for schema definition and validation

- [#571](https://github.com/sdorra/content-collections/pull/571) [`2b698e1`](https://github.com/sdorra/content-collections/commit/2b698e1984d5942127b55655d37c7b997b396253) Thanks [@sdorra](https://github.com/sdorra)! - Add option to define custom parser for a collection

## 0.8.2

### Patch Changes

- [#518](https://github.com/sdorra/content-collections/pull/518) [`d5a9b5a`](https://github.com/sdorra/content-collections/commit/d5a9b5ac259cadae496987468a44b883978c3e49) Thanks [@sdorra](https://github.com/sdorra)! - Add an option to cache the API, allowing the inclusion of an additional key to prevent cache collisions

## 0.8.1

### Patch Changes

- [#512](https://github.com/sdorra/content-collections/pull/512) [`94c12cd`](https://github.com/sdorra/content-collections/commit/94c12cdb00d81f60b83edf6111f997e80fe46ab2) Thanks [@sdorra](https://github.com/sdorra)! - Update esbuild in order to fix docker standalone builds

## 0.8.0

### Minor Changes

- [`d208994`](https://github.com/sdorra/content-collections/commit/d2089947ca83cd00de299645516d77b8dd0fd8ca) Thanks [@sdorra](https://github.com/sdorra)! - Allow creation of static imports from a transform function

- [`4a398a7`](https://github.com/sdorra/content-collections/commit/4a398a75fe9c5b5a77e2fad23c938d1a81cc1a36) Thanks [@sdorra](https://github.com/sdorra)! - Add frontmatter-only parser to parse md(x) files without the content

## 0.7.3

### Patch Changes

- [`169d6b9`](https://github.com/sdorra/content-collections/commit/169d6b9972b2319377155be16ccbf6883efe2ffb) Thanks [@sdorra](https://github.com/sdorra)! - Fix changes in a sub directory are treated as new documents on windows #373

## 0.7.2

### Patch Changes

- [#330](https://github.com/sdorra/content-collections/pull/330) [`b2c89ce`](https://github.com/sdorra/content-collections/commit/b2c89ce6075d9a5115486d8ff9c0b84f4c0841dd) Thanks [@sdorra](https://github.com/sdorra)! - Ensure types is exported before imports and require

## 0.7.1

### Patch Changes

- [#318](https://github.com/sdorra/content-collections/pull/318) [`5724373`](https://github.com/sdorra/content-collections/commit/5724373e28d4972d604cf24f195518ea58b39b88) Thanks [@sdorra](https://github.com/sdorra)! - Fix webpack warning on next.js 15

## 0.7.0

### Minor Changes

- [#282](https://github.com/sdorra/content-collections/pull/282) [`f8018f5`](https://github.com/sdorra/content-collections/commit/f8018f51d89d7bf32342ee3d16cff17aa6bb505c) Thanks [@sdorra](https://github.com/sdorra)! - Use smaller and faster glob libraries. Replace micromatch with picomatch and fast-glob with tinyglobby.

- [#200](https://github.com/sdorra/content-collections/pull/200) [`207a3de`](https://github.com/sdorra/content-collections/commit/207a3deaa95e34902c262ed8abc6320880b43dc2) Thanks [@sdorra](https://github.com/sdorra)! - Rebuild on configuration changes

- [#290](https://github.com/sdorra/content-collections/pull/290) [`486584b`](https://github.com/sdorra/content-collections/commit/486584b199e01dd6d0ddda2b63d96422e4bdcd85) Thanks [@sdorra](https://github.com/sdorra)! - Add a function to access sibling documents during transformation

- [`a1dd55b`](https://github.com/sdorra/content-collections/commit/a1dd55bcfe198487de40402284d907b977eedcec) Thanks [@sdorra](https://github.com/sdorra)! - Add count of collections and documents to build output

### Patch Changes

- [#237](https://github.com/sdorra/content-collections/pull/237) [`53efa50`](https://github.com/sdorra/content-collections/commit/53efa508125816e02b4d50e01241e021a67564a1) Thanks [@sdorra](https://github.com/sdorra)! - Fix usage of typescript aliases in configuration

- [`fa4f9dc`](https://github.com/sdorra/content-collections/commit/fa4f9dcc6f372f3aa00e0597c5115797bec7668a) Thanks [@sdorra](https://github.com/sdorra)! - Improve performance by transforming documents in parallel. This change should ensure that the document transformation process runs 3 to 5 times faster.

## 0.6.4

### Patch Changes

- [#228](https://github.com/sdorra/content-collections/pull/228) [`8dc1da0`](https://github.com/sdorra/content-collections/commit/8dc1da0481d52a39f04fc6d153b945a8865eb6fe) Thanks [@sdorra](https://github.com/sdorra)! - Fixed watch on windows

## 0.6.3

### Patch Changes

- [#224](https://github.com/sdorra/content-collections/pull/224) [`a1c42c1`](https://github.com/sdorra/content-collections/commit/a1c42c10fe2081b9a9b6019fce69f9cd99ef3514) Thanks [@sdorra](https://github.com/sdorra)! - Fix frontmatter parsing in certain situations on Windows.

## 0.6.2

### Patch Changes

- [#195](https://github.com/sdorra/content-collections/pull/195) [`c4c9044`](https://github.com/sdorra/content-collections/commit/c4c904423c9b1f6c4d862cb77c12add1eb7e7156) Thanks [@sdorra](https://github.com/sdorra)! - Do now show type errors on defineConfig, if declaration is set to true in the tsconfig.

## 0.6.1

### Patch Changes

- [#194](https://github.com/sdorra/content-collections/pull/194) [`befba40`](https://github.com/sdorra/content-collections/commit/befba40fce91130616fc16e11bc6ee149be90e8b) Thanks [@sdorra](https://github.com/sdorra)! - mark all packages as external

- [#168](https://github.com/sdorra/content-collections/pull/168) [`a533052`](https://github.com/sdorra/content-collections/commit/a5330527ebe6ca6217ad2bbbb9a24c23785b7d89) Thanks [@sdorra](https://github.com/sdorra)! - #166 Start without cache, if the mapping.json could not be parsed.

## 0.6.0

### Minor Changes

- [#125](https://github.com/sdorra/content-collections/pull/125) [`2a6186d`](https://github.com/sdorra/content-collections/commit/2a6186dd46f69eeb9f90c4b10743b0f5338ec39b) Thanks [@sdorra](https://github.com/sdorra)! - Allow Date, Map, Set and BigInt as data types

### Patch Changes

- [`414aad1`](https://github.com/sdorra/content-collections/commit/414aad15c5485f4e8b78d3f35f4b97eeffe5f875) Thanks [@sdorra](https://github.com/sdorra)! - Add typescript peer dependency to indicate that at least version 5.0.2 is required

## 0.5.0

### Minor Changes

- [`968c5f3`](https://github.com/sdorra/content-collections/commit/968c5f358385019f2ef4cd9dbf1209c27da03e96) Thanks [@sdorra](https://github.com/sdorra)! - expose collection name and directory as part of the context

- [#47](https://github.com/sdorra/content-collections/pull/47) [`58e659b`](https://github.com/sdorra/content-collections/commit/58e659bef0f6604f4c3f991ae4d4c64c0350fc59) Thanks [@sdorra](https://github.com/sdorra)! - Add option to exclude files from collection

### Patch Changes

- [`7eed25d`](https://github.com/sdorra/content-collections/commit/7eed25de55622bf77c021e9d556bbe8d1d724a20) Thanks [@sdorra](https://github.com/sdorra)! - Export document type

## 0.4.1

### Patch Changes

- [`a2ee5db`](https://github.com/sdorra/content-collections/commit/a2ee5db541f684fad51f07440c9905159cc74bbc) Thanks [@Marviuz](https://github.com/Marviuz)! - Fix wrong import path on windows

## 0.4.0

### Minor Changes

- [#21](https://github.com/sdorra/content-collections/pull/21) [`5cbfe55`](https://github.com/sdorra/content-collections/commit/5cbfe55b8b8ddb1bc5520e18a0a29501077dd8ca) Thanks [@sdorra](https://github.com/sdorra)! - Validate the resulting objects and ensure that they can be serialized to json

### Patch Changes

- [#18](https://github.com/sdorra/content-collections/pull/18) [`871f95e`](https://github.com/sdorra/content-collections/commit/871f95e9ce5c9f57063045285e1ce058764199eb) Thanks [@sdorra](https://github.com/sdorra)! - Fix synchronization for multiple collections with the same directory

## 0.3.1

### Patch Changes

- [`037662a`](https://github.com/sdorra/content-collections/commit/037662a6b13634c09b0c04ff0001d0f5145686ab) Thanks [@sdorra](https://github.com/sdorra)! - Fix wrong entrypoint of core module

- [`9e591f1`](https://github.com/sdorra/content-collections/commit/9e591f15161aaaef5ca98834a810d87fc166010a) Thanks [@sdorra](https://github.com/sdorra)! - Exclude package dependencies of config bundling

## 0.3.0

### Minor Changes

- [`129088d`](https://github.com/sdorra/content-collections/commit/129088d4e12d049d56adf762dac210f120a45e22) Thanks [@sdorra](https://github.com/sdorra)! - Add cache function to context

- [`7b65d76`](https://github.com/sdorra/content-collections/commit/7b65d76afca5e291ed21b2805a6580e59075a314) Thanks [@sdorra](https://github.com/sdorra)! - #3 add support for json and yaml

- [`5cef04e`](https://github.com/sdorra/content-collections/commit/5cef04e7786f9369b89eac5b44c43249f4718f3b) Thanks [@sdorra](https://github.com/sdorra)! - Make document the first parameter of the transform function

- [`8eb192f`](https://github.com/sdorra/content-collections/commit/8eb192f14dac9badbce4d07c156df33dfb5b9672) Thanks [@sdorra](https://github.com/sdorra)! - Revert support for multiple directories in a single collection

### Patch Changes

- [`8c43837`](https://github.com/sdorra/content-collections/commit/8c438376b6912394ac402f107f95450f2f1b1dd2) Thanks [@sdorra](https://github.com/sdorra)! - Treat date values in frontmatter as string instead of Date object, see #4

## 0.2.0

### Minor Changes

- [`b6bfdff`](https://github.com/sdorra/content-collections/commit/b6bfdffea0b494ea437784a13bb2a21d17baa470) Thanks [@sdorra](https://github.com/sdorra)! - Collect files for one collection from multiple directories

- [`7f42cda`](https://github.com/sdorra/content-collections/commit/7f42cdacf76115d0b0c88e77ab7e018ed6930864) Thanks [@sdorra](https://github.com/sdorra)! - Fix changing order of files

## 0.1.2

### Patch Changes

- [`ca48b40`](https://github.com/sdorra/content-collections/commit/ca48b401518ed71bd019f9196fa3d3ad2fc777f9) Thanks [@sdorra](https://github.com/sdorra)! - Fix usage of watcher inside stackblitz

## 0.1.1

### Patch Changes

- [`b4f640b`](https://github.com/sdorra/content-collections/commit/b4f640b26f18dbe9eb8b3913428010194d918ad1) Thanks [@sdorra](https://github.com/sdorra)! - Reduce files published to npm
