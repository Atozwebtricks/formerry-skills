#!/usr/bin/env node
// Checks the skill against the Agent Skills specification (agentskills.io/specification, read
// 19 December 2026) and against formerry-app's own facts.
// Usage: node scripts/check.mjs [path to formerry-app]   (default ../formerry-app)
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setupPrompt } from "../prompts/setup-prompt.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const app = resolve(process.argv[2] ?? join(root, "..", "formerry-app"));
const problems = [];
const fail = (message) => problems.push(message);

for (const dir of readdirSync(join(root, "skills"))) {
  const base = join(root, "skills", dir);
  if (!statSync(base).isDirectory()) continue;
  const file = join(base, "SKILL.md");
  if (!existsSync(file)) { fail(`${dir}: missing SKILL.md`); continue; }
  const text = readFileSync(file, "utf8");
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!front) { fail(`${dir}: SKILL.md must start with YAML frontmatter`); continue; }
  const field = (key) => new RegExp(`^${key}:\\s*(.*)$`, "m").exec(front[1])?.[1]?.trim();
  if (field("license") !== "MIT" ||
      readFileSync(join(base, "LICENSE.txt"), "utf8") !== readFileSync(join(root, "LICENSE"), "utf8"))
    fail(`${dir}: include the MIT license with the installed skill`);
  const name = field("name"), description = field("description"), compatibility = field("compatibility");
  if (!name) fail(`${dir}: name is required`);
  else {
    if (name.length > 64 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail(`${dir}: name must be 1-64 lowercase letters, digits and single hyphens`);
    if (name !== dir) fail(`${dir}: name must match the directory`);
  }
  if (!description || description.length > 1024) fail(`${dir}: description must be 1-1024 characters`);
  if (compatibility !== undefined && (compatibility.length < 1 || compatibility.length > 500)) fail(`${dir}: compatibility must be 1-500 characters`);
  for (const key of front[1].split("\n").filter((l) => /^\S/.test(l)).map((l) => l.split(":")[0]))
    if (!["name", "description", "license", "compatibility", "metadata", "allowed-tools"].includes(key)) fail(`${dir}: unknown frontmatter field ${key}`);
  if (text.split("\n").length > 500) fail(`${dir}: keep SKILL.md under 500 lines`);
  // Links resolve and stay one level deep from SKILL.md.
  const files = [file, ...(existsSync(join(base, "references")) ? readdirSync(join(base, "references")).map((f) => join(base, "references", f)) : [])];
  for (const path of files) {
    for (const [, target] of readFileSync(path, "utf8").matchAll(/\]\(([^)#\s]+)\)/g)) {
      if (/^https?:/.test(target)) continue;
      if (!existsSync(resolve(dirname(path), target))) fail(`${path.slice(root.length + 1)}: broken link ${target}`);
      if (path === file && target.split("/").length > 2) fail(`${dir}: keep references one level deep (${target})`);
    }
  }
}

// Facts must match the app.
const factsFile = join(app, "apps/shared/agent-facts.json");
if (!existsSync(factsFile)) fail(`Formerry facts not found at ${factsFile}. Pass the formerry-app path.`);
else {
  const facts = JSON.parse(readFileSync(factsFile, "utf8"));
  const all = readdirSync(join(root, "skills")).flatMap((dir) => {
    const base = join(root, "skills", dir);
    const refs = existsSync(join(base, "references")) ? readdirSync(join(base, "references")).map((f) => join(base, "references", f)) : [];
    return [join(base, "SKILL.md"), ...refs].filter(existsSync).map((p) => readFileSync(p, "utf8"));
  }).join("\n");
  for (const value of [facts.honeypot, facts.challengeField, ...facts.headers]) if (!all.includes(value)) fail(`skill never mentions ${value}`);
  const troubleshooting = readFileSync(join(root, "skills/formerry-setup/references/troubleshooting.md"), "utf8");
  for (const code of facts.errors) if (!troubleshooting.includes("`" + code + "`")) fail(`troubleshooting.md misses ${code}`);
  for (const code of troubleshooting.matchAll(/^\| `([A-Z_]+)`/gm)) if (!facts.errors.includes(code[1])) fail(`troubleshooting.md lists unknown code ${code[1]}`);
  if (!all.includes(facts.limits.fields + " fields")) fail(`skill must state the ${facts.limits.fields}-field limit`);
  if (!all.includes(facts.limits.valueBytes / 1024 + " KB") || !all.includes(facts.limits.totalBytes / 1024 + " KB")) fail("skill must state the field and total size limits");
  const accept = /accept="([^"]+)"/.exec(all)?.[1].split(",").sort();
  if (JSON.stringify(accept) !== JSON.stringify([...facts.uploads.acceptedTypes].sort()))
    fail("file types differ from intake");
  for (const plan of ["Pro", "Team"]) {
    const limits = facts.uploads[plan.toLowerCase()];
    const row = `| ${plan} | ${limits.maxFiles} | ${limits.maxFileBytes / 1e6} MB | ${limits.maxTotalFileBytes / 1e6} MB |`;
    if (!all.includes(row)) fail(`${plan} file limits differ from intake`);
  }
  for (const framework of facts.frameworks) {
    if (["html", "javascript", "server", "svelte"].includes(framework)) continue;
    if (!existsSync(join(root, "skills/formerry-setup/references", framework + ".md"))) fail(`no reference for ${framework}`);
  }
  // The dashboard prompt and this copy must be identical.
  const snippets = readFileSync(join(app, "apps/shared/snippets.ts"), "utf8");
  // Compare the full signature, defaults and template without evaluating code from a checkout.
  const appPrompt = /^export (function setupPrompt\(endpoint: string[^\n]*\{[\s\S]*?^\})/m.exec(snippets)?.[1];
  if (!appPrompt) fail("setupPrompt() not found in apps/shared/snippets.ts");
  else if (appPrompt.replace("endpoint: string", "endpoint") !== setupPrompt.toString())
    fail("prompts/setup-prompt.mjs differs from setupPrompt() in formerry-app");
}

// The Claude Code plugin folder is submitted to the directory on its own. Its skills must match
// skills/ (npm run build copies them), and community plugins may hold only Markdown, text, JSON
// and allowed images, with under 500 KiB of text and no reads of the user's credentials.
const plugin = join(root, "plugins", "formerry");
const walk = (dir) => readdirSync(dir).flatMap((f) => statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]);
const relative = (base) => walk(base).map((f) => f.slice(base.length + 1)).sort();
const source = relative(join(root, "skills")), copy = relative(join(plugin, "skills"));
if (JSON.stringify(source) !== JSON.stringify(copy) ||
    source.some((f) => readFileSync(join(root, "skills", f), "utf8") !== readFileSync(join(plugin, "skills", f), "utf8")))
  fail("plugins/formerry/skills differs from skills/. Run npm run build.");
let textBytes = 0;
for (const file of walk(plugin)) {
  const name = file.slice(plugin.length + 1);
  if (/\.(png|jpe?g|gif|webp|ico)$/i.test(name)) continue;
  if (!/\.(md|txt|json)$/i.test(name) && name !== "LICENSE") fail(`plugin: ${name} is not Markdown, text, JSON or an allowed image`);
  const text = readFileSync(file, "utf8");
  textBytes += Buffer.byteLength(text);
  if (/process\.env|import\.meta\.env|\$[A-Z][A-Z0-9_]*_(KEY|TOKEN|SECRET)\b/.test(text)) fail(`plugin: ${name} reads a credential from the user's machine`);
}
if (textBytes > 500 * 1024) fail("plugin: text files exceed 500 KiB");

if (problems.length) {
  console.error(problems.map((p) => "✗ " + p).join("\n"));
  process.exit(1);
}
console.log("✓ Skills match the specification and Formerry's facts.");
