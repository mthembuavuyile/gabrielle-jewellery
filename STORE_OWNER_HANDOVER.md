# Maison Gabriella — Store Owner Handover Guide

A simple guide explaining how the website connects to Shopify, how to add and organize products, whether Collections are needed, and our next steps for **Stripe checkout**.

---

## 1. How It All Connects (The Big Picture)

Your website is a **custom storefront** (hosted on **Vercel**) connected to **Shopify** in the background:

```
Customer visits your website (Vercel)
        │
        ▼  (/api/shopify — secure proxy)
Shopify pulls live products, images, prices & stock
        │
        ▼
Customer adds items to their bag
        │
        ▼
Checkout  ← Currently goes to Shopify Checkout (currently locked behind /password)
            Next step: Switch to Stripe Checkout using your registered Stripe account
```

- You manage **all products, prices, photos, and stock** inside Shopify (`Products`).
- You **do not** need to touch the website code or design to add or edit products.
- Changes you save in Shopify appear automatically on the website.

---

## 2. How to Add a New Product (Step by Step)

1. Log in to **Shopify Admin** → click **Products** → click **+ Product**.
2. **Title** — Name of the piece (e.g., *Fancy Intense Pink Pear Diamond (1.42 ct)*).
3. **Description** — Short, refined description (shown on the product page).
4. **Media (Photos)** — Upload high-resolution images. The first image is the main card photo; additional images appear in the product gallery.
5. **Pricing & Inventory**
   - Set the price in your store currency (AED).
   - Set quantity in stock. (If quantity is `0`, the website automatically marks it unavailable.)
6. **Variants (Optional)** — Use this if a piece has options like *Metal*, *Cord colour*, or *Size* (e.g., `18k Rose Gold`, `18k Yellow Gold`).
   - Each variant can have its own price, stock count, and photo.
7. **Product Organization (Important!)**
   - **Product type** — Sets the small category label shown on the website card (e.g., `Rings`, `Bracelets`, `Earrings`, `Necklaces & Pendants`, `Loose Diamonds`, `Loose Gemstones`).
   - **Tags** — Controls **which part of the website** the product appears in:
     - **No special tag** → shows in the **Main Boutique / Shop** (`shop.html` & home page).
     - Add tag **`vault`** or **`rare-gems`** → shows in the **Rare Gems Vault** (`rare-gems.html`).
8. **Status & Publishing**
   - Set Status to **Active**.
   - Make sure it is published to the **Storefront / Headless sales channel** (otherwise the website won't see it).
9. Click **Save**.

> **Tip:** If a product doesn't have an image yet (like *Colombian Emerald & Diamond High Ring* in the admin), the website displays the Maison Gabriella gem badge placeholder until you upload a photo.

---

## 3. Do You Need Shopify Collections?

**No — Collections are NOT currently used by the website.**

Right now, your Shopify **Collections** page only has the default `Home page` collection (1 product), and that is completely fine.

- Our website reads **all Active products** directly from Shopify.
- It uses **Product type** for the category label on cards.
- It uses **Tags** (`vault` / `rare-gems`) to separate **Main Shop** vs. **Rare Gems Vault**.

**When would you add Collections later?**
Only if you ever want custom curated landing pages or filter tabs driven directly from Shopify (for example, *Bridal*, *New Arrivals*, *Gifts under AED 10,000*). Until then, you can safely ignore the **Collections** tab.

---

## 4. Payments & Checkout — Why You See `/password` (And Our Stripe Plan)

Right now, when someone clicks **Checkout** on the website, Shopify redirects them to:

`https://45hmfp-rc.myshopify.com/password`

This happens because:
1. The Shopify **Online Store** is still in password-protected / pre-launch mode.
2. **Shopify Payments is paused** (`Can't accept payments` / `Can't receive payouts`) — business details and a payout bank account have not been finished in **Settings → Payments**.

### Our Plan: Use Your Registered Stripe Account

We have two ways to go live with payments:

| Option | How it works | Best for |
| :--- | :--- | :--- |
| **Option A — Direct Stripe Checkout (Recommended for your plan)** | Customer clicks **Checkout** on your website → Vercel serverless function (`/api/stripe-checkout`) creates a real **Stripe Checkout** session using **your registered Stripe account** → customer pays by card / Apple Pay / Google Pay directly on Stripe and returns to a thank-you page on your domain. | Uses your existing registered Stripe account directly **and** avoids the Shopify `/password` lock completely. |
| **Option B — Shopify Payments** | Finish business verification + bank account inside **Shopify → Settings → Payments**, and remove the storefront password by activating a paid Shopify plan. | Keeping every order, tax, and payment strictly inside Shopify Admin. |

> **Note:** With **Option A (Direct Stripe)**, Shopify still acts as your product catalogue & inventory source, while Stripe handles payments & receipts. If you also want Stripe orders recorded inside Shopify Admin automatically, we can add a Stripe webhook to create the order in Shopify once paid.

### What We Need From You to Set Up Stripe
1. Access/confirmation for your **registered Stripe account** (test mode first, then live mode).
2. Add these environment variables in **Vercel** (never committed to Git or shared in chat):
   - `STRIPE_SECRET_KEY` (from Stripe Dashboard → Developers → API keys)
   - `STRIPE_WEBHOOK_SECRET` (once we enable the webhook)
3. Confirm your preferred **checkout currency** (`AED`, `USD`, or both matching the site switcher).
4. Confirm the **success** and **cancel** pages (e.g., `/shop.html?checkout=success` and `/shop.html?checkout=cancelled`, or a dedicated thank-you page).
5. Confirm whether **shipping address collection** and **phone number** should be required at Stripe Checkout.

---

## 5. Quick Handover Checklist

- [ ] Upload missing product images (e.g., *Colombian Emerald & Diamond High Ring*)
- [ ] Double-check `Product type` on every piece (`Rings`, `Earrings`, `Bracelets`, `Necklaces & Pendants`, `Loose Diamonds`, `Loose Gemstones`)
- [ ] Tag Rare Gems / Vault pieces with **`vault`** or **`rare-gems`**
- [ ] Confirm stock quantities & `Active` status for all launch products
- [ ] Connect registered **Stripe account** keys in Vercel & test a real test-mode checkout
- [ ] Switch from Stripe Test Mode → Live Mode and complete one small real payment test
- [ ] Bookmark this guide and keep Shopify & Stripe logins under the store owner's email
