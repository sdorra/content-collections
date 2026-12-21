import path from "node:path";
import { build, BuildEvents, createBuildContext } from "./build";
import {
  Options as ConfigurationOptions,
  createConfigurationReader,
  defaultConfigName,
  InternalConfiguration,
} from "./configurationReader";
import { type Emitter, createEmitter } from "./events";
import { Modification } from "./types";
import { createWatcher, resolveWatchPaths, Watcher } from "./watcher";

// TODO: get rid of namespaces at all
export type BuilderEvents = BuildEvents & {
  "builder:created": {
    createdAt: number;
    configurationPath: string;
    outputDirectory: string;
  };
  // events namespaced with watcher for backward compatibility

  // TODO: rename to document-changed
  "watcher:file-changed": {
    filePath: string;
    modification: Modification;
  };
  "watcher:config-changed": {
    filePath: string;
    modification: Modification;
  };
  "watcher:config-reload-error": {
    error: Error;
    configurationPath: string;
  };
};

type Options = ConfigurationOptions & {
  outputDir?: string;
};

function resolveOutputDir(baseDirectory: string, options: Options) {
  if (options.outputDir) {
    return options.outputDir;
  }
  return path.join(baseDirectory, ".content-collections", "generated");
}

function resolveCacheDir(baseDirectory: string, options: Options) {
  if (options.cacheDir) {
    return options.cacheDir;
  }
  return path.join(baseDirectory, ".content-collections", "cache");
}

export class ConfigurationReloadError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export async function createBuilder(
  configurationPath: string,
  options: Options = {
    configName: defaultConfigName,
  },
  emitter: Emitter = createEmitter(),
) {
  const readConfiguration = createConfigurationReader();
  const baseDirectory = path.dirname(configurationPath);

  const configuration = await readConfiguration(configurationPath, options);

  return createInternalBuilder(configuration, baseDirectory, options, emitter);
}

export async function createInternalBuilder(
  initialConfiguration: InternalConfiguration,
  baseDirectory: string,
  options: Options,
  emitter: Emitter,
) {
  const readConfiguration = createConfigurationReader();

  const configurationPath = initialConfiguration.path;
  const outputDirectory = resolveOutputDir(baseDirectory, options);
  const cacheDirectory = resolveCacheDir(baseDirectory, options);

  emitter.emit("builder:created", {
    createdAt: Date.now(),
    configurationPath,
    outputDirectory: outputDirectory,
  });

  let configuration = initialConfiguration;

  let watcher: Watcher | null = null;
  let watching = false;
  let context = await createBuildContext({
    emitter,
    baseDirectory,
    outputDirectory,
    cacheDirectory,
    configuration,
  });

  let syncQueue: Promise<unknown> = Promise.resolve();

  function sync(modification: Modification, filePath: string) {
    const task = syncQueue.then(() => handleSync(modification, filePath));
    syncQueue = task.then(
      () => undefined,
      () => undefined,
    );
    return task;
  }

  async function handleSync(modification: Modification, filePath: string) {
    if (configuration.inputPaths.includes(filePath)) {
      if (await onConfigurationChange()) {
        emitter.emit("watcher:config-changed", {
          filePath,
          modification,
        });

        await build(context);
        return true;
      }
    } else {
      if (await onFileChange(modification, filePath)) {
        emitter.emit("watcher:file-changed", {
          filePath,
          modification,
        });

        await build(context);
        return true;
      }
    }
    return false;
  }

  async function onConfigurationChange() {
    try {
      configuration = await readConfiguration(configurationPath, options);
    } catch (error) {
      emitter.emit("watcher:config-reload-error", {
        error: new ConfigurationReloadError(
          `Failed to reload configuration: ${error}`,
        ),
        configurationPath,
      });
      return false;
    }

    if (watcher) {
      const previousWatcher = watcher;
      watcher = null;
      await previousWatcher.unsubscribe();
    }

    context = await createBuildContext({
      emitter,
      baseDirectory,
      outputDirectory,
      cacheDirectory,
      configuration,
    });

    if (watching) {
      const newWatcher = await createWatcher(
        emitter,
        baseDirectory,
        configuration,
        sync,
      );

      // unsubscribe may have been called while the watcher was starting
      if (watching) {
        watcher = newWatcher;
      } else {
        await newWatcher.unsubscribe();
      }
    }

    return true;
  }

  async function onFileChange(modification: Modification, filePath: string) {
    const { synchronizer } = context;

    if (modification === "delete") {
      return synchronizer.deleted(filePath);
    } else {
      return synchronizer.changed(filePath);
    }
  }

  async function watch() {
    watching = true;
    watcher = await createWatcher(emitter, baseDirectory, configuration, sync);

    return {
      unsubscribe: async () => {
        watching = false;
        const currentWatcher = watcher;
        watcher = null;
        if (currentWatcher) {
          await currentWatcher.unsubscribe();
        }
      },
    };
  }

  return {
    build: () => build(context),
    sync,
    watch,
    watchPaths: () => resolveWatchPaths(baseDirectory, configuration),
    on: emitter.on,
  };
}

export type Builder = Awaited<ReturnType<typeof createBuilder>>;
