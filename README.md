# PriceTrail

PriceTrail is a personal purchase journal that helps you remember what you bought, how much you paid, and where you bought it. Search past purchases to give your next buying decision some context: **is that really cheaper?**

The repository is named `wheredidmoneygo`; the website uses the **PriceTrail** brand.

[View the demo](https://tan-zt.github.io/wheredidmoneygo/)

> **Prototype:** This is a frontend demo with sample purchases. New purchases, custom lists, and attached images exist only in the current page session and are lost when the page is refreshed or closed.

## What you can do

- Record an item name, price in Singapore dollars (SGD), purchase date, store or platform, purchase type, and optional details.
- Organize purchases into multiple lists, including Shopping List, Home & Tech, Groceries, Gift Ideas, and your own custom lists.
- Search item names, details, and stores. Focus search with `Cmd + K` on macOS or `Ctrl + K` on other platforms.
- Combine list selection with filters for online or in-store purchases, store name, earliest purchase date, and maximum price.
- View matching purchases with the newest purchase dates first.
- See total spend, item count, and average purchase price for the current filtered view. Sidebar list counts reflect all purchases in each list, regardless of search filters.
- Attach an optional receipt or order screenshot through the file picker or drag and drop. Images are previewed locally, with a size limit of 10 MB per image.

The layout adapts to desktop and mobile screens. The interface also includes native modal dialogs, labelled form controls, live feedback, and reduced-motion styles.

## Run locally

No package installation, build step, API key, or environment file is required. The site uses plain HTML, CSS, and JavaScript.

1. Clone this repository and open its directory:

   ```sh
   git clone https://github.com/tan-zt/wheredidmoneygo.git
   cd wheredidmoneygo
   ```

2. Serve the directory with a static web server. For example, if Python 3 is installed:

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

3. Open [localhost:8000](http://localhost:8000) in a modern browser. Stop the server with `Ctrl + C`.

You can also open `index.html` directly for a quick preview. A local server provides a more representative development environment.

The page loads DM Sans and Manrope from Google Fonts, so those fonts require an internet connection. There are no third-party JavaScript libraries.

## Project structure

| File | Responsibility |
| --- | --- |
| `index.html` | Page structure, form fields, dialogs, and reusable purchase and list templates. |
| `style.css` | Visual styling, responsive layouts, and reduced-motion rules. |
| `main.js` | Sample data, page state, search and filtering, rendering, list creation, purchase submission, and image previews. |
| `README.md` | Project overview, local setup, limitations, and development guidance. |

`main.js` initializes the page after the HTML loads using the script's `defer` attribute. It keeps purchases in an in-memory array, reads the active list and filters, and renders matching cards from HTML templates. Adding a purchase refreshes the store options, list counts, results, and summary.

Purchase records contain an ID, item name, specifications, SGD price, purchase date, source type, source name, and list memberships. Optional screenshots use temporary browser object URLs. Source types are `online_platform` and `physical_store`.

## Current limits and data handling

- **No persistent storage:** There is no database, browser storage, account system, or cross-device sync. Each page load starts with seven sample purchases dated relative to the current day.
- **Local image handling:** Selected images are displayed through browser object URLs; the application does not upload them to a server or extract receipt text.
- **Manual purchase history:** The app does not fetch retailer prices, compare live offers, connect to bank accounts, or automatically identify better deals.
- **Limited record management:** Editing and deleting purchases, renaming or deleting lists, and importing or exporting data are not implemented.
- **Placeholder controls:** The notification and profile buttons are visual placeholders without connected functionality.
- **Single currency:** Prices are entered and displayed in SGD; currency conversion is not implemented.

## Development and verification

Keep page structure in `index.html`, presentation in `style.css`, and behavior in `main.js`. IDs, form field names, and `data-*` attributes connect the HTML to JavaScript; update their references together when changing them. Use text-safe DOM updates such as `textContent` for user-entered content.

There is no automated test suite or build pipeline configured in this repository. After changing the site, use this manual checklist:

1. Load the page and confirm the seven sample purchases and summary values appear without browser console errors.
2. Combine search, list, store, source type, date, and price filters. Check the empty state and both filter reset actions.
3. Create a custom list, check duplicate-name validation, and add a purchase to one or more lists. Confirm the relevant cards, counts, and totals update.
4. Preview and remove an image, try drag and drop, and verify that non-image files and images over 10 MB are rejected.
5. Check the layout at desktop and mobile widths, keyboard search, and dialog opening and closing.
6. Refresh the page and confirm that session additions disappear and sample data returns.

The three site files can be served by GitHub Pages or another static host without a build step. Keep their relative paths intact when publishing.

## AI-assisted development

This project is developed with AI-assisted coding. AI tools assist with writing, explaining, reviewing, and refining code and documentation. The developer remains responsible for understanding the implementation, reviewing generated changes, testing behavior, and deciding what is published.

AI assistance describes the development process. The current website does not include an AI-powered feature or call an AI API at runtime.

Created by **Tan Zi Ting** · 2026.
