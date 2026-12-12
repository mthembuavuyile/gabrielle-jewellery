# Maison Gabriella Jewellery

Static editorial storefront and private concierge website for **Maison Gabriella Jewellery** — rare gems, natural-diamond fine jewellery, bespoke commissions, and international jewellery consultancy.

## Project Structure

```text
maison-gabriella-jewellery/
├── index.html                        # Semantic HTML markup only
├── README.md                         # Project documentation
├── start.py                          # Local development server and Shopify API proxy
├── .gitignore                        # Ignored OS / editor artifacts
└── assets/
    ├── partials/
    │   └── site-footer.html         # Shared footer markup injected on every page
    ├── css/
    │   ├── main.css                  # Stylesheet entrypoint (imports layers in order)
    │   ├── tokens.css                # Design tokens (colors, typography, spacing)
    │   ├── base.css                  # Reset, typography helpers, containers, buttons
    │   ├── layout.css                # Header, brand bar, desktop & mobile nav, footer
    │   ├── sections.css              # Hero, Approach, Shop, Inspiration, Spectrum, Bespoke, Contact
    │   ├── components.css            # Cart drawer, Enquiry modal, Toast, Floating WhatsApp
    │   └── responsive.css            # Media queries & mobile breakpoints
    ├── images/
    │   ├── brand-gem-badge.svg       # Header brand pink diamond emblem (also favicon)
    │   ├── holstenson-pink.svg       # Bespoke "The Holstenson Pink" artwork
    │   └── payments/
    │       └── google-pay.svg        # Google Pay acceptance mark used in the footer
    └── js/
        ├── main.js                   # Application bootstrap & overlay coordination
        ├── config/
        │   └── site.js               # Brand, contact, currency, breakpoints, timings
        ├── data/
        │   ├── products.js           # Collection catalogue data
        │   ├── inspirations.js       # High-jewellery inspiration gallery data
        │   ├── spectrum.js           # Coloured diamond spectrum data
        │   └── concierge.js          # Private Concierge sample prompts & replies
        ├── state/
        │   └── store.js              # Cart & variant selection state + localStorage sync
        ├── utils/
        │   ├── format.js             # AED currency formatting
        │   └── artwork.js            # SVG vector artwork generators
        └── components/
            ├── catalogue.js          # Collection, Inspiration & Spectrum renderers + interactions
            ├── siteFooter.js         # Loads and localizes the shared footer
            ├── cartDrawer.js         # Slide-over shopping cart drawer
            ├── enquiryModal.js       # Private concierge modal (Email & WhatsApp)
            ├── navigation.js         # Mobile nav drawer & scroll-aware sticky header
            ├── toast.js              # Transient toast notifications
            └── conciergeWidget.js    # Private Concierge launcher, sample chatbot & WhatsApp switcher
```

## Local Development

Run the included server from the project root. It serves the site and proxies Shopify requests through `/api/shopify`:

```bash
python start.py
```

Then visit `http://127.0.0.1:8000`. For another port or to open the browser automatically, use `python start.py --port 3000` or `python start.py --open`.

The Shopify proxy needs `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_TOKEN` in `.env.local`. Do not use a static server such as `python -m http.server`, VS Code Live Server, or `npx serve` to test the live catalogue: those servers cannot handle the `/api/shopify` POST requests, so the collection will show as unavailable.

The shared footer lives in `assets/partials/site-footer.html`. Storefront pages load it through `assets/js/main.js`; standalone pages include `assets/js/components/siteFooter.js` directly.

Shopify products are assigned to the `boutique` or `vault` storefront using product tags (`vault` or `rare-gems` identify Vault pieces; other products appear in Fine Jewellery). Shop All combines both collections and loads additional Shopify cursor pages as needed; the homepage stays curated to six Fine Jewellery pieces.
