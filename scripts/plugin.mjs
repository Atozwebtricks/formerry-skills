#!/usr/bin/env node
// Copies the skills and license into the Claude Code plugin folder, which the directory
// accepts on its own. plugins/formerry/skills is generated: edit skills/ and run npm run build.
import { cpSync, rmSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const plugin = join(root, "plugins", "formerry");
rmSync(join(plugin, "skills"), { recursive: true, force: true });
cpSync(join(root, "skills"), join(plugin, "skills"), { recursive: true });
cpSync(join(root, "LICENSE"), join(plugin, "LICENSE"));
