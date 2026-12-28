# React

Post from the form's `onSubmit`. Keep controlled inputs, and give each one a `name` so `FormData` includes it.

```jsx
import { useRef, useState } from "react";
const ENDPOINT = "https://<intake host>/f/<form id>";

export function ContactForm() {
  const [state, setState] = useState("idle");
  const key = useRef(null);
  const last = useRef("");

  async function onSubmit(event) {
    event.preventDefault();
    if (state === "sending") return;
    const fields = new FormData(event.currentTarget);
    const answers = JSON.stringify([...fields].filter(([name]) => name !== "cf-turnstile-response")
      .map(([name, value]) => [name, typeof value === "string" ? value : [value.name, value.size, value.lastModified]]));
    if (answers !== last.current) { last.current = answers; key.current = crypto.randomUUID(); }
    setState("sending");
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json", "Idempotency-Key": key.current },
        body: fields, // FormData: the browser sets Content-Type
      });
      const result = await response.json();
      if (!response.ok || result?.status !== "accepted" || !result.receipt_id) {
        throw new Error("Submission unconfirmed");
      }
      last.current = "";
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {/* existing inputs, each with a name */}
      <input name="_formerry_honeypot" tabIndex={-1} autoComplete="off" hidden />
      <button type="submit" disabled={state === "sending"}>Send</button>
    </form>
  );
}
```

- Keep the component's existing validation and messages. Only the submit wiring changes.
- For Turnstile, render the returned widget inside the form with the returned site key and action. If the site already renders Turnstile, reuse that setup. Reset the widget after a failure.
