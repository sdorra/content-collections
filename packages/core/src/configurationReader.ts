import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { AnyContent, Hooks } from "./config";
import { compile } from "./esbuild";
import { deprecated } from "./features";

export type ErrorType = "Read" | "Compile";

export class ConfigurationError extends Error {
  type: ErrorType;
  constructor(type: ErrorType, message: string) {
    super(message);
    this.type = type;
  }
}

export type InternalConfiguration = {
  collections: Array<AnyContent>;
  path: string;
  inputPaths: Array<string>;
  checksum: string;
  hooks: Hooks;
  generateTypes?: boolean;
};

export type Options = {
  configName: string;
  cacheDir?: string;
};

export const defaultConfigName = "content-collection-config.mjs";

function resolveCacheDir(config: string, options: Options) {
  if (options.cacheDir) {
    return options.cacheDir;
  }
  return path.join(path.dirname(config), ".content-collections", "cache");
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// removes compiled configurations of previous revisions,
// including the legacy file without checksum
async function removeStaleConfigurations(
  cacheDir: string,
  basename: string,
  extension: string,
  currentFile: string,
) {
  const pattern = new RegExp(
    `^${escapeRegExp(basename)}(\\.[0-9a-f]{64})?${escapeRegExp(extension)}$`,
  );

  try {
    const files = await fs.readdir(cacheDir);
    await Promise.all(
      files
        .filter((file) => pattern.test(file))
        .map((file) => path.join(cacheDir, file))
        .filter((file) => file !== currentFile)
        // another process could have removed the file already
        .map((file) => fs.rm(file, { force: true })),
    );
  } catch {
    // stale files are harmless, a failed cleanup must not break the build
  }
}

// errorHandler does not make sense here:
// because if the configuration is invalid, the program should exit

export function createConfigurationReader() {
  return async (
    configurationPath: string,
    options: Options = {
      configName: defaultConfigName,
    },
  ): Promise<InternalConfiguration> => {
    if (!existsSync(configurationPath)) {
      throw new ConfigurationError(
        "Read",
        `configuration file ${configurationPath} does not exist`,
      );
    }

    const cacheDir = resolveCacheDir(configurationPath, options);
    await fs.mkdir(cacheDir, { recursive: true });

    const outfile = path.join(cacheDir, options.configName);
    const extension = path.extname(outfile);
    const basename = path.basename(outfile, extension);

    try {
      // esbuild resolves relative paths against outfile, so the compiled code
      // must be written to the same directory
      const { code, inputPaths } = await compile(configurationPath, outfile);

      const hash = createHash("sha256");
      hash.update(code);
      const checksum = hash.digest("hex");

      // Bun caches dynamic imports by path and ignores query strings, so we
      // import a content-addressed file to ensure reloads pick up changes.
      // As a side effect, an unchanged configuration is not evaluated again.
      const importFile = path.join(
        cacheDir,
        `${basename}.${checksum}${extension}`,
      );
      await fs.writeFile(importFile, code);

      const module = await import(pathToFileURL(importFile).href);

      await removeStaleConfigurations(cacheDir, basename, extension, importFile);

      const { content, collections, hooks, ...rest } = module.default;
      if (!content && collections) {
        deprecated("collectionsConfigProperty");
      }

      return {
        ...rest,
        collections: content ?? collections ?? [],
        hooks: hooks ?? {},
        path: configurationPath,
        inputPaths: inputPaths.map((p) => path.resolve(p)),
        generateTypes: true,
        checksum,
      };
    } catch (error) {
      throw new ConfigurationError(
        "Compile",
        `configuration file ${configurationPath} is invalid: ${error}`,
      );
    }
  };
}

export type ConfigurationReader = Awaited<
  ReturnType<typeof createConfigurationReader>
>;
