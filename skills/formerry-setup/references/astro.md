# Astro

Use a native form in the `.astro` template. It needs no client directive and no framework island.

```astro
<form action="https://<intake host>/f/<form id>" method="POST" class="contact">
  <input name="name" required />
  <input name="email" type="email" required />
  <textarea name="message" required></textarea>
  <input name="_formerry_honeypot" tabindex="-1" autocomplete="off" hidden />
  <button type="submit">Send</button>
</form>
```

- If the site needs an inline success message instead of a page change, add the handler from [JavaScript](javascript.md) in a `<script>` tag in the same component.
- With a React, Vue or Svelte island that owns the form, follow that framework's reference.
- Keep the endpoint in the component or a public environment variable. It is public, so no secret is involved.
