# Svelte and SvelteKit

Post from the browser. SvelteKit form actions post to your own server, so don't use them for this form and don't add `use:enhance` to it.

```svelte
<script>
  const ENDPOINT = "https://<intake host>/f/<form id>";
  let state = $state("idle");
  let key = null, last = "";

  async function submit(event) {
    event.preventDefault();
    if (state === "sending") return;
    const fields = new FormData(event.currentTarget);
    const answers = JSON.stringify([...fields].filter(([name]) => name !== "cf-turnstile-response")
      .map(([name, value]) => [name, typeof value === "string" ? value : [value.name, value.size, value.lastModified]]));
    if (answers !== last) { last = answers; key = crypto.randomUUID(); }
    state = "sending";
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json", "Idempotency-Key": key },
        body: fields,
      });
      const result = await response.json();
      if (!response.ok || result?.status !== "accepted" || !result.receipt_id) {
        throw new Error("Submission unconfirmed");
      }
      last = "";
      state = "sent";
    } catch {
      state = "error";
    }
  }
</script>

<!-- Svelte 5. For Svelte 4 use let state = "idle" and on:submit={submit}. -->
<form onsubmit={submit}>
  <!-- existing inputs, each with a name -->
  <input name="_formerry_honeypot" tabindex="-1" autocomplete="off" hidden />
  <button type="submit" disabled={state === "sending"}>Send</button>
</form>
```
