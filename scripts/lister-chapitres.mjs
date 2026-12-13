#!/usr/bin/env node
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Find the chapter folders of the repository.
// A chapter is a folder that:
//   1. starts with a01-, b01-, c01-... (two digits);
//   2. contains a package.json.
// The CI uses the JSON list to build a job matrix.
const root = resolve(
  process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..'),
);

const chapterPattern = /^[abc]\d{2}-/i;

const chapters = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .filter((name) => chapterPattern.test(name))
  .filter((name) => existsSync(join(root, name, 'package.json')))
  .sort();

// Intentionally minimal output: the workflow puts it in GITHUB_OUTPUT.
process.stdout.write(JSON.stringify(chapters));
