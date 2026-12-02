import { EventEmitter } from "node:events";
import path from "node:path";
import type { ResolvedConfig, ViteDevServer } from "vite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { configureLogging } from "@content-collections/integrations";
import contentCollectionsPlugin from "./index.js";

const mocks = vi.hoisted(() => ({
  createBuilder: vi.fn(),
  on: vi.fn(),
  sync: vi.fn(),
  unsubscribe: vi.fn(),
  watch: vi.fn(),
  watchPaths: vi.fn(),
}));

vi.mock("@content-collections/core", () => ({
  createBuilder: mocks.createBuilder,
}));

vi.mock("@content-collections/integrations", () => ({
  configureLogging: vi.fn(),
}));

const root = path.resolve("/project/app");
const shared = path.resolve("/project/shared");
const moved = path.resolve("/project/moved");
const configPath = path.join(root, "content-collections.ts");

// The plugin only uses the root, the logger and the watcher of the server.
// A fake watcher records exactly what the plugin adds, on every platform.
async function startDevServer() {
  const watcher = Object.assign(new EventEmitter(), { add: vi.fn() });
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const config = { root, logger };

  const plugin = contentCollectionsPlugin();
  await (plugin.configResolved as (config: ResolvedConfig) => unknown)(
    config as unknown as ResolvedConfig,
  );
  await (plugin.configureServer as (server: ViteDevServer) => unknown)({
    config,
    watcher,
  } as unknown as ViteDevServer);

  return { plugin, watcher, logger };
}

describe("contentCollectionsPlugin", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.sync.mockResolvedValue(false);
    mocks.unsubscribe.mockResolvedValue(undefined);
    mocks.watch.mockResolvedValue({ unsubscribe: mocks.unsubscribe });
    mocks.watchPaths.mockReturnValue([root, shared]);
    mocks.createBuilder.mockResolvedValue({
      on: mocks.on,
      sync: mocks.sync,
      watchPaths: mocks.watchPaths,
    });
  });

  it("syncs files reported by the Vite watcher", async () => {
    const { watcher } = await startDevServer();
    const filePath = path.join(root, "posts", "post.md");

    watcher.emit("add", filePath);
    watcher.emit("change", filePath);
    watcher.emit("unlink", filePath);

    expect(mocks.sync.mock.calls).toEqual([
      ["create", filePath],
      ["update", filePath],
      ["delete", filePath],
    ]);
  });

  // Vite already watches its root, and adding a watched path again makes it
  // report new files twice.
  it("watches collection paths outside the Vite root once, also after a change", async () => {
    const { watcher } = await startDevServer();

    expect(watcher.add.mock.calls).toEqual([[[shared]]]);

    mocks.watchPaths.mockReturnValue([root, shared, moved]);
    mocks.sync.mockResolvedValue(true);
    watcher.emit("change", configPath);
    watcher.emit("change", configPath);

    await vi.waitFor(() => {
      expect(mocks.watchPaths).toHaveBeenCalledTimes(3);
    });
    expect(watcher.add.mock.calls).toEqual([[[shared]], [[moved]]]);
  });

  // The peer dependency allows older versions of @content-collections/core
  // without watchPaths, those must still be watched by the builder itself.
  it("falls back to the builder watcher if watchPaths is not available", async () => {
    mocks.createBuilder.mockResolvedValue({
      on: mocks.on,
      sync: mocks.sync,
      watch: mocks.watch,
    });

    const { plugin, watcher } = await startDevServer();

    expect(mocks.watch).toHaveBeenCalledOnce();
    expect(watcher.add).not.toHaveBeenCalled();
    expect(watcher.listenerCount("change")).toBe(0);

    await (plugin.closeBundle as () => unknown)();
    expect(mocks.unsubscribe).toHaveBeenCalledOnce();
  });

  it("logs through the Vite logger, also for the shared logging setup", async () => {
    const { logger } = await startDevServer();

    expect(logger.info).toHaveBeenCalledWith(
      `[content-collections] Starting content-collections with config ${path.relative(process.cwd(), configPath)}`,
    );

    const options = vi.mocked(configureLogging).mock.calls[0]?.[1];
    options?.logger?.warn("careful");
    options?.logger?.error("broken");

    expect(logger.warn).toHaveBeenCalledWith("[content-collections] careful");
    expect(logger.error).toHaveBeenCalledWith("[content-collections] broken");
  });

  it("reports failed syncs through the Vite logger", async () => {
    mocks.sync.mockRejectedValue(new Error("boom"));
    const { watcher, logger } = await startDevServer();
    const filePath = path.join(root, "posts", "post.md");

    watcher.emit("change", filePath);
    await vi.waitFor(() =>
      expect(logger.error).toHaveBeenCalledWith(
        `[content-collections] failed to sync ${filePath}: Error: boom`,
      ),
    );
  });
});
