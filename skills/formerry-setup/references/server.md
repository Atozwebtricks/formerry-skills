# Posting from a server

Use this example on a backend for forms with `server_only` or `requirements.allowed_origins`. For unrestricted forms, omit the key check and the `Authorization` header.

```js
export async function sendToFormerry(answers, idempotencyKey = crypto.randomUUID()) {
  const key = process.env.FORMERRY_SUBMIT_KEY;
  if (!key) throw new Error("Configure the form submit key on the server.");
  const response = await fetch("https://<intake host>/f/<form id>", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Idempotency-Key": idempotencyKey,
      "Authorization": "Bearer " + key,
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
- The person creates the submit key in Formerry and stores it in the server's secrets. Never ask for it in chat.
