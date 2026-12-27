# Formerry plugin for Claude Code

This plugin connects Claude Code to [Formerry](https://formerry.io), the form backend. It adds two things:

- The `formerry-setup` skill, as `/formerry:formerry-setup`. It connects an existing contact or lead form to Formerry while keeping its design, validation and field names, with examples for HTML, JavaScript, Astro, React, Next.js, Vue, Nuxt, Svelte, SvelteKit and backend submissions.
- The [Formerry MCP server](https://docs.formerry.io/ai/mcp) at `https://mcp.formerry.io/mcp`. With it, Claude Code can find your forms, get setup code that matches each form's settings, check whether a submission was saved and whether email notifications went out, and read submissions you choose to share.

## Install

In Claude Code 2.1.275 or later, run

```
/plugin install formerry --marketplace Atozwebtricks/formerry-skills
```

Installing gives no access to your Formerry account. The first time Claude Code uses the server, it opens Formerry's consent page, where you choose the workspace, projects and permissions. Revoke access at any time under **Connected apps** in Formerry. Removing the plugin doesn't revoke a connection you approved.

## Support

Email support@formerry.io or use [formerry.io/contact](https://formerry.io/contact). See the [docs](https://docs.formerry.io/ai), [privacy policy](https://formerry.io/privacy) and [terms](https://formerry.io/terms).

## License

[MIT](LICENSE)
