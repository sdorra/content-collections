import { Builder } from "@content-collections/core";
import path from "node:path";
import { isUnknownError, registerErrorListeners } from "./errors.js";
import { consoleLogger, type Logger } from "./logger.js";

export type { Logger } from "./logger.js";

type Options = {
  handleError?: (error: Error) => void;
  logger?: Logger;
};

const defaultOptions: Options = {
  handleError: () => {
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
  },
};

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function configureLogging(builder: Builder, options: Options = {}) {
  const { handleError, logger = consoleLogger } = {
    ...defaultOptions,
    ...options,
  };

  builder.on("builder:start", () => {
    logger.info("build started ...");
  });

  builder.on("builder:end", (event) => {
    logger.info(
      `... finished build of ${plural(event.stats.collections, "collection")} and ${plural(event.stats.documents, "document")} in ${event.endedAt - event.startedAt}ms`,
    );
  });

  builder.on("watcher:config-changed", () => logger.info("... config changed"));

  builder.on("watcher:file-changed", (event) => {
    const relativePath = path.relative(process.cwd(), event.filePath);
    const action = event.modification === "delete" ? "deleted" : "changed";
    logger.info(`... file ${relativePath} ${action}`);
  });

  builder.on("transformer:document-skipped", (event) => {
    const relativePath = path.relative(process.cwd(), event.filePath);
    logger.info(`... document ${relativePath} skipped due to ${event.reason}`);
  });

  registerErrorListeners(builder, logger);

  builder.on("_error", ({ _event, error }) => {
    if (isUnknownError(_event)) {
      logger.error(`... error ${error.message}`);
    }
    handleError?.(error);
  });
}
