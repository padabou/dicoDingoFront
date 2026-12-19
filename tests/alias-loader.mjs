import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function existingFile(base) {
  const candidates = [base, `${base}.js`, `${base}.jsx`, path.join(base, "index.js")];
  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const mapped = existingFile(path.join(root, specifier.slice(2)));
    if (mapped) {
      return { url: pathToFileURL(mapped).href, shortCircuit: true };
    }
  }

  if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL) {
    const parentDir = path.dirname(fileURLToPath(context.parentURL));
    const mapped = existingFile(path.resolve(parentDir, specifier));
    if (mapped && !fs.existsSync(path.resolve(parentDir, specifier))) {
      return { url: pathToFileURL(mapped).href, shortCircuit: true };
    }
  }

  return nextResolve(specifier, context);
}
