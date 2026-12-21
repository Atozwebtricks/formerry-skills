# Formerry skills

The [formerry-setup skill](skills/formerry-setup/SKILL.md) helps a coding assistant connect an existing form to [Formerry](https://docs.formerry.io/quickstart) while keeping its design, validation and field names.

**Private preview.** You can install the skill and prepare changes locally. Public submissions and Formerry MCP connections are closed.

## Install

From the project that contains your website, run

```sh
npx skills add Atozwebtricks/formerry-skills --skill formerry-setup
```

Select your coding assistant and the project scope when prompted. The skill works without MCP and installation gives it no access to your Formerry account.

## Try it

Open your form in Formerry. Under **Setup → AI assistant**, select **Copy setup prompt**. Paste the prompt into your coding assistant and add the following request.

> Use formerry-setup to connect my contact form. Show me your plan before editing. Keep the design and validation. Prepare the changes locally without publishing or sending a submission.

Review the changes and run your website's checks. Keep submit keys, passwords and other secrets out of chat and browser code.

The skill includes examples for HTML, JavaScript, Astro, React, Next.js, Vue, Nuxt, Svelte, SvelteKit and backend submissions. See [troubleshooting](skills/formerry-setup/references/troubleshooting.md) for common errors.

## Build and verify

Run `npm run build` with Node.js 22 or later to generate `dist/setup.md`. The build needs no dependencies or account credentials.

Maintainers with a matching Formerry app checkout can run the following check. Replace the path with your checkout.

```sh
node scripts/check.mjs ../formerry-app
```

It compares the skill with the app's intake rules and setup prompt and checks the skill metadata, license and internal links. See [evaluation fixtures](evals/README.md) for the separate client tests.

## License

[MIT](LICENSE)
