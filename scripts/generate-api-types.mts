import { writeFile } from "node:fs/promises";

import openapiTS, { astToString } from "openapi-typescript";
import ts from "typescript";

const schemaUrl = new URL("http://localhost:8000/api/schema/");
const outputPath = new URL("../src/lib/api/schema.d.ts", import.meta.url);

const blobType = ts.factory.createTypeReferenceNode("Blob");
const nullType = ts.factory.createLiteralTypeNode(ts.factory.createNull());

const ast = await openapiTS(schemaUrl, {
  transform(schemaObject) {
    if (schemaObject.format !== "binary") {
      return undefined;
    }

    return schemaObject.nullable
      ? ts.factory.createUnionTypeNode([blobType, nullType])
      : blobType;
  },
});

await writeFile(outputPath, astToString(ast));
