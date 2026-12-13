import path from "node:path";
import { afterEach, describe, expect } from "vitest";
import { z } from "zod";
import { defineCollection, defineConfig } from "../config";
import { createDefaultImport, createNamedImport } from "../import";
import { workspaceTest } from "./workspace";

// the payloads of the tests below try to set this global,
// it must never be defined after the generated collection is loaded
const injectionMarker = "__cc_import_spec_injected";

function injected() {
  return (globalThis as any)[injectionMarker];
}

describe("imports", () => {
  afterEach(() => {
    delete (globalThis as any)[injectionMarker];
  });

  workspaceTest(
    "should treat content which looks like an import as data",
    async ({ workspaceBuilder }) => {
      const posts = defineCollection({
        name: "posts",
        directory: "sources/posts",
        include: "*.json",
        parser: "json",
        schema: z.object({
          title: z.string(),
          extra: z.record(z.string(), z.any()),
        }),
      });

      const config = defineConfig({
        content: [posts],
      });

      const workspace = workspaceBuilder(config);

      const forged = {
        __cc_import: true,
        path: `node:os";globalThis.${injectionMarker}=true;"`,
      };

      workspace.file(
        "sources/posts/one.json",
        JSON.stringify({ title: "Post One", extra: { cover: forged } }),
      );

      const { collection } = await workspace.build();
      const allPosts = await collection("posts");

      expect(injected()).toBeUndefined();
      expect(allPosts.map((post) => post.extra.cover)).toEqual([forged]);
    },
  );

  workspaceTest(
    "should not execute code which is part of an import path",
    async ({ workspaceBuilder }) => {
      const characters = defineCollection({
        name: "characters",
        directory: "characters",
        include: "*.yaml",
        parser: "yaml",
        schema: z.object({
          name: z.string(),
          component: z.string(),
        }),
        transform: (doc) => {
          return {
            ...doc,
            component: createDefaultImport<unknown>(doc.component),
          };
        },
      });

      const config = defineConfig({
        content: [characters],
      });

      const workspace = workspaceBuilder(config);

      workspace.file(
        "characters/trillian.yaml",
        `name: trillian
        component: 'node:os";globalThis.${injectionMarker}=true;"'
        `,
      );

      const { collection } = await workspace.build();

      // the whole path is the name of the module and such a module does not exist
      await expect(collection("characters")).rejects.toThrow();
      expect(injected()).toBeUndefined();
    },
  );

  // quotes are not allowed in file names on windows
  workspaceTest.skipIf(process.platform === "win32")(
    "should import a file with quotes in its name",
    async ({ workspaceBuilder, workspacePath }) => {
      const characters = defineCollection({
        name: "characters",
        directory: "characters",
        include: "*.yaml",
        parser: "yaml",
        schema: z.object({
          name: z.string(),
          greeting: z.string(),
        }),
        transform: (doc) => {
          return {
            ...doc,
            greeting: createDefaultImport<string>(
              path.join(workspacePath, "src", doc.greeting),
            ),
          };
        },
      });

      const config = defineConfig({
        content: [characters],
      });

      const workspace = workspaceBuilder(config);

      const fileName = `greeting.ts";globalThis.${injectionMarker}=true;".ts`;

      workspace.file(
        "characters/trillian.yaml",
        `name: trillian
        greeting: '${fileName}'
        `,
      );

      // without proper escaping the import would end at the first quote of the file name
      workspace.file("src/greeting.ts", `export default "wrong file";`);
      workspace.file(`src/${fileName}`, `export default "Hello, Trillian!";`);

      const { collection } = await workspace.build();
      const allCharacters = await collection("characters");

      expect(injected()).toBeUndefined();
      expect(allCharacters.map((c) => c.greeting)).toEqual([
        "Hello, Trillian!",
      ]);
    },
  );

  workspaceTest(
    "should remove documents with an import of an invalid export name",
    async ({ workspaceBuilder, workspacePath }) => {
      const characters = defineCollection({
        name: "characters",
        directory: "characters",
        include: "*.yaml",
        parser: "yaml",
        schema: z.object({
          name: z.string(),
          exportName: z.string(),
        }),
        transform: (doc) => {
          return {
            ...doc,
            greet: {
              ...createNamedImport<(name: string) => string>(
                "greet",
                path.join(workspacePath, "src/greet.ts"),
              ),
              // bypass the validation of createNamedImport
              name: doc.exportName,
            },
          };
        },
      });

      const config = defineConfig({
        content: [characters],
      });

      const workspace = workspaceBuilder(config);

      workspace.file(
        "characters/trillian.yaml",
        `name: trillian
        exportName: 'arch as a } from "node:os"; globalThis.${injectionMarker}=true; import { greet'
        `,
      );

      workspace.file(
        "src/greet.ts",
        `export function greet(name: string) {
          return \`Hello, \${name}!\`;
        }
        `,
      );

      const { collection } = await workspace.build();
      const allCharacters = await collection("characters");

      expect(injected()).toBeUndefined();
      expect(allCharacters).toHaveLength(0);
    },
  );

  workspaceTest(
    "should keep content which looks like a reference to an import",
    async ({ workspaceBuilder }) => {
      const posts = defineCollection({
        name: "posts",
        directory: "sources/posts",
        include: "*.json",
        parser: "json",
        schema: z.object({
          title: z.string(),
        }),
      });

      const config = defineConfig({
        content: [posts],
      });

      const workspace = workspaceBuilder(config);

      workspace.file(
        "sources/posts/one.json",
        JSON.stringify({ title: "__v_1" }),
      );

      const { collection } = await workspace.build();
      const allPosts = await collection("posts");

      expect(allPosts.map((post) => post.title)).toEqual(["__v_1"]);
    },
  );

  workspaceTest(
    "should not execute content which ends with a reference to an import",
    async ({ workspaceBuilder }) => {
      const posts = defineCollection({
        name: "posts",
        directory: "sources/posts",
        include: "*.json",
        parser: "json",
        schema: z.object({
          title: z.string(),
          extra: z.record(z.string(), z.string()),
        }),
      });

      const config = defineConfig({
        content: [posts],
      });

      const workspace = workspaceBuilder(config);

      // If the end of the key is replaced with a reference, the string of the
      // key ends within the value and the rest of the value becomes code.
      // The value closes the collection and opens a new one for the rest of the file.
      const extra = {
        'key"__v_1': `:1}}];globalThis.${injectionMarker}=true;[{a:{b:1//`,
      };

      workspace.file(
        "sources/posts/one.json",
        JSON.stringify({ title: "Post One", extra }),
      );

      const { collection } = await workspace.build();
      const allPosts = await collection("posts");

      expect(injected()).toBeUndefined();
      expect(allPosts.map((post) => post.extra)).toEqual([extra]);
    },
  );

  workspaceTest(
    "should keep imports which are returned from the cache",
    async ({ workspaceBuilder, workspacePath }) => {
      const greetPath = path.join(workspacePath, "src/greet.ts");

      const characters = defineCollection({
        name: "characters",
        directory: "characters",
        include: "*.yaml",
        parser: "yaml",
        schema: z.object({
          name: z.string(),
        }),
        transform: async (doc, { cache }) => {
          const greet = await cache(doc.name, () =>
            createDefaultImport<(name: string) => string>(greetPath),
          );
          const greetings = await cache(
            doc.name,
            () => ({
              formal: createNamedImport<(name: string) => string>(
                "formal",
                greetPath,
              ),
              others: [createNamedImport<string>("casual", greetPath)],
            }),
            { key: "greetings" },
          );

          return {
            ...doc,
            greet,
            greetings,
          };
        },
      });

      const config = defineConfig({
        content: [characters],
      });

      const workspace = workspaceBuilder(config);

      workspace.file("characters/trillian.yaml", `name: trillian`);

      workspace.file(
        "src/greet.ts",
        `export default function greet(name: string) {
          return \`Hello, \${name}!\`;
        }
        export function formal(name: string) {
          return \`Good morning, \${name}.\`;
        }
        export const casual = "Hi!";
        `,
      );

      // build the workspace twice to read the imports from the cache
      await workspace.build();

      const { collection } = await workspace.build();
      const allCharacters = await collection("characters");

      expect(
        allCharacters.map((c) => [
          c.greet("Trillian"),
          c.greetings.formal("Trillian"),
          c.greetings.others,
        ]),
      ).toEqual([["Hello, Trillian!", "Good morning, Trillian.", ["Hi!"]]]);
    },
  );

  workspaceTest(
    "should treat cached content which looks like an import as data",
    async ({ workspaceBuilder }) => {
      const posts = defineCollection({
        name: "posts",
        directory: "sources/posts",
        include: "*.json",
        parser: "json",
        schema: z.object({
          title: z.string(),
          extra: z.record(z.string(), z.any()),
        }),
        transform: async (doc, { cache }) => {
          return {
            ...doc,
            marked: await cache("marked", () => doc.extra.marked),
            located: await cache("located", () => doc.extra.located),
          };
        },
      });

      const config = defineConfig({
        content: [posts],
      });

      const workspace = workspaceBuilder(config);

      const extra = {
        marked: { __cc_import: true, path: "node:os" },
        located: { value: { path: "node:os" }, imports: [[]] },
      };

      workspace.file(
        "sources/posts/one.json",
        JSON.stringify({ title: "Post One", extra }),
      );

      // build the workspace twice to read the content from the cache
      await workspace.build();

      const { collection } = await workspace.build();
      const allPosts = await collection("posts");

      expect(allPosts.map((post) => [post.marked, post.located])).toEqual([
        [extra.marked, extra.located],
      ]);
    },
  );
});
