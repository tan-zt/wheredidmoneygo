# Technical explanation

PriceTrail is the interface for `wheredidmoneygo`, a browser-based purchase journal. This guide explains the current code and the gaps a developer must address before treating it as a working journal.

For setup and a feature overview, see the [README](./README.md).

## Architecture

The application consists of three static files. There is no server-side application or build toolchain for local development.

| Layer | File | Role |
| --- | --- | --- |
| Structure | [`index.html`](./index.html) | Defines navigation, summaries, filters, a purchase form inside a native dialog, and a card template. Loads the script with `defer`. |
| Presentation | [`style.css`](./style.css) | Defines colors, typography, layouts, component states, and responsive rules. |
| Behavior | [`main.js`](./main.js) | Holds purchases in memory, reads controls, filters records, updates the DOM, and handles form and image events. |

Most state is held in the purchase array, a few JavaScript variables, and the current values of form/filter controls. There is no router, shared state library, database, or network API integration.

After the startup issues are repaired, the filtering and rendering path is:

```mermaid
flowchart TD
    Controls["Search, list, and filter controls"] --> Filter["getVisiblePurchases()"]
    Data["In-memory purchases"] --> Filter
    Filter --> Render["renderPurchases()"]
    Render --> Cards["Purchase cards and empty state"]
    Render --> Summary["Filtered totals and result count"]
```

Changing controls recalculates the visible records; it does not modify the stored purchases. Submitting the form adds a record, then updates store options, list counts, and the filtered view.

## Data model and state

`purchases` starts with seven sample records. Their dates are generated relative to the user's current local date, so the examples change with the day the script runs.

| Property | Type | Meaning |
| --- | --- | --- |
| `id` | `number` | Session-local identifier. New records use an incrementing `nextId`. |
| `item_name` | `string` | Item name shown on the card and included in search. |
| `specifications` | `string` | Optional details, such as model, size, or color; included in search. |
| `price_sgd` | `number` | Purchase price in Singapore dollars. |
| `purchase_date` | `string` | Calendar date in `YYYY-MM-DD` format. |
| `source_type` | `string` | `online_platform` or `physical_store`. |
| `source_name` | `string` | Store/platform name used for display, search, and the store filter. |
| `lists` | `string[]` | Zero or more predefined list names. One purchase may belong to several lists. |
| `screenshot_url` | `string`, optional | Browser object URL for an image selected during this page session. |
| `icon` | `string` | Fallback symbol/emoji when no image is present. |
| `art` | `string[]` | Background and foreground colors for the fallback artwork. |

New records have no creation timestamp. Their display order is based on `purchase_date`, not `id` or insertion time. IDs and image URLs are unsuitable as durable identifiers without a persistence design.

Other state includes `activeList` (initially `"all"`), `previewUrl` for an unsaved image, and `objectUrls`, a set tracking created image URLs. The `elements` object caches DOM references so handlers can reuse them.

## Filtering and summaries

`getVisiblePurchases()` combines every condition with logical AND:

| Condition | Rule |
| --- | --- |
| List | Include all records when `activeList` is `"all"`; otherwise require membership in that list. |
| Search | Trim and lowercase the query, then look for a substring across item name, specifications, and store name. |
| Source type | Match the selected source type exactly, when set. |
| Store | Match the selected store name exactly, when set. |
| Date | Include purchases **on or after** the selected date. There is no upper date bound. |
| Price | Include purchases **at or below** the maximum price. An empty input disables this condition; zero is an active limit. |

The resulting array is sorted by descending date. Lexicographic comparison works here because the date strings use zero-padded `YYYY-MM-DD` format. Filtering creates a new array, so sorting the visible results does not reorder `purchases`.

`renderPurchases()` rebuilds the card list through a `DocumentFragment` and `replaceChildren()`, toggles the empty state, and updates the result count and summaries:

