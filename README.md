# Formerry skills

The [formerry-setup skill](skills/formerry-setup/SKILL.md) helps a coding assistant connect an existing form to [Formerry](https://docs.formerry.io/quickstart) while keeping its design, validation and field names.

Public submissions and [Formerry MCP](https://docs.formerry.io/ai/mcp) connections are open. The skill also works without MCP.

## Install

From the project that contains your website, run

```sh
npx skills add Atozwebtricks/formerry-skills --skill formerry-setup
```

Select your coding assistant and the project scope when prompted. The skill works without MCP and installation gives it no access to your Formerry account.

### Claude Code plugin

In Claude Code 2.1.275 or later, run

```
/plugin install formerry --marketplace Atozwebtricks/formerry-skills
```

In older versions, run `/plugin marketplace add Atozwebtricks/formerry-skills` and then `/plugin install formerry@formerry`.

The plugin adds the skill as `/formerry:formerry-setup` and adds the [Formerry MCP server](https://docs.formerry.io/ai/mcp) at `https://mcp.formerry.io/mcp`. Installing it gives no access to your account. The first time Claude Code uses the server, it opens Formerry's consent page, where you choose the workspace, projects and permissions. You can revoke access at any time under **Connected apps** in Formerry. Removing the plugin doesn't revoke a connection you approved.

## Try it

Open your form in Formerry. Under **Setup → AI assistant**, select **Copy setup prompt**. Paste the prompt into your coding assistant and add the following request.

> Use formerry-setup to connect my contact form. Show me your plan before editing. Keep the design and validation. Prepare the changes locally without publishing or sending a submission.

Review the changes and run your website's checks. Keep submit keys, passwords and other secrets out of chat and browser code.

The skill includes examples for HTML, JavaScript, Astro, React, Next.js, Vue, Nuxt, Svelte, SvelteKit and backend submissions. See [troubleshooting](skills/formerry-setup/references/troubleshooting.md) for common errors.

## Build and verify

Run `npm run build` with Node.js 22 or later to generate `dist/setup.md` and copy the skill into the Claude Code plugin at `plugins/formerry`. Edit the skill in `skills/`, never in the plugin folder. The build needs no dependencies or account credentials.

Maintainers with a matching Formerry app checkout can run the following check. Replace the path with your checkout.

```sh
node scripts/check.mjs ../formerry-app
```

It compares the skill with the app's intake rules and setup prompt, checks the skill metadata, license and internal links, and checks that the plugin folder matches `skills/` and holds only files the Claude directory accepts. See [evaluation fixtures](evals/README.md) for the separate client tests.

## License

[MIT](LICENSE)
