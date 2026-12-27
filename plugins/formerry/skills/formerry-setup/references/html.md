# Plain HTML

A native form needs no JavaScript. After a successful post the browser goes to Formerry's thank-you page, or to the form's custom thank-you page if one is set.

```html
<form action="https://<intake host>/f/<form id>" method="POST">
  <label>Name <input name="name" required></label>
  <label>Email <input name="email" type="email" required></label>
  <label>Message <textarea name="message" required></textarea></label>
  <!-- Spam trap: keep it hidden. Real visitors leave it empty. -->
  <input name="_formerry_honeypot" tabindex="-1" autocomplete="off" hidden>
  <button type="submit">Send</button>
</form>
```

- Keep the existing markup and classes. Change only `action` and `method`, add the honeypot and remove the old provider's fields.
- With files, add `enctype="multipart/form-data"` to the form.
- With Turnstile, place the widget from `get_form_setup` inside the form, before the button.
- Remove any submit handler that calls `preventDefault()` and posts somewhere else.
