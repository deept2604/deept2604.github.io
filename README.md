# deeptalreja.me

Source for my portfolio site: **[deeptalreja.me](https://deeptalreja.me)**.

I build AI products and get them live, covering both product management and engineering. The site shows the products, their public demos and the decisions behind them.

## What is on the page

1. **IRIS, four ways to get an answer.** IRIS Chat, IRIS Data, Crosscheck and IRIS Factbook, each with a link to its public demo video.
2. **Product decisions.** One technical decision up close, then shorter ones from IRIS and from earlier work.
3. **PRISM.** My own product, in private preview.
4. **How I work with AI.** The rules I use when AI tools do the building.
5. **Who did what on IRIS.** What was mine, what was shared, and how AI fits in.
6. **Background and contact.**

## How it is built

- One static page, `index.html`, with its styles inside the file. No JavaScript, no framework and no build step.
- The only thing it loads from elsewhere is one font from Google Fonts.
- Served by GitHub Pages from the `main` branch, on the custom domain in `CNAME`, over HTTPS.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole site |
| `deep.jpg` | Photo used on the page |
| `og.png` | Preview image shown when the link is shared (1200 x 630) |
| `CNAME` | Custom domain for GitHub Pages |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |
| `robots.txt` | Rules for search engines |
| `compare/` | Draft redesigns under review. Not linked from the site and not indexed |

## Versions

The page footer shows the current version and date. Each release is a git tag, from `v1.0` onwards, so any earlier version of the site can be read from the history.

## View it locally

Download `index.html` and the two images, then open `index.html` in a browser.
