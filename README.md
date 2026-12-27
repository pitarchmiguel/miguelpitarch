# miguelpitarch.com

Personal site of Miguel Pitarch, a solo founder in Spain building small SaaS tools and automations with AI.

Static site: plain HTML and CSS, with a small script for the MRR tracker and light motion. No build step. Content stays visible if JavaScript is off, and motion is reduced when the visitor prefers that.

## Run locally

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Updating the page

- **MRR:** in `index.html`, change `data-mrr` on the `.mrr` tracker. Example: `data-mrr="250"`.
- **Log:** add a new `<li>` at the top of the `.log` list in `index.html`.
- **Email signup:** a commented placeholder sits under the Follow section. No email service is wired up yet.
