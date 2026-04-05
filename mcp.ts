#!/usr/bin/env bun
/**
 * MCP entry from repo root so clients can run:
 *   bun run mcp.ts
 * even when cwd is not this directory (uses import.meta.url).
 */
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
process.chdir(root);

await import("./src/mcp/index.ts");
