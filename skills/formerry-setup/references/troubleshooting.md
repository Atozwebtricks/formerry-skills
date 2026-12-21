# Troubleshooting

Formerry returns `{ "error": { "code", "message", "retryable" } }` when the request asks for JSON.

| Code | Meaning | Fix |
| --- | --- | --- |
| `CHALLENGE_REQUIRED` | Spam protection is on and the post had no Turnstile token. | Add the widget from `get_form_setup` inside the form. For JSON posts, send its token as `cf-turnstile-response`. |
| `CHALLENGE_FAILED` | The token was invalid, for another form, or from another hostname. | Use the returned `data-action`. Test on the registered hostname, not `localhost` or a preview URL. |
| `CHALLENGE_EXPIRED` | The token was already used for another submission. | Call `turnstile.reset()` and let the visitor complete the check again before retrying. |
| `CHALLENGE_UNAVAILABLE` | Formerry couldn't reach Cloudflare to check the token. Nothing was saved. | Retry after a minute. |
| `INVALID_SUBMISSION` | A field name or value is not accepted: an empty or over-long name, nested objects, or over 100 fields. | Give every input a short name. Send text, numbers, true or false, or lists of those. |
| `PAYLOAD_TOO_LARGE` | Over 32 KB in one field, 64 KB of answers, or the file limits. | Shorten the answers or reduce the files. |
| `UNSUPPORTED_MEDIA_TYPE` | The body wasn't form data, multipart form data or JSON. | Send one of those. With `FormData`, don't set `Content-Type` yourself. |
| `RATE_LIMITED` | Too many posts from this visitor to this form. | Wait for `Retry-After` seconds, then retry with the same `Idempotency-Key`. |
| `FORM_NOT_FOUND` | The endpoint is wrong or the form was deleted. | Get the endpoint again with `get_form_setup`. |
| `ORIGIN_NOT_ALLOWED` | The browser origin is missing or outside Allowed websites. A browser may show a CORS error instead. | Compare the actual page origin with `requirements.allowed_origins`. Include the scheme, hostname and any non-default port. For a backend, use a submit key from server secrets. |
| `INVALID_KEY` | A required submit key is missing or invalid. | Send `Authorization: Bearer <key>` from the server with a current key. |

## The person submitted but `check_submission_status` says `waiting`

1. Ask what the page showed after submitting, and check the browser's network tab for the POST and its status.
2. Confirm the form posts to the exact endpoint with `method="POST"`.
3. Look for a submit handler that still calls the old provider or stops the post.
4. If the form is protected, confirm the test ran on the registered hostname.
5. With MCP, `check_form_health` reports a paused form, a full monthly limit (new submissions are held) and failing notifications.

## Saved, but no email arrived

`check_submission_status` reports each recipient separately. "Delivered" means the receiving mail server accepted it, not that it reached the inbox. An unverified recipient gets nothing until they verify. A bounced or blocked address must be fixed in Formerry's notification settings.
