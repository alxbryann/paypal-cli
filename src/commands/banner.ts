import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { printBanner } from "../ui/banner";

const here = dirname(fileURLToPath(import.meta.url));
const pkgPath = resolve(here, "../../package.json");
const version = JSON.parse(readFileSync(pkgPath, "utf-8")).version as string;

await printBanner(version);
