import * as z from "zod/mini";

// Imports are marked with a symbol, because a symbol can not be created by
// parsing content (json, yaml, etc.). This ensures that only the configuration
// is able to create imports and never the content.
// We use the global symbol registry (Symbol.for), because the configuration
// could use another instance of this module than the builder.
const importMarker: unique symbol = Symbol.for(
  "@content-collections/core/import",
);

export type Import<T> = {
  [importMarker]: true;
  path: string;
  name?: string;
  __type?: T;
};

export type GetTypeOfImport<T> = T extends Import<infer U> ? U : never;

// The name of an export is written without quotes to the generated code,
// so it must be a valid identifier name (ECMAScript IdentifierName).
const identifierName = /^[$_\p{ID_Start}][$\u200c\u200d\p{ID_Continue}]*$/u;

function isExportName(name: unknown): name is string {
  return typeof name === "string" && identifierName.test(name);
}

// Only a marked object with a valid path and name is an import.
// Everything which passes this check is written as import statement to the
// generated code, so the check must stay strict.
export function isImport(value: unknown): value is Import<unknown> {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const imp = value as Import<unknown>;
  return (
    imp[importMarker] === true &&
    typeof imp.path === "string" &&
    (imp.name === undefined || isExportName(imp.name))
  );
}

export const importSchema = z.custom<Import<unknown>>(isImport);

export function createDefaultImport<T>(path: string): Import<T> {
  return {
    [importMarker]: true,
    path: path.replace(/\\/g, "/"),
  };
}

export function createNamedImport<T>(name: string, path: string): Import<T> {
  if (!isExportName(name)) {
    throw new Error(
      `Could not create import, ${JSON.stringify(name)} is not a valid export name`,
    );
  }

  return {
    [importMarker]: true,
    path: path.replace(/\\/g, "/"),
    name,
  };
}
