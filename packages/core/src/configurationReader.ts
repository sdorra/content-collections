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

    try {
      const configurationPaths = await compile(configurationPath, outfile);

      const hash = createHash("sha256");
      hash.update(await fs.readFile(outfile, "utf-8"));
      const checksum = hash.digest("hex");

      // Bun caches dynamic imports by path and ignores query strings, so import
      // a content-addressed copy to ensure configuration reloads pick up changes.
      const extension = path.extname(outfile);
      const importFile = path.join(
        cacheDir,
        `${path.basename(outfile, extension)}.${checksum}${extension}`,
      );
      await fs.copyFile(outfile, importFile);

      const module = await import(pathToFileURL(importFile).href);

      const { content, collections, hooks, ...rest } = module.default;
        if (!content && collections) {
        deprecated("collectionsConfigProperty");
      }

      return {
        ...rest,
        collections: content ?? collections ?? [],
        hooks: hooks ?? {},
        path: configurationPath,
        inputPaths: configurationPaths.map((p) => path.resolve(p)),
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
