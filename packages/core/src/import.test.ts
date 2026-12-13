import { describe, expect, it } from "vitest";
import { createNamedImport } from "./import";

describe("createNamedImport", () => {
  it.each(["greet", "$greet", "_greet2", "default", "grüße"])(
    "should accept the export name %j",
    (name) => {
      const namedImport = createNamedImport(name, "./greet");
      expect(namedImport).toMatchObject({ name, path: "./greet" });
    },
  );

  it.each([
    "",
    "2greet",
    "greet-me",
    "greet me",
    "greet\n",
    'arch as a } from "node:os"; import { greet',
  ])("should reject the invalid export name %j", (name) => {
    expect(() => createNamedImport(name, "./greet")).toThrowError(
      /not a valid export name/,
    );
  });
});
