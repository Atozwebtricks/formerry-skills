#!/usr/bin/env node
// Build a standalone Markdown guide for agents that cannot install the skill.
// Usage: node scripts/build.mjs > dist/setup.md
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const base = resolve(dirname(fileURLToPath(import.meta.url)), "../skills/formerry-setup");
const body = readFileSync(join(base, "SKILL.md"), "utf8").replace(/^---\n[\s\S]*?\n---\n\n?/, "");
const order = ["html", "javascript", "astro", "react", "nextjs", "vue", "nuxt", "sveltekit", "server", "troubleshooting"];
const files = readdirSync(join(base, "references")).map((f) => f.replace(/\.md$/, ""));
const missing = files.filter((f) => !order.includes(f));
if (missing.length) throw new Error("Add to the build order: " + missing.join(", "));
// Inside one file, links to references become links to the sections below.
const anchor = (text) => "#" + text.toLowerCase().replace(/[^a-z0-9 -]/g, "").trim().replace(/ +/g, "-");
const titles = Object.fromEntries(order.map((f) => [f, /^# (.+)$/m.exec(readFileSync(join(base, "references", f + ".md"), "utf8"))[1]]));
const link = (text) => text.replace(/\]\((?:\.\.\/)?(?:references\/)?([a-z]+)\.md\)/g, (_, f) => `](${anchor(titles[f])})`);
const sections = order.map((f) => link(readFileSync(join(base, "references", f + ".md"), "utf8")).replace(/^# /m, "## "));
process.stdout.write([
  "<!-- Built from the formerry-setup skill by scripts/build.mjs. Edit the skill, not this file. -->",
  link(body).trim(), "---", "# Reference", ...sections,
  "---", readFileSync(join(base, "LICENSE.txt"), "utf8").trim(),
].join("\n\n").trim() + "\n");
