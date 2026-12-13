import { randomUUID } from "node:crypto";
import serializeJs from "serialize-javascript";
import * as z from "zod/mini";
import { importSchema, isImport, type Import } from "./import";

const literalSchema = z.union([
  // json
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  // serializable-javascript
  z.undefined(),
  z.date(),
  z.map(z.unknown(), z.unknown()),
  z.set(z.unknown()),
  z.bigint(),

  // imports
  importSchema,
]);

type Literal = z.infer<typeof literalSchema>;

type SchemaType =
  | Literal
  | { [key: string]: SchemaType }
  | ReadonlyArray<SchemaType>;

const schema: z.ZodMiniType<SchemaType> = z.lazy(() =>
  z.union([literalSchema, z.array(schema), z.record(z.string(), schema)]),
);

export type NotSerializableError =
  `The return type of the transform function must be an object serializable object.
See https://www.content-collections.dev/docs/serialization for more information.

The following type is not valid:`;

export const extension = "js";

export const serializableSchema = z.record(z.string(), schema);

export type Serializable = z.infer<typeof serializableSchema>;

function createImport(imp: Import<unknown>, variableName: string): string {
  const variableDeclaration = imp.name
    ? `{ ${imp.name} as ${variableName} }`
    : variableName;

  // the path must be written as string literal, otherwise a path with quotes
  // would be able to break out of the import statement
  return `import ${variableDeclaration} from ${JSON.stringify(imp.path)};\n`;
}

export function serialize(value: unknown): string {
  let serializedValue = "";
  let counter = 0;

  // Imports are replaced with a placeholder, which is replaced with the name
  // of the imported variable after the serialization. The placeholder is random
  // for each call, to ensure that content is never able to contain it.
  // Otherwise content would be able to turn a string into code.
  const placeholder = `__cc_import_${randomUUID()}_`;

  function handleImports(item: any, parent?: any, key?: string | number) {
    if (!item || typeof item !== "object") {
      return;
    }

    if (isImport(item)) {
      counter++;
      serializedValue += createImport(item, `__v_${counter}`);
      if (parent !== undefined && key !== undefined) {
        parent[key] = `${placeholder}${counter}`;
      }
      return;
    }

    if (Array.isArray(item)) {
      item.forEach((entry, index) => handleImports(entry, item, index));
      return;
    }

    Object.entries(item).forEach(([entryKey, entryValue]) => {
      handleImports(entryValue, item, entryKey);
    });
  }

  handleImports(value);

  serializedValue += "\n";

  const js = serializeJs(value, {
    space: 2,
    unsafe: true,
    ignoreFunction: true,
  }).replace(new RegExp(`"${placeholder}(\\d+)"`, "g"), (_, index) => {
    return `__v_${index}`;
  });

  serializedValue += "export default " + js;

  return serializedValue;
}
