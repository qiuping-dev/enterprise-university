import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const appPagesDir = path.join(projectRoot, "src", "pages");
const localeDir = path.join(projectRoot, "src", "i18n", "resources");
const targetLocales = ["zh-CN", "en-US", "ms-MY"];

const BLACKLIST_FILES = new Set([
  "TacEliteApp.tsx",
]);

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(abs, files);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(abs);
    }
  }
  return files;
}

function mergeObjects(target, source) {
  const next = { ...target };
  Object.entries(source).forEach(([k, v]) => {
    if (
      v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      next[k] &&
      typeof next[k] === "object" &&
      !Array.isArray(next[k])
    ) {
      next[k] = mergeObjects(next[k], v);
      return;
    }
    next[k] = v;
  });
  return next;
}

function flatten(obj, prefix = "", output = []) {
  if (Array.isArray(obj)) {
    obj.forEach((item, index) => flatten(item, `${prefix}[${index}]`, output));
    return output;
  }
  if (obj && typeof obj === "object") {
    Object.entries(obj).forEach(([k, v]) => {
      const next = prefix ? `${prefix}.${k}` : k;
      flatten(v, next, output);
    });
    return output;
  }
  output.push(prefix);
  return output;
}

function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
}

function findChineseHardcode(content) {
  const source = stripComments(content);
  const pattern = /(['"`])(?:\\.|(?!\1)[^\\])*\p{Script=Han}(?:\\.|(?!\1)[^\\])*\1/gu;
  const hits = [];
  let match;
  while ((match = pattern.exec(source))) {
    const raw = match[0];
    const start = match.index;
    const slice = source.slice(Math.max(0, start - 20), start + raw.length + 20);
    if (/t\s*\(\s*$/.test(slice)) {
      continue;
    }
    hits.push(raw);
  }
  return hits;
}

function parseLocaleModule(filePath) {
  let source = fs.readFileSync(filePath, "utf8");
  source = source
    .replace(/^import\s+type[^\n]*\n/gm, "")
    .replace(/^import[^\n]*\n/gm, "")
    .replace(/export const \w+:\s*LocaleResourceMap\s*=\s*/, "return ")
    .replace(/export const \w+\s*=\s*/, "return ");
  const fn = new Function(source);
  return fn();
}

async function main() {
  const strictMode = process.argv.includes("--strict");
  const localeMessages = {
    "zh-CN": {},
    "en-US": {},
    "ms-MY": {},
  };
  const localeFiles = fs
    .readdirSync(localeDir)
    .filter((name) => name.endsWith(".ts") && name !== "types.ts");
  localeFiles.forEach((fileName) => {
    const parsed = parseLocaleModule(path.join(localeDir, fileName));
    targetLocales.forEach((locale) => {
      localeMessages[locale] = mergeObjects(localeMessages[locale], parsed[locale] ?? {});
    });
  });

  const allKeys = Object.fromEntries(
    targetLocales.map((locale) => [locale, new Set(flatten(localeMessages[locale]))]),
  );

  const missing = [];
  const baseKeys = [...allKeys["zh-CN"]];
  baseKeys.forEach((key) => {
    targetLocales.forEach((locale) => {
      if (!allKeys[locale].has(key)) {
        missing.push(`${locale} missing: ${key}`);
      }
    });
  });

  const pageFiles = walk(appPagesDir).filter((abs) => !BLACKLIST_FILES.has(path.basename(abs)));
  const hardcoded = [];
  pageFiles.forEach((file) => {
    const content = fs.readFileSync(file, "utf8");
    const matches = findChineseHardcode(content);
    if (matches.length > 0) {
      hardcoded.push({
        file: path.relative(projectRoot, file),
        examples: matches.slice(0, 5),
        total: matches.length,
      });
    }
  });

  let hasError = false;
  if (missing.length > 0) {
    hasError = true;
    console.error("\n[i18n-audit] Missing locale keys:");
    missing.forEach((item) => console.error(`- ${item}`));
  }

  if (hardcoded.length > 0) {
    hasError = true;
    console.error("\n[i18n-audit] Chinese hardcoded strings detected:");
    hardcoded.forEach((item) => {
      console.error(`- ${item.file} (${item.total})`);
      item.examples.forEach((example) => console.error(`  • ${example}`));
    });
  }

  if (!hasError) {
    console.log("[i18n-audit] Passed.");
  } else {
    console.warn(
      strictMode
        ? "[i18n-audit] Failed in strict mode."
        : "[i18n-audit] Completed with warnings. Use --strict to fail CI.",
    );
    if (strictMode) {
      process.exitCode = 1;
    }
  }
}

void main();
