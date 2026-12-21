import { join } from "node:path";
import type { Watcher } from "src/watcher";
import { afterEach, describe, expect, vi } from "vitest";
import { z } from "zod";
import { defineCollection, defineConfig, defineSingleton } from "../config";
import { hiddenWorkspaceTest, workspaceTest } from "./workspace";

let watcher: Watcher | undefined = undefined;

afterEach(() => {
  if (watcher) {
    watcher.unsubscribe();
    watcher = undefined;
  }
});

describe(
  "collection file changes",
  {
    retry: 3,
    timeout: 20000,
  },
  () => {
    workspaceTest(
      "should add new file to collection",
      async ({ workspaceBuilder }) => {
        const movies = defineCollection({
          name: "movies",
          directory: "sources/movies",
          include: "*.json",
          parser: "json",
          schema: z.object({
            name: z.string(),
            year: z.number(),
          }),
        });

        const config = defineConfig({
          content: [movies],
        });

        const workspace = workspaceBuilder(config);

        workspace.file(
          "sources/movies/fight-club.json",
          `{
        "name": "Fight Club",
        "year": 1999
      }`,
        );

        workspace.file(
          "sources/movies/inception.json",
          `{
        "name": "Inception",
        "year": 2010
      }`,
        );

        let { collection } = await workspace.build();

        let allMovies = await collection("movies");
        expect(allMovies).toHaveLength(2);
        expect(allMovies.map((m) => m.name)).toEqual([
          "Fight Club",
          "Inception",
        ]);

        watcher = await workspace.watch();

        await workspace.path("sources/movies/interstellar.json").write(
          `{
        "name": "Interstellar",
        "year": 2014
      }`,
        );

        allMovies = await vi.waitFor(async () => {
          const col = await collection("movies");
          expect(col).toHaveLength(3);
          return col;
        }, 3000);

        expect(allMovies.map((m) => m.name)).toEqual([
          "Fight Club",
          "Inception",
          "Interstellar",
        ]);
      },
    );

    workspaceTest(
      "should update existing file in collection",
      async ({ workspaceBuilder }) => {
        const movies = defineCollection({
          name: "movies",
          directory: "sources/movies",
          include: "*.json",
          parser: "json",
          schema: z.object({
            name: z.string(),
            year: z.number(),
          }),
        });

        const config = defineConfig({
          content: [movies],
        });

        const workspace = workspaceBuilder(config);

        workspace.file(
          "sources/movies/fight-club.json",
          `{
        "name": "Fight Clubbb",
        "year": 1999
      }`,
        );

        workspace.file(
          "sources/movies/inception.json",
          `{
        "name": "Inception",
        "year": 2010
      }`,
        );

        let { collection } = await workspace.build();

        let allMovies = await collection("movies");
        expect(allMovies).toHaveLength(2);
        expect(allMovies.map((m) => m.name)).toEqual([
          "Fight Clubbb",
          "Inception",
        ]);

        watcher = await workspace.watch();

        await workspace.path("sources/movies/fight-club.json").write(
          `{
        "name": "Fight Club",
        "year": 1999
      }`,
        );

        allMovies = await vi.waitFor(async () => {
          const col = await collection("movies");
          expect(col.map((m) => m.name)).toEqual(["Fight Club", "Inception"]);
          return col;
        }, 5000);

        expect(allMovies.map((m) => m.name)).toEqual([
          "Fight Club",
          "Inception",
        ]);
      },
    );

    workspaceTest(
      "should update existing singleton on file update",
      async ({ workspaceBuilder }) => {
        const settings = defineSingleton({
          name: "settings",
          filePath: "sources/settings.json",
          parser: "json",
          schema: z.object({
            theme: z.enum(["dark", "light"]),
          }),
        });

        const config = defineConfig({
          content: [settings],
        });

        const workspace = workspaceBuilder(config);

        workspace.file(
          "sources/settings.json",
          `{
        "theme": "dark"
      }`,
        );

        let { singleton } = await workspace.build();

        let setting = await singleton("settings");
        expect(setting?.theme).toBe("dark");

        watcher = await workspace.watch();

        await workspace.path("sources/settings.json").write(
          `{
        "theme": "light"
      }`,
        );

        setting = await vi.waitFor(async () => {
          let set = await singleton("settings");
          expect(set?.theme).toBe("light");
          return set;
        }, 5000);

        expect(setting?.theme).toBe("light");
      },
    );

    workspaceTest(
      "should remove file from collection",
      async ({ workspaceBuilder }) => {
        const movies = defineCollection({
          name: "movies",
          directory: "sources/movies",
          include: "*.json",
          parser: "json",
          schema: z.object({
            name: z.string(),
            year: z.number(),
          }),
        });

        const config = defineConfig({
          content: [movies],
        });

        const workspace = workspaceBuilder(config);

        workspace.file(
          "sources/movies/fight-club.json",
          `{
        "name": "Fight Club",
        "year": 1999
      }`,
        );

        workspace.file(
          "sources/movies/inception.json",
          `{
        "name": "Inception",
        "year": 2010
      }`,
        );

        let { collection } = await workspace.build();

        let allMovies = await collection("movies");
        expect(allMovies).toHaveLength(2);
        expect(allMovies.map((m) => m.name)).toEqual([
          "Fight Club",
          "Inception",
        ]);

        watcher = await workspace.watch();

        await workspace.path("sources/movies/inception.json").unlink();

        allMovies = await vi.waitFor(async () => {
          const col = await collection("movies");
          expect(col).toHaveLength(1);
          return col;
        }, 3000);

        expect(allMovies.map((m) => m.name)).toEqual(["Fight Club"]);
      },
    );

    workspaceTest(
      "singleton should be undefined after remove file",
      async ({ workspaceBuilder }) => {
        const settings = defineSingleton({
          name: "settings",
          filePath: "sources/settings.json",
          parser: "json",
          schema: z.object({
            theme: z.enum(["dark", "light"]),
          }),
        });

        const config = defineConfig({
          content: [settings],
        });

        const workspace = workspaceBuilder(config);

        workspace.file(
          "sources/settings.json",
          `{
        "theme": "dark"
      }`,
        );

        let { singleton } = await workspace.build();

        let setting = await singleton("settings");
        expect(setting?.theme).toBe("dark");

        watcher = await workspace.watch();

        await workspace.path("sources/settings.json").unlink();

        setting = await vi.waitFor(async () => {
          const set = await singleton("settings");
          expect(set).toBeUndefined();
          return set;
        }, 3000);

        expect(setting).toBeUndefined();
      },
    );

    workspaceTest(
      "should stop watching after unsubscribe",
      async ({ workspaceBuilder }) => {
        const movies = defineCollection({
          name: "movies",
          directory: "sources/movies",
          include: "*.json",
          parser: "json",
          schema: z.object({
            name: z.string(),
            year: z.number(),
          }),
        });

        const config = defineConfig({
          content: [movies],
        });

        const workspace = workspaceBuilder(config);

        workspace.file(
          "sources/movies/fight-club.json",
          `{
        "name": "Fight Club",
        "year": 1999
      }`,
        );

        workspace.file(
          "sources/movies/inception.json",
          `{
        "name": "Inception",
        "year": 2010
      }`,
        );

        let { collection } = await workspace.build();

        let allMovies = await collection("movies");
        expect(allMovies).toHaveLength(2);
        expect(allMovies.map((m) => m.name)).toEqual([
          "Fight Club",
          "Inception",
        ]);

        watcher = await workspace.watch();

        await workspace.path("sources/movies/interstellar.json").write(
          `{
        "name": "Interstellar",
        "year": 2014
      }`,
        );

        allMovies = await vi.waitFor(async () => {
          const col = await collection("movies");
          expect(col).toHaveLength(3);
          return col;
        }, 3000);

        await watcher.unsubscribe();

        await workspace.path("sources/movies/rogue-one.json").write(
          `{
        "name": "Rogue One",
        "year": 2016
      }`,
        );

        // wait 500ms to ensure the watcher has processed the change
        await new Promise((resolve) => setTimeout(resolve, 500));

        expect(allMovies.map((m) => m.name)).toEqual([
          "Fight Club",
          "Inception",
          "Interstellar",
        ]);
      },
    );
  },
);

