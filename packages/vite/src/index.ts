import {
  Builder,
  createBuilder,
  type Modification,
} from "@content-collections/core";
import {
  configureLogging,
  type Logger,
} from "@content-collections/integrations";
import path from "node:path";
import type { Plugin, ResolvedConfig, UserConfig } from "vite";

export type Options = {
  configPath: string;
  isEnabled?: (config: UserConfig) => boolean;
  environment?: string;
};

const defaultOptions = {
  configPath: "content-collections.ts",
};

function resolveConfigPath(root: string, configPath: string) {
  if (!path.isAbsolute(configPath)) {
    configPath = path.resolve(root, configPath);
  }
  return configPath;
}

// Vite only adds a timestamp together with its own "[vite]" tag,
// so we prefix our messages ourselves.
function createViteLogger(logger: ResolvedConfig["logger"]): Logger {
  const prefix = (message: string) => `[content-collections] ${message}`;
  return {
    info: (message) => logger.info(prefix(message)),
    warn: (message) => logger.warn(prefix(message)),
    error: (message) => logger.error(prefix(message)),
  };
}

type WatcherSubscription = Awaited<ReturnType<Builder["watch"]>>;

export default function contentCollectionsPlugin(
  options: Partial<Options> = {},
): Plugin {
  const pluginOptions = { ...defaultOptions, ...options };

  let builder: Builder;
  let logger: Logger;
  let watcherSubscription: WatcherSubscription | undefined;

  function isEnabled(config: UserConfig) {
    return options.isEnabled ? options.isEnabled(config) : true;
  }

  function shouldRun(environment?: string) {
    if (!builder) {
      return false;
    }

    if (!environment || !pluginOptions.environment) {
      return true;
    }

    return pluginOptions.environment === environment;
  }

  return {
    name: "content-collections",

    config(config) {
      // even if the plugin is disabled, we need to configure the alias
      // vite is often executed multiple time and the plugin should only
      // run once, but the aliases must be available for all runs

      let configPath = resolveConfigPath(
        config.root || process.cwd(),
        pluginOptions.configPath,
      );

      const directory = path.resolve(
        path.dirname(configPath),
        "./.content-collections/generated",
      );

      const configPatch: Partial<UserConfig> = {
        optimizeDeps: {
          exclude: ["content-collections"],
        },
        resolve: {
          alias: {
            "content-collections": directory,
          },
        },
      };

      if ((config.server?.fs?.allow || []).length > 0) {
        // required for Svelte Kit
        configPatch.server = {
          fs: {
            allow: [directory],
          },
        };
      }

      return configPatch;
    },

    async configResolved(config: ResolvedConfig) {
      // the public isEnabled option is typed with UserConfig,
      // but has always received the resolved config
      if (!isEnabled(config as unknown as UserConfig)) {
        return;
      }
      // configResolved is called with `this: void`,
      // so we have to use the logger of the resolved config
      logger = createViteLogger(config.logger);

      let configPath = resolveConfigPath(config.root, pluginOptions.configPath);
      logger.info(
        `Starting content-collections with config ${path.relative(process.cwd(), configPath)}`,
      );

      builder = await createBuilder(configPath);
      configureLogging(builder, { logger });

      return;
    },

    async buildStart() {
      if (!shouldRun(this.environment?.name)) {
        return;
      }

      logger.info("Start initial build");
      await builder.build();
      return;
    },

    async configureServer(server) {
      if (!builder) {
        return;
      }

      logger.info("Start watching");

      // The peer dependency allows older versions of @content-collections/core,
      // which do not expose watchPaths. Fall back to the builder's own watcher.
      if (typeof builder.watchPaths !== "function") {
        watcherSubscription = await builder.watch();
        return;
      }

      const addedPaths = new Set<string>();

      const watchCollectionPaths = () => {
        const paths = builder.watchPaths().filter((watchPath) => {
          const relativePath = path.relative(server.config.root, watchPath);
          const insideRoot =
            !relativePath.startsWith("..") && !path.isAbsolute(relativePath);

          return !insideRoot && !addedPaths.has(watchPath);
        });

        if (paths.length > 0) {
          paths.forEach((watchPath) => addedPaths.add(watchPath));
          server.watcher.add(paths);
        }
      };

      watchCollectionPaths();

      const sync = (modification: Modification) => async (filePath: string) => {
        try {
          if (await builder.sync(modification, filePath)) {
            watchCollectionPaths();
          }
        } catch (error) {
          logger.error(`failed to sync ${filePath}: ${error}`);
        }
      };

      server.watcher.on("add", sync("create"));
      server.watcher.on("change", sync("update"));
      server.watcher.on("unlink", sync("delete"));
    },

    async closeBundle() {
      // only set by the fallback for older versions of @content-collections/core
      const subscription = watcherSubscription;
      watcherSubscription = undefined;
      await subscription?.unsubscribe();
    },
  };
}
