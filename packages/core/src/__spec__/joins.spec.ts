import { join } from "node:path";
import { expect, expectTypeOf } from "vitest";
import { z } from "zod";
import {
  type AnyCollection,
  defineCollection,
  defineConfig,
  defineSingleton,
} from "../config";
import { workspaceTest } from "./workspace";

const source = {
  directory: "authors",
  include: "*.json",
  parser: "json",
  schema: z.object({ name: z.string() }),
} as const;

workspaceTest(
  "documents returns the schema even after the source has been transformed",
  async ({ workspaceBuilder }) => {
    const authors = defineCollection({
      ...source,
      name: "authors",
      transform: ({ name }) => ({ displayName: name.toUpperCase() }),
    });
    const posts = defineCollection({
      ...source,
      name: "posts",
      directory: "posts",
      transform: (_, { documents }) => ({
        names: documents(authors).map((author) => author.name),
      }),
    });
    const workspace = workspaceBuilder(
      defineConfig({ content: [authors, posts] }),
    );
    workspace.file("authors/a.json", '{"name":"Trillian"}');
    workspace.file("posts/p.json", '{"name":"Earth"}');

    const { collection } = await workspace.build();
    expect(await collection("posts")).toEqual([{ names: ["Trillian"] }]);
  },
);

for (const sourceFirst of [true, false]) {
  workspaceTest(
    `joins transformed documents once with the source ${sourceFirst ? "first" : "last"}`,
    async ({ workspaceBuilder }) => {
      let calls = 0;
      const authors = defineCollection({
        ...source,
        name: "authors",
        transform: async ({ name }, { skip }) => {
          calls++;
          if (name === "anonymous") return skip();
          return { displayName: name.toUpperCase() };
        },
      });
      const posts = defineCollection({
        ...source,
        name: "posts",
        directory: "posts",
        transform: async (_, { documents, transformedDocuments }) => {
          const joined = await transformedDocuments(authors);
          expectTypeOf(joined).toEqualTypeOf<Array<{ displayName: string }>>();
          return { joined, total: documents(authors).length };
        },
      });
      const content = sourceFirst ? [authors, posts] : [posts, authors];
      const workspace = workspaceBuilder(defineConfig({ content }));
      workspace.file("authors/a.json", '{"name":"Trillian"}');
      workspace.file("authors/b.json", '{"name":"anonymous"}');
      workspace.file("posts/one.json", '{"name":"Earth"}');
      workspace.file("posts/two.json", '{"name":"Magrathea"}');

      const { collection } = await workspace.build();
      const post = { joined: [{ displayName: "TRILLIAN" }], total: 2 };
      expect(await collection("posts")).toEqual([post, post]);
      expect(calls).toBe(2);
    },
  );
}

workspaceTest(
  "refreshes joins when a source without a transform changes",
  async ({ workspaceBuilder, workspacePath }) => {
    const authors = defineCollection({ ...source, name: "authors" });
    const directory = defineSingleton({
      name: "directory",
      filePath: "directory.json",
      parser: "json",
      schema: z.object({}),
      transform: async (_, { transformedDocuments }) => {
        const docs = await transformedDocuments(authors);
        return { names: docs.map((doc) => doc.name) };
      },
    });
    const workspace = workspaceBuilder(
      defineConfig({ content: [directory, authors] }),
    );
    workspace.file("authors/a.json", '{"name":"Trillian"}');
    workspace.file("directory.json", "{}");
    const { singleton, builder } = await workspace.build();
    const result = await singleton("directory");
    expectTypeOf(result?.names).toEqualTypeOf<string[] | undefined>();
    expect(result).toEqual({ names: ["Trillian"] });

    await workspace.path("authors/a.json").write('{"name":"Arthur"}');
    await builder.sync("update", join(workspacePath, "authors/a.json"));
    expect(await singleton("directory")).toEqual({ names: ["Arthur"] });
  },
);

workspaceTest(
  "reports a circular join between concurrent branches instead of waiting forever",
  async ({ workspaceBuilder, emitter }) => {
    const errors: Error[] = [];
    emitter.on("transformer:error", ({ error }) => errors.push(error));
    function joined(name: string, other: () => AnyCollection) {
      return defineCollection({
        ...source,
        name,
        transform: async (_, { transformedDocuments }) => {
          const docs = await transformedDocuments(other());
          return { count: docs.length };
        },
      });
    }
    const a = joined("first", () => b);
    const b = joined("second", () => a);
    const root = defineCollection({
      ...source,
      name: "root",
      transform: async (_, { transformedDocuments }) => {
        const [left, right] = await Promise.all([
          transformedDocuments(a),
          transformedDocuments(b),
        ]);
        return { left, right };
      },
    });
    const workspace = workspaceBuilder(defineConfig({ content: [root, a, b] }));
    workspace.file("authors/a.json", '{"name":"Trillian"}');
    await workspace.build();
    expect(errors).toMatchObject([
      {
        type: "Configuration",
        message: expect.stringMatching(
          /circular.*(first.*second|second.*first)/i,
        ),
      },
    ]);
  },
);