describe(
  "collection file changes in hidden parent directories",
  {
    retry: 3,
    timeout: 20000,
  },
  () => {
    hiddenWorkspaceTest(
      "should update existing file in collection",
      async ({ workspaceBuilder }) => {
        const pages = defineCollection({
          name: "pages",
          directory: "sources/pages",
          include: "*.json",
          parser: "json",
          schema: z.object({
            title: z.string(),
          }),
        });

        const config = defineConfig({
          content: [pages],
        });

        const workspace = workspaceBuilder(config);

        workspace.file(
          "sources/pages/index.json",
          `{
        "title": "Before"
      }`,
        );

        const { collection } = await workspace.build();

        let allPages = await collection("pages");
        expect(allPages.map((page) => page.title)).toEqual(["Before"]);

        watcher = await workspace.watch();

        await workspace.path("sources/pages/index.json").write(
          `{
        "title": "After"
      }`,
        );

        allPages = await vi.waitFor(async () => {
          const col = await collection("pages");
          expect(col.map((page) => page.title)).toEqual(["After"]);
          return col;
        }, 5000);

        expect(allPages.map((page) => page.title)).toEqual(["After"]);
      },
    );
  },
);

describe(
  "collection file changes in node_modules directories",
  {
    retry: 3,
    timeout: 20000,
  },
  () => {
    workspaceTest(
      "should ignore updates in node_modules",
      async ({ workspaceBuilder }) => {
        const packages = defineCollection({
          name: "packages",
          directory: "sources/node_modules/packages",
          include: "*.json",
          parser: "json",
          schema: z.object({
            name: z.string(),
          }),
        });

        const config = defineConfig({
          content: [packages],
        });

        const workspace = workspaceBuilder(config);

        workspace.file(
          "sources/node_modules/packages/one.json",
          `{
        "name": "One"
      }`,
        );

        const { collection } = await workspace.build();

        let allPackages = await collection("packages");
        expect(allPackages.map((pkg) => pkg.name)).toEqual(["One"]);

        watcher = await workspace.watch();

        await workspace.path("sources/node_modules/packages/two.json").write(
          `{
        "name": "Two"
      }`,
        );

        await new Promise((resolve) => setTimeout(resolve, 500));

        allPackages = await collection("packages");
        expect(allPackages.map((pkg) => pkg.name)).toEqual(["One"]);
      },
    );
  },
);

