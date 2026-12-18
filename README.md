# PriceTrail

A multi-million question residing in most people's head occasionally would be : "Where did my money go?".

Introducing PriceTrail, an app that helps you track purchases, and most importantly, if that item in your cart is cheaper compared to your past purchases! With PriceTrail, you can monitor spending against a budget, record where and when you bought each item, set discounts for each list (tax-rebates for example), and view amounts in your preferred currency. Search your purchase history to see what you paid before and make more informed buying decisions. 

Note: The repository is named `wheredidmoneygo`; the website uses the **PriceTrail** brand.

[View the demo](https://tan-zt.github.io/wheredidmoneygo/)

> **Prototype:** This is a frontend demo with sample purchases. Purchases, list changes, discounts, budgets, currency selections, and attached images exist only in the current page session and are lost when the page is refreshed or closed. The site uses plain HTML, CSS, and JavaScript.

## What you can do

- Record an item name, price, purchase date, store or platform, purchase type, and optional details. Choose an emoji for the purchase card or attach an image.
- Enter purchases and budgets in SGD, USD, EUR, GBP, MYR, AUD, CNY, JPY, HKD, or INR. Amounts are converted to SGD internally. Switch the display currency to see converted prices and totals alongside their SGD equivalents.
- Organize purchases into multiple lists, including Shopping List, Home & Tech, Groceries, Gift Ideas, and your own custom lists. Rename lists through their settings; Shopping List is the fixed default list.
- Search item names, details, and stores. Focus search with `Cmd + K` on macOS or `Ctrl + K` on other platforms.
- Combine list selection with filters for online or in-store purchases, store name, earliest purchase date, and maximum price.
- View matching purchases with the newest purchase dates first.
- See total spend and item count for the current filtered view. Sidebar list counts reflect all purchases in each list, regardless of search filters.
- Set or edit one budget with an amount, currency, and inclusive start and end dates. Track spending, remaining funds or overspending, and budget progress across all purchases in that date range, independently of list selection and search filters.
- Enable discounts in list settings: apply a percentage or fixed amount to the whole list, or configure individual item discounts. Cards show the original price and savings; filtered totals and the maximum-price filter use the selected list’s discounted prices. 
- Attach an optional receipt or order screenshot through the file picker or drag and drop. Images are previewed locally, with a size limit of 10 MB per image.

The layout adapts to desktop and mobile screens. The interface also includes native modal dialogs, labelled form controls, live feedback, and reduced-motion styles.

## Project structure

| File | Responsibility |
| --- | --- |
| `index.html` | Page structure, form fields, dialogs, and reusable purchase and list templates. |
| `style.css` | Visual styling, responsive layouts, and reduced-motion rules. |
| `main.js` | Sample data, page state, search and filtering, rendering, list creation, purchase submission, currency conversion, budgets, discounts, and image previews. |
| `README.md` | Project overview, local setup, limitations, and development guidance. |

`main.js` initializes the page after the HTML loads using the script's `defer` attribute. It keeps purchases in an in-memory array, reads the active list and filters, and renders matching cards from HTML templates. Adding a purchase refreshes the store options, list counts, results, and summary.

## Current limits and data handling + Future plans

- **No persistent storage:** There is no database, browser storage, account system, or cross-device sync. Each page load starts with seven sample purchases dated relative to the current day. [Database storage is in plans]
- **Local image handling:** Selected images are displayed through browser object URLs; the application does not upload them to a server or extract receipt text.
- **Manual purchase history:** The app does not fetch retailer prices, compare live offers, connect to bank accounts, or automatically identify better deals yet.
- **Limited record management:** Editing purchase details, deleting purchases or lists, and importing or exporting data are not implemented. List renaming and discount editing are available through list settings.
- **Reference currency conversion:** Conversion uses fetched reference rates, not historical purchase-date rates or payment-provider fees. Original entry currencies and amounts are not retained separately from the converted SGD values.

## AI-assisted development

This project is developed with AI-assisted coding. AI tools assist with writing, explaining, reviewing, and refining code and documentation. The developer remains responsible for understanding the implementation, reviewing generated changes, testing behavior, and deciding what is published.

AI assistance describes the development process. The current website does not include an AI-powered feature or call an AI API at runtime.

Created by **Tan Zi Ting** · 2026.
