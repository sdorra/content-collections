import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createContentCollectionPlugin } from "./index.js";

const mocks = vi.hoisted(() => ({
  createBuilder: vi.fn(),
  build: vi.fn(),
  watch: vi.fn(),
}));

vi.mock("@content-collections/core", () => ({
  createBuilder: mocks.createBuilder,
}));

vi.mock("@content-collections/integrations", () => ({
  configureLogging: vi.fn(),
}));

const defaults = { defaultConfig: {} };
const argv = process.argv;

// The plugin reads the command when it is created and initializes each config
// path only once per process, so every test creates one with its own path.
let plugins = 0;
function createPlugin(...args: string[]) {
  process.argv = [...argv.slice(0, 2), ...args];
  return createContentCollectionPlugin({
    configPath: `config-${plugins++}.ts`,
  });
}

describe("createContentCollectionPlugin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "development");
    vi.spyOn(console, "log").mockImplementation(() => {});
    mocks.createBuilder.mockResolvedValue({
      build: mocks.build,
      watch: mocks.watch,
    });
  });

  afterEach(() => {
    process.argv = argv;
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("should build and watch in the phase of the dev server", async () => {
    const config = createPlugin()(() => ({}));

    await config("phase-development-server", defaults);

    expect(mocks.build).toHaveBeenCalledTimes(1);
    expect(mocks.watch).toHaveBeenCalledTimes(1);
  });

  it("should not build or watch in other phases without a command", async () => {
    const nextConfig = vi.fn(() => ({ reactStrictMode: true }));
    const config = createPlugin()(nextConfig);

    const result = await config("phase-production-build", defaults);

    expect(mocks.createBuilder).not.toHaveBeenCalled();
    expect(nextConfig).toHaveBeenCalledWith("phase-production-build", defaults);
    expect(result).toEqual({ reactStrictMode: true });
  });

  it("should start in the phase of the dev server after a skipped phase", async () => {
    const config = createPlugin()(() => ({}));

    await config("phase-production-build", defaults);
    await config("phase-development-server", defaults);

    expect(mocks.build).toHaveBeenCalledTimes(1);
    expect(mocks.watch).toHaveBeenCalledTimes(1);
  });

  it("should build and watch for a config object, which has no phase", async () => {
    const result = await createPlugin()({ reactStrictMode: true });

    expect(mocks.build).toHaveBeenCalledTimes(1);
    expect(mocks.watch).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ reactStrictMode: true });
  });

  it.each(["build", "typegen"])(
    "should build without watching for next %s",
    async (command) => {
      const config = createPlugin(command)(() => ({}));

      await config("phase-production-build", defaults);

      expect(mocks.build).toHaveBeenCalledTimes(1);
      expect(mocks.watch).not.toHaveBeenCalled();
    },
  );
});
