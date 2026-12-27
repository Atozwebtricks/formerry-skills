# Nuxt

Post from the browser in the component, as in [Vue](vue.md).

- Don't route a public form through `server/api`. The endpoint is public and needs no key.
- Keep the endpoint in `runtimeConfig.public` if the site configures URLs there.
- A `server_only` form must post from `server/api` with a submit key from `runtimeConfig` (server only). Follow [server](server.md).
