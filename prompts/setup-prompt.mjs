// The copy-and-paste prompt from the Formerry dashboard. scripts/check.mjs fails when this differs
// from setupPrompt() in formerry-app/apps/shared/snippets.ts.
export function setupPrompt(endpoint, restricted = false, intakeClosed = false) {
  return `Connect the form on this website to Formerry.
Endpoint: ${endpoint}

1. Find the form and keep the existing design, HTML, styles and layout.
2. Set its action to the endpoint and use method="POST". Give every field a clear name, like name, email and message.
3. For optional spam protection, add <input name="_formerry_honeypot" tabindex="-1" autocomplete="off" hidden>. Leave it empty and include it when submitting.
4. Keep the site's success and error messages. For file inputs on Pro or Team, add enctype="multipart/form-data" and send FormData without setting Content-Type. Otherwise send JSON with JavaScript. Treat any non-2xx reply as an error. Keep the answers on failure. Reuse the same Idempotency-Key when retrying unchanged answers and respect Retry-After.
5. No form yet? Ask me which fields I want, then build one that matches the site.
6. ${intakeClosed ? "Submissions are closed during this preview. Prepare the changes locally. Do not publish or send a submission." : "Show me how to submit the form once and check my Formerry inbox. Each normal submission counts toward my monthly limit."}

${restricted ? "Browser submissions must come from an exact origin in Allowed websites. Check the live website before testing. For a backend use a submit key from server secrets. Never put a key in browser code." : intakeClosed ? "No API key is needed when submissions open." : "No API key is needed. The endpoint is public."}
For setup instructions, see https://docs.formerry.io/quickstart.`;
}