- Total spend is the sum of the visible `price_sgd` values.
- Item count is the number of visible purchase records.
- Average purchase is total spend divided by that count, or zero when the view is empty.

All three summaries describe the current filtered view. In contrast, `updateListCounts()` counts memberships across the complete purchase array, independent of search and other filters. A record in two lists contributes to both list counts, but appears only once in **All purchases**.

`updateSourceOptions()` builds a sorted, deduplicated store dropdown from all purchases and preserves the previous selection when possible. The add-purchase form's `store-suggestions` datalist is separately hardcoded in HTML; it is not updated by this function.

## Rendering and date handling

`makePurchaseCard()` clones `#purchase-template` and fills in the item name, price, details, store, date, and list tag. Text values are inserted with `textContent`. The card displays the first list name and exposes the full list array through the tag's `title`; a record with no list is labeled “Unsorted.”

Prices use `Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD" })`. Dates use `Intl.DateTimeFormat("en-SG", ...)`. The date helpers offset a `Date` by its timezone offset before extracting the ISO date portion, preserving the user's local calendar date. They do not always use Singapore time: `en-SG` controls formatting, while the helpers use the device's local timezone.

For display, each date string is parsed at local noon using `T12:00:00`. There is no time-of-day field in a purchase. Prices are currently JavaScript floating-point numbers; a future implementation requiring exact monetary arithmetic should consider integer cents.

## Adding a purchase

`handleSubmit()` prevents normal form navigation and reads values with `FormData`.

1. Native HTML constraints require an item name, price, date, and store. The price input has a minimum of `0.01` and a step of `0.01`; item and store names have maximum lengths of 255 and 150 characters.
2. JavaScript rejects a price that is not finite or is at most zero.
3. The handler trims text fields, collects all checked `lists` values, assigns an ID, and copies the current `previewUrl` into the record.
4. It prepends the record to `purchases`, resets the form and date, clears the preview UI, updates store options and list counts, and rerenders.
5. The dialog stays open, shows a success message, and returns focus to the item-name field.

The active filters and list remain in place, so a successfully added purchase can be hidden from the current view. There is no requirement to choose a list. HTML `required` also does not reject a name containing only spaces before JavaScript trims it; explicit post-trim validation would be needed to close that gap.

## Image lifecycle

Selecting or dropping a file calls `handleScreenshotChange()`. It accepts files whose reported MIME type begins with `image/` and rejects sizes greater than `10 * 1024 * 1024` bytes (10 MiB). This is client-side validation, not an image upload or a server-side security check.

The handler creates an object URL with `URL.createObjectURL(file)` for preview. Replacing or removing a valid preview revokes that preview URL. On save, the URL moves into the purchase record and `previewUrl` becomes empty; the saved URL remains usable by the card for the page session.

No file bytes are sent to a backend by this code. Object URLs cannot be serialized as permanent image storage. The set of tracked URLs currently has no explicit page-level cleanup routine, and there is no purchase-deletion flow to revoke saved URLs. A future persistence feature would need to store image bytes, for example in IndexedDB, or upload them to an explicitly designed service.

## Interaction, styling, and accessibility

- Both search fields synchronize on input. `Ctrl+K` / `Cmd+K` focuses the journal search at widths of 760px or less, and the top search at larger widths.
- List navigation uses delegated click handlers and updates `aria-pressed` and the `is-active` class.
- Advanced filters use native `<details>` / `<summary>`. An outside click or Escape closes the popup; Escape also returns focus to its summary.
- The purchase form uses `<dialog>` and `showModal()`, with an explicit close button and a dialog-target click handler. Form labels, live status text, and decorative `aria-hidden` elements are present.
- Cards come from an HTML `<template>`. CSS includes visible focus treatment for several controls and a reduced-motion media query; this is not an accessibility audit.

