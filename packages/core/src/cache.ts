import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createDefaultImport, createNamedImport, isImport } from "./import";

type Options = {
  key: string;
};

export type CacheFn = <TInput, TOutput>(
  input: TInput,
  compute: (input: TInput) => Promise<TOutput> | TOutput,
  options?: Options,
) => Promise<TOutput>;

// Must be changed whenever the format of the cache files changes,
// to ensure that files which are written in another format are never read.
const formatVersion = "2";

type ImportLocation = Array<string>;

type CacheEntry = {
  value: unknown;
  // The marker of an import does not survive the serialization to json,
  // so the locations of the imports are stored next to the value.
  // The value itself is never able to declare an import, which ensures that
  // cached content can not turn into an import.
  imports: Array<ImportLocation>;
};

function findImports(
  value: unknown,
  location: ImportLocation = [],
): Array<ImportLocation> {
  if (isImport(value)) {
    return [location];
  }

  if (typeof value !== "object" || value === null) {
    return [];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    findImports(child, [...location, key]),
  );
}

function serializeEntry(value: unknown): string {
  const entry: CacheEntry = { value, imports: findImports(value) };
  return JSON.stringify(entry);
}

function restoreImport(imp: { path: string; name?: string }) {
  return imp.name === undefined
    ? createDefaultImport(imp.path)
    : createNamedImport(imp.name, imp.path);
}

// returns any, because the type of the value is defined by the caller of the cache
function deserializeEntry(content: string): any {
  const entry: CacheEntry = JSON.parse(content);

  for (const location of entry.imports) {
    // an import with an empty location is the value itself,
    // in this case the entry is the parent of the import
    let parent: any = entry;
    let key = "value";
    for (const next of location) {
      parent = parent[key];
      key = next;
    }
    parent[key] = restoreImport(parent[key]);
  }

  return entry.value;
}

function createKey(config: string, input: unknown, key: string): string {
  return (
    createHash("sha256")
      .update(formatVersion)
      // we add the config hash to the input hash to ensure that the cache is
      // invalidated when the config changes
      .update(config)
      .update(JSON.stringify(input))
      .update(key)
      .digest("hex")
  );
}

// @visibleForTesting
export async function createCacheDirectory(cacheDirectory: string) {
  if (!existsSync(cacheDirectory)) {
    await mkdir(cacheDirectory, { recursive: true });
  }
}

// @visibleForTesting
export function fileName(input: string): string {
  const readable = input.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  const hash = createHash("sha1").update(input).digest("hex").slice(0, 12);

  return `${readable.slice(0, 24)}_${hash}`.replace(/^_([a-f0-9]{12})$/, "$1");
}

type Mapping = {
  [collection: string]: {
    [file: string]: string[];
  };
};

async function readMapping(mappingPath: string): Promise<Mapping> {
  if (existsSync(mappingPath)) {
    try {
      return JSON.parse(await readFile(mappingPath, "utf-8"));
    } catch (e) {
      console.error(
        "Failed to parse the cache mapping. We will recreate the cache.",
      );
    }
  }
  return {};
}

export async function createCacheManager(
  cacheDirectory: string,
  configChecksum: string,
) {
  await createCacheDirectory(cacheDirectory);

  const mappingPath = join(cacheDirectory, "mapping.json");

  const mapping = await readMapping(mappingPath);

  async function flush() {
    await writeFile(mappingPath, JSON.stringify(mapping));
  }

  function cache(collection: string, file: string) {
    const directory = join(
      cacheDirectory,
      fileName(collection),
      fileName(file),
    );

    let collectionMapping = mapping[collection];
    if (!collectionMapping) {
      collectionMapping = {};
      mapping[collection] = collectionMapping;
    }

    let fileMapping = collectionMapping[file];
    if (!fileMapping) {
      fileMapping = [];
      collectionMapping[file] = fileMapping;
    }

    let newFileMapping: string[] = [];

    const cacheFn: CacheFn = async (input, fn, options) => {
      const key = createKey(configChecksum, input, options?.key || "");

      newFileMapping.push(key);

      const filePath = join(directory, `${key}.cache`);

      if (fileMapping?.includes(key) || newFileMapping.includes(key)) {
        if (existsSync(filePath)) {
          try {
            return deserializeEntry(await readFile(filePath, "utf-8"));
          } catch (e) {
            console.error(
              "Failed to parse the cache file. We will recompute the value.",
            );
          }
        }
      }

      const output = await fn(input);
      if (!existsSync(directory)) {
        await mkdir(directory, { recursive: true });
      }

      await writeFile(filePath, serializeEntry(output));

      return output;
    };

    const tidyUp = async () => {
      const filesToDelete =
        fileMapping?.filter((key) => !newFileMapping.includes(key)) || [];

      for (const key of filesToDelete) {
        const filePath = join(directory, `${key}.cache`);
        if (existsSync(filePath)) {
          await unlink(filePath);
        }
      }

      if (collectionMapping) {
        collectionMapping[file] = newFileMapping;
      }
    };

    return {
      cacheFn,
      tidyUp,
    };
  }
  return {
    cache,
    flush,
  };
}

export type CacheManager = Awaited<ReturnType<typeof createCacheManager>>;
export type Cache = ReturnType<CacheManager["cache"]>;
