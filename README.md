# The Pro Shop: website

The public website for The Pro Shop: how it works, features, why it helps, licences, getting started and a contact form.

Plain HTML, CSS and JavaScript. No build step and nothing to install.

## Run it

```
npm start
```

Then open http://localhost:8095. Another port: `node serve.js 8100`.

## Live

https://timvaleriote.github.io/pro-shop-site/ (GitHub Pages from `main`). Pushing to `main` updates it in a minute or two.

## Before it goes live

- **Contact email**: set `contactEmail` in `site.config.js`. Until then the contact form says messages aren't connected yet.
- **Pricing**: the three licences (Single store, Store group, Enterprise) say "Contact us for pricing". Their lists of what's included are a draft to check.
- **On the way** (iPhone, texts, quotes, insights) are plans, not promises. Keep that list honest.
- The form opens the visitor's email app. A real form service can replace that later.

## Files

- `index.html`: the page
- `styles.css`: the look; colours and fonts match the apps (`pro-shop/packages/ui/src/theme.ts`)
- `script.js`: menu, feature tabs, the "Try it" board, the demo form
- `site.config.js`: settings
- `images/`: real screenshots from the apps' test runs (demo stores and sample customers), the app icon, and `icons.svg` (Lucide icons plus the app's skate icon)
- `fonts/`: Barlow and Barlow Condensed (SIL Open Font License)
- `privacy.html`: the privacy policy; `404.html`: the page-not-found page (its `<base href="/pro-shop-site/">` must change if the site moves to its own domain)
- `page.js`: small helpers for those two pages
- `serve.js`: the local preview server (also answers at /pro-shop-site/ and shows the 404 page, like GitHub Pages)
