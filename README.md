# Where Did Money Go? · PriceTrail

A personal purchase journal that helps you remember **what you bought, where you bought it, and how much you paid**—so you have a reference for your next buying decision.

The repository is named `wheredidmoneygo`; the interface uses the name **PriceTrail**. It is a lightweight prototype built with HTML, CSS, and vanilla JavaScript.

[Hosted demo](https://tan-zt.github.io/wheredidmoneygo/) · [Technical explanation](./EXPLANATION.md)

> **Prototype status:** The current source has startup and rendering issues that prevent the purchase journal from working as intended. See [Known issues](#known-issues). Purchases and images are also temporary: refreshing the page discards new entries.

## Purpose

“Is that cheaper?” is easier to answer when you can look up what you paid before. PriceTrail brings purchase details into one searchable view, with store information, dates, list tags, and optional receipt images.

Price comparison is manual: the app provides your purchase history as a reference. It does not fetch live prices or recommend deals.

## Features in the source

The following UI and JavaScript logic are present, but the known issues must be resolved before the complete flow can be used.

| Feature | Behavior |
| --- | --- |
| Purchase journal | Seven sample purchases with dates relative to the current local date; cards are sorted newest first. |
| Add a purchase | Record an item name, price in SGD, date, store, online/in-store source, optional details, and list memberships. |
| Search | Search item names, details, and stores. The top and journal search fields stay in sync. |
| Filters | Combine a list, source type, store, earliest purchase date, and maximum price. |
| Spending summary | Show total spend, purchase count, and average price for the **filtered view**. |
| Lists | Assign a purchase to multiple predefined lists: Shopping List, Home & Tech, Groceries, and Gift Ideas. |
| Receipt images | Select or drop an image for a local preview and purchase thumbnail; the size limit is 10 MiB. |
| Responsive layout | Adapt navigation, summary cards, and filters to smaller screens. |
| Search shortcut | Use `Ctrl+K` or `Cmd+K` to focus the search field appropriate to the viewport. |

Despite its name, “Shopping List” is a tag on recorded purchases; there is no separate workflow for planned purchases or checking off items.

## Run locally

No package installation, build step, API key, or database is required. You need Git to clone the repository and Python 3 for the local server below.

```sh
git clone https://github.com/tan-zt/wheredidmoneygo.git
cd wheredidmoneygo
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in a modern browser. Stop the server with `Ctrl+C`. A static-file server such as your editor's preview server is also sufficient.

Serving the files does not resolve the [known JavaScript issues](#known-issues). Check the browser console if the page displays zero totals and no purchase cards.

## Using the journal

After the known issues are fixed:

1. Browse the sample purchases or select a list in the navigation.
2. Search for an item, detail, or store. Combine source and store filters with the date and price controls under **Filters**.
3. Select **Add a purchase**, complete the required fields, and optionally choose lists and an image.
4. Select **Save purchase**. The form resets and stays open for another entry. If the new purchase does not appear, check the active list and filters.
5. Use **Clear filters** to reset search, source, store, date, and price. The selected list stays active; select **All purchases** to leave that list.

The smaller **Reset** button inside **Filters** clears only the date and maximum price.

## Files and technology

| File | Responsibility |
| --- | --- |
| [`index.html`](./index.html) | Page structure, search and filter controls, purchase dialog, and reusable card template. |
| [`style.css`](./style.css) | Theme, layout, component styling, responsive breakpoints, and reduced-motion styles. |
| [`main.js`](./main.js) | Sample data, state, filtering, rendering, form handling, and image previews. |
| [`EXPLANATION.md`](./EXPLANATION.md) | Architecture, data model, behavior, known issues, and verification guidance. |
| [`.github/workflows/jekyll-gh-pages.yml`](./.github/workflows/jekyll-gh-pages.yml) | Jekyll build and GitHub Pages deployment workflow. |

The app uses browser APIs including `Intl`, `FormData`, `<dialog>`, `<template>`, and object URLs. There are no JavaScript framework or package dependencies. Google Fonts supplies DM Sans and Manrope; CSS fallback fonts apply if those requests are unavailable.

## Data and limitations

- **Session only:** Purchases live in a JavaScript array. There is no `localStorage`, IndexedDB, backend, account system, backup, or cross-device sync.
- **Local images:** Selected images use browser object URLs. The application does not upload them to a server, and the URLs are not durable storage.
- **SGD only:** Prices are entered and displayed in Singapore dollars; there is no currency conversion.
- **Fixed lists:** List creation, renaming, and deletion are not implemented. Existing purchases cannot be edited or deleted through the UI.
- **UI placeholders:** The profile and notification buttons have no application behavior.

## Known issues

These issues are present in the source reviewed for this documentation:

1. **Startup stops with a `ReferenceError`.** Sample data calls `daysAgo()` before its `const` declaration is initialized. The default date also calls `today()` before its initialization. Move both helpers ahead of their first use, or use function declarations.
2. **Initial rendering is missing.** No startup calls populate the store filter, list counts, or purchase cards. After fixing helper initialization, call `updateSourceOptions()`, `updateListCounts()`, and `renderPurchases()` once the state and DOM references are ready.
3. **List selection references a missing element.** `selectList()` writes to `#active-list-label`, but that ID is absent from `index.html`. Add the intended element or remove/guard the write.

See the [technical explanation](./EXPLANATION.md#known-issues-and-repair-order) for repair order and further implementation details. This documentation update does not change the application code.

## Deployment and development

The existing workflow builds the repository root with Jekyll and deploys the result to GitHub Pages on pushes to `main` or manual dispatch. The app itself needs only static-file hosting; Jekyll is part of the deployment workflow, not a local development requirement.

There is no automated test suite or package script in this repository. For changes, follow the [manual verification checklist](./EXPLANATION.md#manual-verification) and keep documented behavior aligned with the code.