describe(
  "configuration file changes",
  {
    retry: 3,
    timeout: 20000,
  },
  () => {
    workspaceTest(
      "should rebuilt on configuration change",
      async ({ workspaceBuilder }) => {
        const workspace = workspaceBuilder /* ts */ `
      import { defineCollection, defineConfig } from "@content-collections/core";
      import { z } from "zod";

      const posts = defineCollection({
        name: "posts",
        typeName: "Post",
        directory: "sources/one",
        include: "*.md",
        schema: z.object({
          title: z.string(),
          content: z.string(),
        })
      });

      export default defineConfig({
        content: [posts],
      });
    `;

        workspace.file(
          "sources/one/index.md",
          `
        ---
        title: Number One
        ---
    `,
        );

        workspace.file(
          "sources/two/index.md",
          `
        ---
        title: Number Two
        ---
    `,
        );

        const { collection } = await workspace.build();
        let allPosts = await collection("posts");
        expect(allPosts.map((p) => p.title)).toEqual(["Number One"]);

        watcher = await workspace.watch();

        await workspace.path("content-collections.ts").write /* ts */ `
      import { defineCollection, defineConfig } from "@content-collections/core";
      import { z } from "zod";

      const posts = defineCollection({
        name: "posts",
        typeName: "Post",
        directory: "sources/two",
        include: "*.md",
        schema: z.object({
          title: z.string(),
          content: z.string(),
        })
      });

      export default defineConfig({
        content: [posts],
      });
    `;

        allPosts = await vi.waitFor(async () => {
          const col = await collection("posts");
          expect(col.map((p) => p.title)).toEqual(["Number Two"]);
          return col;
        }, 3000);

        expect(allPosts.map((p) => p.title)).toEqual(["Number Two"]);
      },
    );

    workspaceTest(
      "should rebuilt on configuration change",
      async ({ workspaceBuilder, emitter }) => {
        const workspace = workspaceBuilder /* ts */ `
      import { defineCollection, defineConfig } from "@content-collections/core";
      import { z } from "zod";

      const posts = defineCollection({
        name: "posts",
        typeName: "Post",
        directory: "sources/one",
        include: "*.md",
        schema: z.object({
          title: z.string(),
          content: z.string(),
        })
      });

      export default defineConfig({
        content: [posts],
      });
    `;

        workspace.file(
          "sources/one/index.md",
          `
        ---
        title: Number One
        ---
    `,
        );

        const { collection } = await workspace.build();
        let allPosts = await collection("posts");
        expect(allPosts.map((p) => p.title)).toEqual(["Number One"]);

        watcher = await workspace.watch();

        const configErrorPromise = new Promise<Error>((resolve) => {
          emitter.on("watcher:config-reload-error", (event) => {
            resolve(event.error);
          });
        });

        await workspace
          .path("content-collections.ts")
          .write("theNewConfigurationIsBroken();");

        const error = await configErrorPromise;

        if (!error) {
          throw new Error("Expected configuration error");
        }
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toContain("theNewConfigurationIsBroken");
      },
    );

    workspaceTest(
      "should rebuild on imported configuration file change",
      async ({ workspaceBuilder }) => {
        const workspace = workspaceBuilder /* ts */ `
      import { defineConfig } from "@content-collections/core";
      import { posts } from "./posts"

      export default defineConfig({
        content: [posts],
      });
    `;

        workspace.file(
          "posts.ts",
          /* ts */ `
      import { defineCollection } from "@content-collections/core";
      import { z } from "zod";

      export const posts = defineCollection({
        name: "posts",
        typeName: "Post",
        directory: "sources/one",
        include: "*.md",
        schema: z.object({
          title: z.string(),
          content: z.string(),
        })
      });
      `,
        );

        workspace.file(
          "sources/one/index.md",
          `
        ---
        title: Number One
        ---
    `,
        );

        workspace.file(
          "sources/two/index.md",
          `
        ---
        title: Number Two
        ---
    `,
        );

        const { collection } = await workspace.build();
        let allPosts = await collection("posts");
        expect(allPosts.map((p) => p.title)).toEqual(["Number One"]);

        watcher = await workspace.watch();

        await workspace.path("posts.ts").write /* ts */ `
      import { defineCollection } from "@content-collections/core";
      import { z } from "zod";

      export const posts = defineCollection({
        name: "posts",
        typeName: "Post",
        directory: "sources/two",
        include: "*.md",
        schema: z.object({
          title: z.string(),
          content: z.string(),
        })
      });
    `;

        allPosts = await vi.waitFor(async () => {
          const col = await collection("posts");
          expect(col.map((p) => p.title)).toEqual(["Number Two"]);
          return col;
        }, 3000);

        expect(allPosts.map((p) => p.title)).toEqual(["Number Two"]);
      },
    );

    workspaceTest(
      "should not leave extra watchers behind when configuration reloads overlap",
      async ({ workspaceBuilder, workspacePath, emitter }) => {
        const workspace = workspaceBuilder /* ts */ `
      import { defineCollection, defineConfig, defineParser } from "@content-collections/core";
      import { z } from "zod";

      const slowParser = defineParser(async (content) => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        return { title: content, content };
      });

      const posts = defineCollection({
        name: "posts",
        typeName: "Post",
        directory: "sources/one",
        include: "*.md",
        parser: slowParser,
        schema: z.object({
          title: z.string(),
          content: z.string(),
        })
      });

      export default defineConfig({
        content: [posts],
      });
    `;

        workspace.file(
          "sources/one/index.md",
          `
        ---
        title: Number One
        ---
    `,
        );

        const { builder } = await workspace.build();
        watcher = await workspace.watch();

        let builds = 0;
        emitter.on("builder:end", () => {
          builds++;
        });

        const configPath = join(workspacePath, "content-collections.ts");
        await Promise.all([
          builder.sync("update", configPath),
          builder.sync("update", configPath),
        ]);

        builds = 0;
        await workspace.path("sources/one/second.md").write(`
        ---
        title: Number Two
        ---
    `);

        await vi.waitFor(() => expect(builds).toBeGreaterThan(0), 3000);
        await new Promise((resolve) => setTimeout(resolve, 500));
        const buildsBeforeUnsubscribe = builds;

        await watcher.unsubscribe();
        watcher = undefined;

        builds = 0;
        await workspace.path("sources/one/third.md").write(`
        ---
        title: Number Three
        ---
    `);

        await new Promise((resolve) => setTimeout(resolve, 500));
        expect({
          buildsBeforeUnsubscribe,
          buildsAfterUnsubscribe: builds,
        }).toEqual({
          buildsBeforeUnsubscribe: 1,
          buildsAfterUnsubscribe: 0,
        });
      },
    );

    workspaceTest(
      "should not start a new watcher when a configuration reload finishes after unsubscribe",
      async ({ workspaceBuilder, workspacePath, emitter }) => {
        const workspace = workspaceBuilder /* ts */ `
      import { defineCollection, defineConfig } from "@content-collections/core";
      import { z } from "zod";

      const posts = defineCollection({
        name: "posts",
        typeName: "Post",
        directory: "sources/one",
        include: "*.md",
        schema: z.object({
          title: z.string(),
          content: z.string(),
        })
      });

      export default defineConfig({
        content: [posts],
      });
    `;

        workspace.file(
          "sources/one/index.md",
          `
        ---
        title: Number One
        ---
    `,
        );

        const { builder } = await workspace.build();
        const subscription = await workspace.watch();

        let subscribed = 0;
        emitter.on("watcher:subscribed", () => {
          subscribed++;
        });

        const configPath = join(workspacePath, "content-collections.ts");
        const pendingReload = builder.sync("update", configPath);
        await subscription.unsubscribe();
        await pendingReload;

        let builds = 0;
        emitter.on("builder:end", () => {
          builds++;
        });

        await workspace.path("sources/one/second.md").write(`
        ---
        title: Number Two
        ---
    `);

        await new Promise((resolve) => setTimeout(resolve, 500));
        expect({ subscribed, builds }).toEqual({ subscribed: 0, builds: 0 });
      },
    );
  },
);

