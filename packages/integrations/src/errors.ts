import { Builder } from "@content-collections/core";
import path from "node:path";
import type { Logger } from "./logger.js";

const handledErrors = ["transformer:validation-error", "collector:parse-error"];

export function isUnknownError(event: string) {
  return !handledErrors.includes(event);
}

export function registerErrorListeners(builder: Builder, logger: Logger) {
  builder.on("transformer:singleton-warning", (event) => {
    logger.warn(
      `Singleton collection "${event.collection.name}" matched no documents. Export will be undefined.`,
    );
  });

  builder.on("transformer:validation-error", (event) => {
    const location =
      "filePath" in (event.collection as any)
        ? (event.collection as any).filePath
        : path.join((event.collection as any).directory, event.file.path);
    logger.error(`Validation failed on ${location}:\n${event.error.message}`);
  });

  builder.on("collector:parse-error", (event) => {
    logger.error(
      `Failed to parse file ${path.join(event.filePath)}:\n${event.error.message}`,
    );
  });
}
