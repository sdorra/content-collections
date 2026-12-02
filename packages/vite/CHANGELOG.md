# @content-collections/vite

## 0.3.2

### Patch Changes

- [#837](https://github.com/sdorra/content-collections/pull/837) [`dbe977a`](https://github.com/sdorra/content-collections/commit/dbe977a2eeddab8b591277f0a5530dbf35649761) Thanks [@phibr0](https://github.com/phibr0)! - The Vite plugin now uses the Vite dev server's watcher instead of starting its own. The builder exposes `watchPaths()` so integrations with their own watcher can watch the same paths.

- [#826](https://github.com/sdorra/content-collections/pull/826) [`cea8d2d`](https://github.com/sdorra/content-collections/commit/cea8d2d05aae377bf6e56f8b5759a0aaaef1b50c) Thanks [@sdorra](https://github.com/sdorra)! - Use the Vite logger instead of `console.log` (#823).
  `configureLogging` accepts a `logger` option, which defaults to the console.
- Updated dependencies [[`cea8d2d`](https://github.com/sdorra/content-collections/commit/cea8d2d05aae377bf6e56f8b5759a0aaaef1b50c)]:
  - @content-collections/integrations@0.6.0

## 0.3.1

### Patch Changes

- [#807](https://github.com/sdorra/content-collections/pull/807) [`e0574ed`](https://github.com/sdorra/content-collections/commit/e0574ed8324b96ecbcc0b6b473c96ef6db86860e) Thanks [@sdorra](https://github.com/sdorra)! - Stop the content watcher when the Vite server closes

- Updated dependencies []:
  - @content-collections/integrations@0.5.0

## 0.3.0

### Minor Changes

- [#751](https://github.com/sdorra/content-collections/pull/751) [`f4be3be`](https://github.com/sdorra/content-collections/commit/f4be3be4d2bb0a3e7a92802f13c91207bba4166e) Thanks [@sdorra](https://github.com/sdorra)! - Add an option to run the plugin only for a specific Vite environments

- [#751](https://github.com/sdorra/content-collections/pull/751) [`f4be3be`](https://github.com/sdorra/content-collections/commit/f4be3be4d2bb0a3e7a92802f13c91207bba4166e) Thanks [@sdorra](https://github.com/sdorra)! - Require at least vite 6.x as peer dependency.

### Patch Changes

- [#751](https://github.com/sdorra/content-collections/pull/751) [`f4be3be`](https://github.com/sdorra/content-collections/commit/f4be3be4d2bb0a3e7a92802f13c91207bba4166e) Thanks [@sdorra](https://github.com/sdorra)! - Allow Vite 8.x as peer dependency.

- Updated dependencies []:
  - @content-collections/integrations@0.5.0

## 0.2.9

### Patch Changes

- Updated dependencies [[`9d68701`](https://github.com/sdorra/content-collections/commit/9d68701de6244d5a2dd9c8e87cb1441f151ec148)]:
  - @content-collections/integrations@0.5.0

## 0.2.8

### Patch Changes

- Updated dependencies [[`92abb38`](https://github.com/sdorra/content-collections/commit/92abb380a8c39c558a5fc10ac347008b8a4ceb03)]:
  - @content-collections/integrations@0.4.0

## 0.2.7

### Patch Changes

- Updated dependencies [[`86490bc`](https://github.com/sdorra/content-collections/commit/86490bc8815ba03ede8c3a9dcb45931cd686db9c)]:
  - @content-collections/integrations@0.3.0

## 0.2.6

### Patch Changes

- [`50aead7`](https://github.com/sdorra/content-collections/commit/50aead7572e3446a97ec3c3896363bdcc2610417) Thanks [@sdorra](https://github.com/sdorra)! - Allow vite 7 as peer dependency.

## 0.2.5

### Patch Changes

- [#584](https://github.com/sdorra/content-collections/pull/584) [`66539f6`](https://github.com/sdorra/content-collections/commit/66539f6eea3738e3342a0ec7a85d26835b8b2602) Thanks [@sdorra](https://github.com/sdorra)! - Allow Vite 6 as peer dependency

## 0.2.4

### Patch Changes

- [#458](https://github.com/sdorra/content-collections/pull/458) [`3abd5c0`](https://github.com/sdorra/content-collections/commit/3abd5c07774662929351de82071600f082d2650d) Thanks [@sdorra](https://github.com/sdorra)! - Fix double execution with vinxi

## 0.2.3

### Patch Changes

- [#330](https://github.com/sdorra/content-collections/pull/330) [`b2c89ce`](https://github.com/sdorra/content-collections/commit/b2c89ce6075d9a5115486d8ff9c0b84f4c0841dd) Thanks [@sdorra](https://github.com/sdorra)! - Ensure types is exported before imports and require

- Updated dependencies [[`b2c89ce`](https://github.com/sdorra/content-collections/commit/b2c89ce6075d9a5115486d8ff9c0b84f4c0841dd)]:
  - @content-collections/integrations@0.2.1

## 0.2.2

### Patch Changes

- Updated dependencies [[`207a3de`](https://github.com/sdorra/content-collections/commit/207a3deaa95e34902c262ed8abc6320880b43dc2), [`2af05da`](https://github.com/sdorra/content-collections/commit/2af05da080720c16a02565cac9228d1ebcd9f649), [`a1dd55b`](https://github.com/sdorra/content-collections/commit/a1dd55bcfe198487de40402284d907b977eedcec)]:
  - @content-collections/integrations@0.2.0

## 0.2.1

### Patch Changes

- [#22](https://github.com/sdorra/content-collections/pull/22) [`17d17b4`](https://github.com/sdorra/content-collections/commit/17d17b4461d7877ce2301ecbca426520e86b8445) Thanks [@sdorra](https://github.com/sdorra)! - Do not proceed if configResolved was not executed before buildStart or configureServer

- Updated dependencies []:
  - @content-collections/integrations@0.1.1

## 0.2.0

### Minor Changes

- [`fc22fa3`](https://github.com/sdorra/content-collections/commit/fc22fa384ae06ddd9f8a6ca52ced369f26f15d23) Thanks [@sdorra](https://github.com/sdorra)! - Add option to disable execution

### Patch Changes

- [`9de2ba8`](https://github.com/sdorra/content-collections/commit/9de2ba8b34a90d4e70a5f9a3dfd8bb2ced370adb) Thanks [@sdorra](https://github.com/sdorra)! - Add aliases to configuration, even if the plugin is disabled

- Updated dependencies []:
  - @content-collections/integrations@0.1.1

## 0.1.2

### Patch Changes

- [`7e0b2d6`](https://github.com/sdorra/content-collections/commit/7e0b2d621f2ab9c1244558ce1c36fe94e08dfdff) Thanks [@sdorra](https://github.com/sdorra)! - Add generated directory to list of allowed files. This required if vite is running with server.fs.strict.

## 0.1.1

### Patch Changes

- [`5c7022f`](https://github.com/sdorra/content-collections/commit/5c7022f630a9194ff5579f792c06dcca31611cd5) Thanks [@sdorra](https://github.com/sdorra)! - Update version range of core package

- Updated dependencies [[`5c7022f`](https://github.com/sdorra/content-collections/commit/5c7022f630a9194ff5579f792c06dcca31611cd5)]:
  - @content-collections/integrations@0.1.1

## 0.1.0

### Minor Changes

- [`52376e2`](https://github.com/sdorra/content-collections/commit/52376e2d7b5dff5c2376da57f76b273ef07e2af4) Thanks [@sdorra](https://github.com/sdorra)! - Add integration for Vite

### Patch Changes

- [`842b7e0`](https://github.com/sdorra/content-collections/commit/842b7e0b221172eef51e203a833fbc256af4b501) Thanks [@sdorra](https://github.com/sdorra)! - Core should be a peer dependency of integrations

- Updated dependencies [[`52376e2`](https://github.com/sdorra/content-collections/commit/52376e2d7b5dff5c2376da57f76b273ef07e2af4), [`b4f640b`](https://github.com/sdorra/content-collections/commit/b4f640b26f18dbe9eb8b3913428010194d918ad1), [`a0d3bb0`](https://github.com/sdorra/content-collections/commit/a0d3bb0103371809a41bffd23f4dc5a43b474e4e), [`842b7e0`](https://github.com/sdorra/content-collections/commit/842b7e0b221172eef51e203a833fbc256af4b501)]:
  - @content-collections/integrations@0.1.0
  - @content-collections/core@0.1.1