Responsive rules are defined at 1120px, 930px, 760px, and 520px. They adjust layout, turn the sidebar into horizontal navigation, hide the top search on smaller screens, and stack summaries and filters. The store filter is hidden between 761px and 1120px, then shown again at 760px and below. Its selected value still affects filtering while hidden.

Google Fonts is the only external asset service referenced by the app's HTML. The script has no API request or analytics integration. The profile and notification controls are visual placeholders.

## Known issues and repair order

These findings describe the reviewed application source; the documentation change does not implement the repairs.

| Order | Issue | Effect and suggested repair |
| --- | --- | --- |
| 1 | Date helpers are called before initialization. | Building the sample array immediately calls `daysAgo()`, which is declared later with `const`. Execution stops with `ReferenceError: Cannot access 'daysAgo' before initialization`. The default-date assignment also uses `today()` before its declaration. Move both helpers before their first use or convert them to function declarations. `defer` ensures HTML parsing has finished; it does not change JavaScript initialization order. |
| 2 | No initial population/render calls. | Even after the helper fix, nothing initially calls `updateSourceOptions()`, `updateListCounts()`, or `renderPurchases()`. Add startup calls after state and DOM references are ready so the samples, counts, and store options appear on load. |
| 3 | Missing `#active-list-label`. | The HTML contains no matching element, so `elements.activeListLabel` is `null`. `selectList()` assigns its `textContent` before rerendering and throws. Add the intended label or remove/guard that assignment. |

Further refinements include explicit validation after trimming text fields, clearing stale previews when an invalid image is selected, and checking that the upload label's native activation and explicit click listener do not trigger duplicate file-picker behavior.

The first failure can be reproduced before any DOM access by running `node main.js` from the repository root. That command demonstrates the initialization error only; Node is not a supported runtime for the full browser application. `node --check main.js` checks syntax and will not detect this initialization problem.

## Manual verification

There is no automated test suite or package manifest. Once the startup and list-selection issues are fixed, serve the project locally using the [README instructions](./README.md#run-locally) and check:

1. **Initial load:** No console errors; seven samples, total spend **S$299.00**, and average **S$42.71**. List counts are Shopping List 4, Home & Tech 3, Groceries 1, and Gift Ideas 2.
2. **Search:** Searching `mug`, `350 ml`, or `Shopee` finds the ceramic mug. Confirm both search fields synchronize where visible.
3. **Combined filters:** In **All purchases**, choose **Online** and set maximum price to **20.00**. Only the mug remains. Verify date and maximum-price boundaries are inclusive.
4. **List selection and resets:** Switch between all predefined lists without errors. Confirm **Clear filters** keeps the selected list and the advanced **Reset** clears only date and price.
5. **New purchase:** Add a valid purchase with two list memberships. Verify its price, date, counts, and visibility under each list. Try submitting a zero price and leaving required fields empty.
6. **Images:** Select, replace, remove, and drop an image. Try a non-image and a file larger than 10 MiB. Check the preview and saved card thumbnail.
7. **Empty view:** Search for a nonexistent item. Confirm the empty state, zero count, zero total, and zero average.
8. **Keyboard and layout:** Check search shortcuts, dialog opening/closing, popup Escape behavior, keyboard focus, reduced motion, and desktop/mobile widths. Check the store filter's visibility at intermediate widths.
9. **Reload:** Confirm added records disappear and the seven samples return. This is the current session-only behavior.

## Deployment and next steps

The [GitHub Actions workflow](./.github/workflows/jekyll-gh-pages.yml) runs on pushes to `main` and manual dispatch. It checks out the repository, configures Pages, builds the root with Jekyll into `_site`, uploads the artifact, and deploys it to the `github-pages` environment. It does not run application tests. The frontend can also be served by any static host.

After repairing initialization and rendering, useful next steps are durable storage with a versioned schema, purchase editing/deletion, image cleanup, and focused tests of filtering and form validation. Automated price comparison, accounts, sync, and customizable lists would each require additional product and implementation work; none is part of the current app.
