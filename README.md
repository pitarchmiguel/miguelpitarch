# miguelpitarch.com

Personal portfolio of Miguel Pitarch, freelance software developer & designer.

Static site: plain HTML, CSS and JavaScript, with no build step. Hover effects use [GSAP](https://gsap.com) from a CDN and CSS 3D transforms; without GSAP, or with reduced motion on, the page still works.

The page has two sides. `.face` is the real page; `main.js` clones it onto a cutting mat (`.mat`) and draws its real measurements, read from the DOM, on top. The blade in the hero and the pointer over each project move the cut between both.

## Run locally

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Font

[Host Grotesk](https://fonts.google.com/specimen/Host+Grotesk), loaded from Google Fonts.
