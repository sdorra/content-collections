import { loadTsConfig, match, tsconfigPathsToRegExp } from "bundle-require";
import { type Plugin, build } from "esbuild";
import { dirname, join } from "node:path";
import { fileURLToPath } from 'node:url';

// the code to handle externals is mostly the one which is used by the awesome tsup project
// https://github.com/egoist/tsup

function safeLoadTsConfig(directory?: string) {
  try {
    return directory ? loadTsConfig(directory) : loadTsConfig();
  } catch {
    // the tsconfig could extend a file which does not exist yet,
    // e.g. SvelteKit 3 extends "$app/tsconfig" which is created by "svelte-kit sync".
    // The paths are only used to detect aliases, so we can continue without them.
    return null;
  }
}

function tsconfigResolvePaths(configPath: string) {
  let tsconfig = safeLoadTsConfig(dirname(configPath));
  if (!tsconfig) {
    tsconfig = safeLoadTsConfig();
  }
  return tsconfig?.data?.compilerOptions?.paths || {};
}

const NON_NODE_MODULE_RE = /^[A-Z]:[/\\]|^\.{0,2}\/|^\.{1,2}$/;

function isCoreImport(path: string, kind: string) {
  return path === "@content-collections/core" && kind === "import-statement";
}

function resolveDirname() {
  const filename = fileURLToPath(import.meta.url);
  return dirname(filename);

}

function isInternalTest() {
  return process.env.CC_TEST_INDICATOR === "__yes";
}

function createExternalsPlugin(configPath: string): Plugin {
  const resolvedPaths = tsconfigResolvePaths(configPath);
  const resolvePatterns = tsconfigPathsToRegExp(resolvedPaths);

  const currentDir = resolveDirname();

  return {
    name: "external-packages",
    setup: (build) => {
      build.onResolve({ filter: /.*/ }, ({ path, kind }) => {
        if (isInternalTest() && isCoreImport(path, kind)) {
          return { path: join(currentDir, "index.ts"), external: true };
        }

        if (match(path, resolvePatterns)) {
          if (kind === "dynamic-import") {
            return { path, external: true };
          }
          return;
        }

        if (!NON_NODE_MODULE_RE.test(path)) {
          return {
            path: path,
            external: true,
          };
        }
      });
    },
  };
}

export async function compile(configurationPath: string, outfile: string) {
  const result = await build({
    entryPoints: [configurationPath],
    packages: "external",
    bundle: true,
    platform: "node",
    format: "esm",
    plugins: [createExternalsPlugin(configurationPath)],
    outfile,
    metafile: true,
    write: false,
  });

  const [output] = result.outputFiles;
  if (!output) {
    throw new Error(`esbuild produced no output for ${configurationPath}`);
  }

  return {
    code: output.text,
    inputPaths: Object.keys(result.metafile.inputs),
  };
}
