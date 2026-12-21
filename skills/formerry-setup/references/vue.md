# Vue

Use `@submit.prevent` and build `FormData` from a template ref to the form. Keep `v-model` bindings and add a `name` attribute to each input.

```vue
<script setup>
import { ref } from "vue";
const ENDPOINT = "https://<intake host>/f/<form id>";
const form = ref(null);
const state = ref("idle");
let key = null, last = "";

async function submit() {
  if (state.value === "sending") return;
  const fields = new FormData(form.value);
  const answers = JSON.stringify([...fields].filter(([name]) => name !== "cf-turnstile-response")
    .map(([name, value]) => [name, typeof value === "string" ? value : [value.name, value.size, value.lastModified]]));
  if (answers !== last) { last = answers; key = crypto.randomUUID(); }
  state.value = "sending";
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
    state.value = "sent";
  } catch {
    state.value = "error";
  }
}
</script>

<template>
  <form ref="form" @submit.prevent="submit">
    <!-- existing inputs, each with a name -->
    <input name="_formerry_honeypot" tabindex="-1" autocomplete="off" hidden />
    <button type="submit" :disabled="state === 'sending'">Send</button>
  </form>
</template>
```
