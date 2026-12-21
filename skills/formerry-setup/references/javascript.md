# JavaScript submit handler

Use a handler when the page must stay put and show its own success message. `get_form_setup` with `framework: "javascript"` returns the full handler. Its contract:

```js
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fields = new FormData(form, event.submitter);
  const multipart = [...fields.values()].some((value) => typeof value !== "string");
  const response = await fetch("https://<intake host>/f/<form id>", {
    method: "POST",
    headers: {
      // Let the browser set the multipart boundary. Never set Content-Type for FormData with files.
      ...(multipart ? {} : { "Content-Type": "application/x-www-form-urlencoded" }),
      "Accept": "application/json",
      "Idempotency-Key": key, // one key per set of answers; reuse it when retrying the same answers
    },
    body: multipart ? fields : new URLSearchParams(fields).toString(),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) return showError(result?.error?.message ?? "Submission failed.");
  if (result?.status !== "accepted" || !result.receipt_id) return showError("Submission unconfirmed");
  showSuccess(result.receipt_id);
});
```

- A 2xx response returns `{ "receipt_id": "...", "status": "accepted" }`. Keep `receipt_id` for `check_submission_status`.
- An error returns `{ "error": { "code", "message", "retryable" } }`. On 429 or 503, wait for `Retry-After` seconds.
- Keep the answers on failure. Create a new `Idempotency-Key` only when the answers change.
- Ignore double clicks while a request is in flight.
