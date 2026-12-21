# Formerry skills

Agent skills for [Formerry](https://docs.formerry.io), the form backend.

| Skill | What it does |
| --- | --- |
| [formerry-setup](skills/formerry-setup/SKILL.md) | Connects a website's form to Formerry without changing its design, with or without the Formerry MCP server. |

During the private preview, prepare changes locally. Public submissions and Formerry MCP connections are closed. The [quickstart](https://docs.formerry.io/quickstart) explains how to prepare an existing form.

## Develop

```sh
node scripts/check.mjs ../formerry-app   # specification and fact checks
node scripts/build.mjs > dist/setup.md   # the single-file guide
```

`check.mjs` reads `apps/shared/agent-facts.json` and `setupPrompt()` from formerry-app, so the skill can't drift from what intake accepts.

The fact check needs a matching Formerry app checkout. Pass its path explicitly if it lives elsewhere. Build the standalone Markdown guide with Node.js 22 or later.