describe("watch paths", () => {
  workspaceTest(
    "should return the directories of collections, singletons and the configuration",
    async ({ workspaceBuilder, workspacePath }) => {
      const movies = defineCollection({
        name: "movies",
        directory: "content/movies",
        include: "*.json",
        parser: "json",
        schema: z.object({
          name: z.string(),
        }),
      });

      // nested inside the movies directory, must not be watched twice
      const reviews = defineCollection({
        name: "reviews",
        directory: "content/movies/reviews",
        include: "*.json",
        parser: "json",
        schema: z.object({
          rating: z.number(),
        }),
      });

      const settings = defineSingleton({
        name: "settings",
        filePath: "data/settings.json",
        parser: "json",
        schema: z.object({
          title: z.string(),
        }),
      });

      const config = defineConfig({
        content: [movies, reviews, settings],
      });

      const workspace = workspaceBuilder(config, {
        configurationPath: "config/content-collections.ts",
      });

      workspace.file("data/settings.json", `{ "title": "Movies" }`);

      const { builder } = await workspace.build();

      expect(builder.watchPaths().sort()).toEqual(
        [
          join(workspacePath, "config"),
          join(workspacePath, "content", "movies"),
          join(workspacePath, "data"),
        ].sort(),
      );
    },
  );
});
