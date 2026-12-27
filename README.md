# miguelpitarch.com

Personal site of Miguel Pitarch, a solo founder in Spain building small SaaS tools and automations with AI.

Static site: plain HTML and CSS, with a few lines of JavaScript for the MRR tracker. No build step.

## Run locally

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Updating the page

- **MRR:** in `index.html`, change `data-mrr` on the `.mrr` tracker. Example: `data-mrr="250"`.
- **Log:** add a new `<li>` at the top of the `.log` list in `index.html`.
- **Email signup:** a commented placeholder sits under the Follow section. No email service is wired up yet.
