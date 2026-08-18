# Skeffington Properties Ltd

Marketing site for Skeffington Properties Ltd, a property development, management
and lettings company based in Rhyl, North Wales.

Static HTML, CSS and vanilla JavaScript. No build step, no dependencies.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home: hero, about, work marquee, services, landlord process, commercial letting, values, accreditations |
| `services.html` | Building services: new builds, extensions, kitchens and bathrooms, electrical, driveways, maintenance |
| `landlords.html` | Management, sourcing and in-house refurbishment for landlords |
| `contact.html` | Four step enquiry wizard plus contact details |
| `privacy.html` | UK GDPR privacy policy |

## Structure

```
index.html, services.html, landlords.html, contact.html, privacy.html
styles.css     all styling, design tokens in :root
main.js        nav drawer, scroll reveals, counters, accordion, enquiry wizard
images/        logo, accreditation badges, photography
```

## Design notes

- Palette: charcoal `#1e2226`, warm grey `#a09d98`, navy `#16305b` as the single
  call to action colour. Otherwise monochrome.
- Type: Inter at weights 400 and 500, Alan Sans for the wordmark.
- Fixed step spacing rather than a fluid scale. Three breakpoints: 1200px, 810px, and below.
- Motion: per word heading reveals, a scroll scrubbed statement, entrance lifts,
  and a section that turns from white to charcoal on scroll. All of it is disabled
  under `prefers-reduced-motion`.
- Reveal states are gated behind a `.js` class on `<html>`, so the page still renders
  fully if JavaScript fails to load.

## Contact form

`main.js` posts the enquiry to a Google Apps Script endpoint. The endpoint is not
set yet:

```js
const ENDPOINT = '';
```

Until a URL is pasted there, the form validates normally and then tells the visitor
to phone or email instead. Nothing is silently lost.

## Running locally

Any static server works, for example:

```bash
python -m http.server 8000
```

## Accessibility

- Single `<h1>` per page, headings in order, `alt` on every content image
- Skip link, visible focus rings, Escape closes the nav drawer and focus is trapped inside it while open
- Split headings keep the full sentence as an `aria-label`
- Tap targets are at least 44px on touch viewports
