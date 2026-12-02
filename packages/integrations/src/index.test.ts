import type { Builder } from "@content-collections/core";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { configureLogging } from "./index.js";

// The listeners only need the payload of each event, so a fake builder
// that records them is enough to emit events by name.
function createFakeBuilder() {
  const listeners = new Map<string, (event: any) => void>();
  const builder = {
    on: (name: string, listener: (event: any) => void) => {
      listeners.set(name, listener);
    },
  } as unknown as Builder;

  const emit = (name: string, event: unknown = {}) => {
    const listener = listeners.get(name);
    if (!listener) {
      throw new Error(`no listener registered for ${name}`);
    }
    listener(event);
  };

  return { builder, emit };
}

function createLogger() {
  return { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

describe("configureLogging", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("formats build messages as single strings", () => {
    const { builder, emit } = createFakeBuilder();
    const logger = createLogger();
    configureLogging(builder, { logger });

    emit("builder:start");
    emit("builder:end", {
      stats: { collections: 1, documents: 2 },
      startedAt: 100,
      endedAt: 142,
    });

    expect(logger.info.mock.calls).toEqual([
      ["build started ..."],
      ["... finished build of 1 collection and 2 documents in 42ms"],
    ]);
  });

  it("reports changed and deleted files relative to the working directory", () => {
    const { builder, emit } = createFakeBuilder();
    const logger = createLogger();
    configureLogging(builder, { logger });

    const filePath = path.join(process.cwd(), "content", "post.md");
    const relativePath = path.join("content", "post.md");
    emit("watcher:file-changed", { filePath, modification: "update" });
    emit("watcher:file-changed", { filePath, modification: "delete" });

    expect(logger.info.mock.calls).toEqual([
      [`... file ${relativePath} changed`],
      [`... file ${relativePath} deleted`],
    ]);
  });

  it("logs problems with the matching level", () => {
    const { builder, emit } = createFakeBuilder();
    const logger = createLogger();
    configureLogging(builder, { logger, handleError: () => {} });

    emit("transformer:singleton-warning", { collection: { name: "about" } });
    emit("collector:parse-error", {
      filePath: "content/broken.md",
      error: new Error("unexpected token"),
    });
    emit("transformer:validation-error", {
      collection: { directory: "content" },
      file: { path: "post.md" },
      error: new Error("title is required"),
    });

    expect(logger.warn).toHaveBeenCalledWith(
      'Singleton collection "about" matched no documents. Export will be undefined.',
    );
    expect(logger.error.mock.calls).toEqual([
      [`Failed to parse file ${path.join("content/broken.md")}:\nunexpected token`],
      [`Validation failed on ${path.join("content", "post.md")}:\ntitle is required`],
    ]);
  });

  // Errors with their own listener must not be logged a second time.
  it("logs only unknown errors on _error, but hands every error over", () => {
    const { builder, emit } = createFakeBuilder();
    const logger = createLogger();
    const handleError = vi.fn();
    configureLogging(builder, { logger, handleError });

    const known = new Error("invalid");
    const unknown = new Error("boom");
    emit("_error", { _event: "transformer:validation-error", error: known });
    emit("_error", { _event: "transformer:result-error", error: unknown });

    expect(logger.error.mock.calls).toEqual([["... error boom"]]);
    expect(handleError.mock.calls).toEqual([[known], [unknown]]);
  });

  // Passing only a logger must not drop the default error handling,
  // which fails production builds.
  it("keeps the default error handling when only a logger is passed", () => {
    vi.stubEnv("NODE_ENV", "production");
    const exit = vi
      .spyOn(process, "exit")
      .mockImplementation((() => undefined) as never);
    const { builder, emit } = createFakeBuilder();
    configureLogging(builder, { logger: createLogger() });

    emit("_error", { _event: "transformer:result-error", error: new Error() });

    expect(exit).toHaveBeenCalledWith(1);
  });

  it("logs to the console by default", () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const { builder, emit } = createFakeBuilder();
    configureLogging(builder);

    emit("builder:start");

    expect(log).toHaveBeenCalledWith("build started ...");
  });
});
