# Next.js

The endpoint is external and public, so post from the browser.

- Put the form's submit handler in a client component (`"use client"` at the top of the file). Use the [React](react.md) example.
- Don't use a Server Action or a route handler for a public form. They add a server hop and would make Formerry see your server, not the visitor.
- Keep the existing component, styles and validation. Only the submit wiring changes.
- If the form must post from the server (for example a `server_only` form with a submit key), follow [server](server.md) inside a route handler or Server Action, and read the key from server environment variables only.
