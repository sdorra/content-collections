/**
 * The logger used by configureLogging. Each method receives one complete,
 * already formatted message. The Vite logger fits this shape.
 */
export type Logger = {
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
};

export const consoleLogger: Logger = {
  info: (message) => console.log(message),
  warn: (message) => console.log(message),
  error: (message) => console.log(message),
};
