# Posting from a server

Use this example on a backend for forms with `server_only` or `requirements.allowed_origins`. For unrestricted forms, omit the key check and the `Authorization` header.

```js
// submitKey: the form's submit key, loaded from the server's secrets by the caller.
export async function sendToFormerry(answers, submitKey, idempotencyKey = crypto.randomUUID()) {
  if (!submitKey) throw new Error("Configure the form submit key on the server.");
  const response = await fetch("https://<intake host>/f/<form id>", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Idempotency-Key": idempotencyKey,
      "Authorization": "Bearer " + submitKey,
    },
    body: JSON.stringify(answers),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error?.message ?? "Submission failed.");
  if (result?.status !== "accepted" || !result.receipt_id) throw new Error("Submission unconfirmed");
  return result.receipt_id;
}
```

- Forward only the visitor's answers. Never forward cookies or the visitor's request headers.
- JSON values may be text, numbers, true or false, or lists of those. Nested objects are rejected.
- With Turnstile on, render the widget in the browser form and forward its token as the `cf-turnstile-response` field.
- Reuse the same `Idempotency-Key` when retrying the same answers. Wait for `Retry-After` on 429 and 503.
- The person creates the submit key in Formerry and stores it in the server's secrets, for example as FORMERRY_SUBMIT_KEY, the name Formerry's setup instructions use. The server code loads it and passes it to `sendToFormerry`. Never ask for it in chat.
