// *********************** PriceTrail: page behaviour ***********************
// Reading guide:
// 1. Data, constants and state   7. Budget functions
// 2. Cached HTML elements       8. Purchase form and picture functions
// 3. Date/currency functions     9. Input handlers
// 4. Filtering and rendering    10. Event listener registration
// 5. List/settings functions    11. Startup
// 6. Discount functions
// Variables inside functions remain local to the operation that uses them.

// 1. Data, constants and state ******************************

const purchases = [
  {
    id: 1,
    item_name: "Everyday canvas tote",
    specifications: "Natural cotton · roomy enough for market days",
    price_sgd: 28.9,
    purchase_date: daysAgo(1),
    source_type: "physical_store",
    source_name: "Muji",
    lists: ["Shopping List", "Home & Tech"],
    icon: "👜",
    art: ["#f3eadc", "#9d7c58"],
  },
  {
    id: 2,
    item_name: "Matcha ceramic mug",
    specifications: "Hand-glazed · soft sage · 350 ml",
    price_sgd: 19.5,
    purchase_date: daysAgo(3),
    source_type: "online_platform",
    source_name: "Shopee",
    lists: ["Shopping List", "Gift Ideas"],
    icon: "☕",
    art: ["#e8f0e2", "#779477"],
  },
  {
    id: 3,
    item_name: "Weekend market flowers",
    specifications: "Seasonal stems · peach and butter yellow",
    price_sgd: 24,
    purchase_date: daysAgo(5),
    source_type: "physical_store",
    source_name: "Tiong Bahru Market",
    lists: ["Shopping List"],
    icon: "🌷",
    art: ["#f7e9e4", "#cf8d7e"],
  },
  {
    id: 4,
    item_name: "Wireless earbuds",
    specifications: "Cloud white · noise cancelling · 2-year warranty",
    price_sgd: 129,
    purchase_date: daysAgo(8),
    source_type: "online_platform",
    source_name: "Lazada",
    lists: ["Home & Tech"],
    icon: "🎧",
    art: ["#e8edf4", "#8197ae"],
  },
  {
    id: 5,
    item_name: "Oat milk, barista blend",
    specifications: "1 L carton · pack of 3",
    price_sgd: 11.7,
    purchase_date: daysAgo(9),
    source_type: "physical_store",
    source_name: "FairPrice",
    lists: ["Groceries"],
    icon: "🥛",
    art: ["#f5eedb", "#af9462"],
  },
  {
    id: 6,
    item_name: "Linen weekend shirt",
    specifications: "Soft olive · size M · 100% linen",
    price_sgd: 69.9,
    purchase_date: daysAgo(12),
    source_type: "online_platform",
    source_name: "Uniqlo",
    lists: ["Shopping List", "Gift Ideas"],
    icon: "👕",
    art: ["#e9eee2", "#7d926b"],
  },
  {
    id: 7,
    item_name: "Little desk plant",
    specifications: "Pilea peperomioides · ceramic pot included",
    price_sgd: 16,
    purchase_date: daysAgo(16),
    source_type: "physical_store",
    source_name: "Tiong Bahru Market",
    lists: ["Home & Tech"],
    icon: "🪴",
    art: ["#e7f0e4", "#699266"],
  },
];

// Format prices and dates consistently for Singapore.
const currencyFormatter = new Intl.NumberFormat("en-SG", {
  style: "currency",
  currency: "SGD",
});
const dateFormatter = new Intl.DateTimeFormat("en-SG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

// Use named settings instead of repeating numbers and special list names.
const ALL_PURCHASES = "all";
const DEFAULT_LIST_NAME = "Shopping List";
const MAX_LIST_NAME_LENGTH = 40;
const MAX_SCREENSHOT_BYTES = 10 * 1024 * 1024; // 10 MB

// Session state: reset when the page reloads.
let activeListName = ALL_PURCHASES;
let screenshotPreviewUrl = "";
let nextPurchaseId = purchases.length + 1;
let budget = null;
const listDiscounts = new Map();
let editingItemDiscount = null;
let editingListName = null;

// Every rate is relative to SGD; stored purchase amounts always remain in SGD.
let selectedCurrency = "SGD";
const exchangeRates = { SGD: 1 };

// 2. Cached HTML elements ******************************

const elements = {
  // List navigation and counts.
  listNavigation: document.querySelector("#list-navigation"),
  customListNavigation: document.querySelector("#custom-list-navigation"),
  allCount: document.querySelector("#all-count"),
  shoppingCount: document.querySelector("#shopping-count"),
  activeListLabel: document.querySelector("#active-list-label"),
  listButtonTemplate: document.querySelector("#list-button-template"),
  listOptionTemplate: document.querySelector("#list-option-template"),

  // Search boxes and purchase filters.
  globalSearch: document.querySelector("#global-search"),
  purchaseSearch: document.querySelector("#purchase-search"),
  sourceTypeFilter: document.querySelector("#source-type-filter"),
  sourceNameFilter: document.querySelector("#source-name-filter"),
  dateFilter: document.querySelector("#date-filter"),
  maxPriceFilter: document.querySelector("#price-filter"),
  clearAdvancedFiltersButton: document.querySelector("#clear-advanced-filters"),
  moreFilters: document.querySelector(".more-filters"),
  moreFiltersButton: document.querySelector(".filter-button"),
  advancedFilterCount: document.querySelector("#advanced-filter-count"),

  // Purchase cards, empty results and summary cards.
  purchaseList: document.querySelector("#purchase-list"),
  purchaseTemplate: document.querySelector("#purchase-template"),
  emptyState: document.querySelector("#empty-state"),
  resultCount: document.querySelector("#result-count"),
  totalSpend: document.querySelector("#total-spend"),
  itemCount: document.querySelector("#item-count"),

  // Add a purchase dialog and form.
  purchaseDialog: document.querySelector("#purchase-dialog"),
  closePurchaseButton: document.querySelector("#close-purchase-dialog"),
  purchaseForm: document.querySelector("#purchase-form"),
  purchaseListOptions: document.querySelector("#purchase-list-options"),
  formMessage: document.querySelector("#form-message"),
  itemName: document.querySelector("#item-name"),
  purchaseDate: document.querySelector("#purchase-date"),

  // Screenshot upload and preview.
  screenshotInput: document.querySelector("#screenshot"),
  uploadZone: document.querySelector("#screenshot-upload-zone"),
  imagePreview: document.querySelector("#image-preview"),
  previewImage: document.querySelector("#preview-image"),
  previewName: document.querySelector("#preview-name"),
  removeImageButton: document.querySelector("#remove-image"),

  // Create a list dialog and form.
  listDialog: document.querySelector("#list-dialog"),
  openListButton: document.querySelector("#open-list-dialog"),
  closeListButton: document.querySelector("#close-list-dialog"),
  cancelListButton: document.querySelector("#cancel-list-dialog"),
  listForm: document.querySelector("#list-form"),
  listName: document.querySelector("#list-name"),
  listMessage: document.querySelector("#list-message"),
  listDialogTitle: document.querySelector("#list-dialog-title"),

  // Currency and purchase options.
  currencySelect: document.querySelector("#currency-select"),
  currencyStatus: document.querySelector("#currency-status"),
  summaryCurrency: document.querySelector("#summary-currency"),
  purchaseCurrency: document.querySelector("#purchase-currency"),
  priceSgd: document.querySelector("#price-sgd"),
  purchaseEmojiOptions: document.querySelector("#purchase-emoji-options"),

  // Budget.
  budgetRemaining: document.querySelector("#budget-remaining"),
  budgetStatus: document.querySelector("#budget-status"),
  budgetCard: document.querySelector(".budget-card"),
  budgetSpent: document.querySelector("#budget-spent"),
  budgetTotal: document.querySelector("#budget-total"),
  budgetProgress: document.querySelector("#budget-progress"),
  budgetDates: document.querySelector("#budget-dates"),
  budgetDetails: document.querySelector("#budget-details"),
  openBudgetDialog: document.querySelector("#open-budget-dialog"),
  budgetCurrency: document.querySelector("#budget-currency"),
  budgetAmount: document.querySelector("#budget-amount"),
  budgetStart: document.querySelector("#budget-start"),
  budgetEnd: document.querySelector("#budget-end"),
  budgetMessage: document.querySelector("#budget-message"),
  budgetDialog: document.querySelector("#budget-dialog"),
  budgetFields: document.querySelector("#budget-fields"),
  budgetForm: document.querySelector("#budget-form"),
  cancelBudgetDialog: document.querySelector("#cancel-budget-dialog"),
  closeBudgetDialog: document.querySelector("#close-budget-dialog"),

  // Discounts.
  enableListDiscounts: document.querySelector("#enable-list-discounts"),
  listDiscountScope: document.querySelector("#list-discount-scope"),
  listDiscountType: document.querySelector("#list-discount-type"),
  listDiscountValue: document.querySelector("#list-discount-value"),
  listDiscountSettings: document.querySelector("#list-discount-settings"),
  listDiscountValueFields: document.querySelector(
    "#list-discount-value-fields",
  ),
  listDiscountValueLabel: document.querySelector("#list-discount-value-label"),
  listDiscountHint: document.querySelector("#list-discount-hint"),
  listDiscountSummary: document.querySelector("#list-discount-summary"),
  itemDiscountType: document.querySelector("#item-discount-type"),
  itemDiscountValue: document.querySelector("#item-discount-value"),
  itemDiscountValueLabel: document.querySelector("#item-discount-value-label"),
  itemDiscountName: document.querySelector("#item-discount-name"),
  itemDiscountMessage: document.querySelector("#item-discount-message"),
  itemDiscountDialog: document.querySelector("#item-discount-dialog"),
  itemDiscountForm: document.querySelector("#item-discount-form"),
  closeItemDiscount: document.querySelector("#close-item-discount"),
  cancelItemDiscount: document.querySelector("#cancel-item-discount"),
};

// 3. Functions — dates and currency ******************************

// ***********************
// Function name: formatLocalDate(date)
// Objective: Format a local date for HTML date inputs.
// Explanation: Adjust for the timezone before taking the YYYY-MM-DD part.
// ***********************
function formatLocalDate(date) {
  const timezoneOffset = date.getTimezoneOffset() * 60_000;
  const localDate = new Date(date.getTime() - timezoneOffset);
  return localDate.toISOString().slice(0, 10);
}

// ***********************
// Function name: today()
// Objective: Get today's date as YYYY-MM-DD.
// Explanation: Reuse the local date formatter for the current date and time.
// ***********************
function today() {
  return formatLocalDate(new Date());
}

// ***********************
// Function name: daysAgo(numberOfDays)
// Objective: Give the demo purchases dates relative to today.
// Explanation: Move a date back by the requested number of days, then format it.
// ***********************
function daysAgo(numberOfDays) {
  const date = new Date();
  date.setDate(date.getDate() - numberOfDays);
  return formatLocalDate(date);
}

// ***********************
// Function name: displayPrice(target, amountSGD)
// Objective: Show a price in the selected display currency.
// Explanation: Convert the stored SGD amount and add a smaller SGD equivalent below foreign prices.
// ***********************
function displayPrice(target, amountSGD) {
  const primary = document.createElement("span");
  primary.textContent = new Intl.NumberFormat("en-SG", {
    style: "currency",
    currency: selectedCurrency,
  }).format(amountSGD * exchangeRates[selectedCurrency]);
  target.replaceChildren(primary);
  if (selectedCurrency !== "SGD") {
    const equivalent = document.createElement("small");
    equivalent.className = "price-equivalent";
    equivalent.textContent = `(${currencyFormatter.format(amountSGD)} SGD)`;
    target.append(equivalent);
  }
}

// ***********************
// Function name: loadExchangeRate(requested)
// Objective: Load and cache the exchange rate for a requested currency.
// Explanation: Fetch SGD-based reference rates only when the requested rate is missing,
// and reject unavailable responses so callers can show an error.
// ***********************
async function loadExchangeRate(requested) {
  if (!exchangeRates[requested]) {
    const response = await fetch(
      "https://api.frankfurter.app/latest?from=SGD",
      {
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!response.ok) throw new Error("Rates unavailable");
    const data = await response.json();
    for (const option of elements.currencySelect.options) {
      const rate = data.rates?.[option.value];
      if (Number.isFinite(rate) && rate > 0) exchangeRates[option.value] = rate;
    }
    if (!exchangeRates[requested]) throw new Error("Currency unavailable");
    elements.currencySelect.title = `Reference exchange rates as of ${data.date}`;
  }
}

// ***********************
// Function name: changeCurrency()
// Objective: Switch the displayed currency and refresh prices and totals.
// Explanation: Load the rate, convert the active price filter and redraw purchases;
// keep the previous currency selected if loading fails.
// ***********************
async function changeCurrency() {
  const chooser = elements.currencySelect;
  const status = elements.currencyStatus;
  const requested = chooser.value;
  chooser.disabled = true;
  status.textContent = "Loading rates…";
  try {
    await loadExchangeRate(requested);
    const factor = exchangeRates[requested] / exchangeRates[selectedCurrency];
    for (const input of [elements.maxPriceFilter]) {
      if (input.value !== "")
        input.value = (Number(input.value) * factor).toFixed(2);
    }
    selectedCurrency = requested;
    elements.summaryCurrency.textContent = `In ${selectedCurrency}`;
    for (const prefix of document.querySelectorAll(
      ".popup-price-input > span",
    )) {
      prefix.textContent = selectedCurrency;
    }
    elements.maxPriceFilter.setAttribute(
      "aria-label",
      `Maximum price in ${selectedCurrency}`,
    );
    status.textContent = "";
    renderPurchases();
  } catch {
    chooser.value = selectedCurrency;
    status.textContent = "Rates unavailable. Please try again.";
  } finally {
    chooser.disabled = false;
  }
}

// 4. Functions — filtering and rendering ******************************

// ***********************
// Function name: getVisiblePurchases()
// Objective: Find purchases that match the selected list and filters.
// Explanation: filter() keeps matching purchases; sort() puts newer dates first.
// ***********************
function getVisiblePurchases() {
  const searchQuery = elements.purchaseSearch.value.trim().toLocaleLowerCase();
  const sourceType = elements.sourceTypeFilter.value;
  const sourceName = elements.sourceNameFilter.value;
  const earliestDate = elements.dateFilter.value;
  const maximumPrice = elements.maxPriceFilter.value;

  const matchingPurchases = purchases.filter((purchase) => {
    const searchableText = [
      purchase.item_name,
      purchase.specifications,
      purchase.source_name,
    ]
      .join(" ")
      .toLocaleLowerCase();

    // An empty filter accepts every value for that field.
    const matchesList =
      activeListName === ALL_PURCHASES ||
      purchase.lists.includes(activeListName);
    const matchesSearch =
      searchQuery === "" || searchableText.includes(searchQuery);
    const matchesSourceType =
      sourceType === "" || purchase.source_type === sourceType;
    const matchesStore =
      sourceName === "" || purchase.source_name === sourceName;
    const matchesDate =
      earliestDate === "" || purchase.purchase_date >= earliestDate;
    const matchesPrice =
      maximumPrice === "" ||
      getDiscountedPrice(purchase).price <=
        Number(maximumPrice) / exchangeRates[selectedCurrency];

    return (
      matchesList &&
      matchesSearch &&
      matchesSourceType &&
      matchesStore &&
      matchesDate &&
      matchesPrice
    );
  });

  // YYYY-MM-DD strings sort in the same order as their calendar dates.
  matchingPurchases.sort((left, right) => {
    return right.purchase_date.localeCompare(left.purchase_date);
  });

  return matchingPurchases;
}

// ***********************
// Function name: updateSourceOptions()
// Objective: Fill the store filter with the stores in our purchase data.
// Explanation: Collect unique names, sort them, and preserve the current choice.
// ***********************
function updateSourceOptions() {
  const selectedSource = elements.sourceNameFilter.value;
  const storeNames = [];

  for (const purchase of purchases) {
    if (!storeNames.includes(purchase.source_name)) {
      storeNames.push(purchase.source_name);
    }
  }
  storeNames.sort((left, right) => left.localeCompare(right));

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Any store";
  elements.sourceNameFilter.replaceChildren(placeholder);

  for (const storeName of storeNames) {
    const option = document.createElement("option");
    option.value = storeName;
    option.textContent = storeName;
    elements.sourceNameFilter.append(option);
  }

  if (storeNames.includes(selectedSource)) {
    elements.sourceNameFilter.value = selectedSource;
  }
}

// ***********************
// Function name: updateListCounts()
// Objective: Show how many purchases belong to each sidebar list.
// Explanation: Counts use all purchases, even when search filters hide some cards.
// ***********************
function updateListCounts() {
  elements.allCount.textContent = String(purchases.length);
  elements.shoppingCount.textContent = String(
    purchases.filter((purchase) => purchase.lists.includes(DEFAULT_LIST_NAME))
      .length,
  );

  // Read these spans again so newly created lists are included too.
  const customCounts =
    elements.customListNavigation.querySelectorAll("[data-count-list]");
  for (const count of customCounts) {
    // data-count-list in HTML becomes dataset.countList in JavaScript.
    const listName = count.dataset.countList;
    const matchingPurchases = purchases.filter((purchase) => {
      return purchase.lists.includes(listName);
    });
    count.textContent = String(matchingPurchases.length);
  }
}

// ***********************
// Function name: makePurchaseCard(purchase)
// Objective: Build one purchase card from the HTML template.
// Explanation: cloneNode(true) copies the template and its children; textContent
// safely inserts names and details as text, including characters such as < or &.
// ***********************
function makePurchaseCard(purchase) {
  const card =
    elements.purchaseTemplate.content.firstElementChild.cloneNode(true);
  const artwork = card.querySelector(".purchase-art");

  if (purchase.screenshot_url) {
    const thumbnail = document.createElement("img");
    thumbnail.src = purchase.screenshot_url;
    thumbnail.alt = "";
    artwork.append(thumbnail);
  } else {
    const artworkColours = purchase.art || ["#edf2e9", "#69856c"];
    artwork.textContent = purchase.icon || "✦";
    artwork.style.setProperty("--art-bg", artworkColours[0] || "#edf2e9");
    artwork.style.setProperty("--art-color", artworkColours[1] || "#69856c");
  }

  card.querySelector(".purchase-name").textContent = purchase.item_name;
  const discount = getDiscountedPrice(purchase);
  const priceElement = card.querySelector(".purchase-price");
  displayPrice(priceElement, discount.price);
  if (discount.savings > 0) {
    const original = document.createElement("del");
    original.className = "original-price";
    original.setAttribute("aria-label", "Original price");
    displayPrice(original, purchase.price_sgd);
    priceElement.append(original);
    const label = document.createElement("small");
    label.className = "discount-badge";
    label.textContent =
      discount.rule.type === "percent"
        ? `${discount.rule.value}% off `
        : "Fixed discount ";
    const saved = document.createElement("span");
    displayPrice(saved, discount.savings);
    saved.firstElementChild.textContent = `(${saved.firstElementChild.textContent} saved)`;
    label.append(saved);
    priceElement.append(label);
  }
  const discountConfig = listDiscounts.get(activeListName);
  if (discountConfig?.scope === "item") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "item-discount-button";
    button.textContent = discount.rule ? "Edit discount" : "Add discount";
    button.setAttribute(
      "aria-label",
      `${button.textContent} for ${purchase.item_name}`,
    );
    button.dataset.purchaseId = String(purchase.id);
    card.querySelector(".purchase-copy").append(button);
  }
  card.querySelector(".purchase-details").textContent =
    purchase.specifications || "No extra details added";
  card.querySelector(".purchase-source").textContent = purchase.source_name;

  const dateLabel = card.querySelector(".purchase-date");
  dateLabel.dateTime = purchase.purchase_date;
  dateLabel.textContent = dateFormatter.format(
    new Date(`${purchase.purchase_date}T12:00:00`),
  );

  const listTag = card.querySelector(".purchase-list-tag");
  listTag.textContent = purchase.lists[0] || "Unsorted";
  listTag.title = purchase.lists.join(", ");
  return card;
}

// ***********************
// Function name: updateSummary(visiblePurchases)
// Objective: Update totals for the purchases currently shown.
// Explanation: Add the prices and show the number of matching purchases.
// ***********************
function updateSummary(visiblePurchases) {
  let totalSpend = 0;
  for (const purchase of visiblePurchases) {
    totalSpend += getDiscountedPrice(purchase).price;
  }

  displayPrice(elements.totalSpend, totalSpend);
  elements.itemCount.textContent = String(visiblePurchases.length);
  updateBudgetCard();
}

// ***********************
// Function name: updateAdvancedFilterCount()
// Objective: Show how many date/price filters are active.
// Explanation: Count all active popup filters and hide the badge when none are selected.
// ***********************
function updateAdvancedFilterCount() {
  let count =
    Number(elements.sourceTypeFilter.value !== "") +
    Number(elements.sourceNameFilter.value !== "");
  if (elements.dateFilter.value !== "") {
    count += 1;
  }
  if (elements.maxPriceFilter.value !== "") {
    count += 1;
  }

  elements.advancedFilterCount.textContent = String(count);
  elements.advancedFilterCount.hidden = count === 0;
}

// ***********************
// Function name: renderPurchases()
// Objective: Refresh the purchase cards, empty message and summary.
// Explanation: Build the matching cards in a temporary fragment, then replace
// the displayed list. The fragment lets us insert all cards in one step.
// ***********************
function renderPurchases() {
  const visiblePurchases = getVisiblePurchases();
  const cards = document.createDocumentFragment();
  for (const purchase of visiblePurchases) {
    cards.append(makePurchaseCard(purchase));
  }

  elements.purchaseList.replaceChildren(cards);
  elements.purchaseList.hidden = visiblePurchases.length === 0;
  elements.emptyState.hidden = visiblePurchases.length > 0;
  elements.resultCount.textContent = String(visiblePurchases.length);
  updateSummary(visiblePurchases);
  updateAdvancedFilterCount();
  updateListDiscountSummary();
}

// 5. Functions — lists and settings ******************************

// ***********************
// Function name: selectList(listName)
// Objective: Change the list being viewed.
// Explanation: Update state, mark the active navigation button and redraw cards.
// ***********************
function selectList(listName) {
  activeListName = listName;
  const buttons = document.querySelectorAll("[data-list]");
  for (const button of buttons) {
    const isActive = button.dataset.list === activeListName;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }

  if (activeListName === ALL_PURCHASES) {
    elements.activeListLabel.textContent = "A little history goes a long way.";
  } else {
    elements.activeListLabel.textContent = `A little history from ${activeListName}.`;
  }
  renderPurchases();
}

// ***********************
// Function name: selectPurchaseList()
// Objective: Default a new purchase to the list currently being viewed.
// Explanation: In All purchases, use Shopping List; otherwise use the active list.
// ***********************
function selectPurchaseList() {
  let selectedList = activeListName;
  if (activeListName === ALL_PURCHASES) {
    selectedList = DEFAULT_LIST_NAME;
  }

  const checkboxes = elements.purchaseListOptions.querySelectorAll("input");
  for (const checkbox of checkboxes) {
    checkbox.checked = checkbox.value === selectedList;
  }
}

// ***********************
// Function name: getListNameError(listName, ignoredListName = null)
// Objective: Check whether a proposed list name is allowed.
// Explanation: Return a message for blank, long, duplicate or reserved names;
// an empty string means the name is valid. Ignore case when comparing names.
// ***********************
function getListNameError(listName, ignoredListName = null) {
  if (listName === "") {
    return "Enter a name for your list.";
  }
  if (listName.length > MAX_LIST_NAME_LENGTH) {
    return "Keep your list name to 40 characters or fewer.";
  }

  const lowercaseName = listName.toLocaleLowerCase();
  const duplicateMessage =
    "That list name is already in use. Choose another name.";
  if (lowercaseName === ALL_PURCHASES || lowercaseName === "all purchases") {
    return duplicateMessage;
  }

  for (const button of document.querySelectorAll("[data-list]")) {
    if (
      button.dataset.list !== ignoredListName &&
      button.dataset.list.toLocaleLowerCase() === lowercaseName
    ) {
      return duplicateMessage;
    }
  }
  return "";
}

// ***********************
// Function name: makeListButton(listName)
// Objective: Build a sidebar button for a new list.
// Explanation: Copy #list-button-template and fill in its label and count key.
// ***********************
function makeListButton(listName) {
  const button =
    elements.listButtonTemplate.content.firstElementChild.cloneNode(true);
  button.dataset.list = listName;
  button.title = listName;
  button.querySelector(".nav-list-name").textContent = listName;
  button.querySelector(".nav-count").dataset.countList = listName;
  return button;
}

// ***********************
// Function name: makeListOption(listName)
// Objective: Build a checkbox for the purchase form's list picker.
// Explanation: Copy #list-option-template and use the name as its label and value.
// ***********************
function makeListOption(listName) {
  const option =
    elements.listOptionTemplate.content.firstElementChild.cloneNode(true);
  option.querySelector("input").value = listName;
  option.querySelector(".list-option-name").textContent = listName;
  return option;
}

// ***********************
// Function name: makeCustomListRow(button)
// Objective: Give each custom list its own settings action.
// Explanation: Keep navigation and settings as separate keyboard-accessible buttons;
// read the live list name so renamed lists always open the correct settings.
// ***********************
function makeCustomListRow(button) {
  const row = document.createElement("div");
  row.className = "custom-list-row";
  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "list-settings-button";
  settings.textContent = "⚙";
  settings.setAttribute("aria-label", `Settings for ${button.dataset.list}`);
  settings.setAttribute("aria-haspopup", "dialog");
  settings.setAttribute("aria-controls", "list-dialog");
  row.append(button, settings);
  return row;
}

// ***********************
// Function name: clearListError()
// Objective: Remove an old list validation message.
// Explanation: Clear both the visible text and the input's accessibility state.
// ***********************
function clearListError() {
  elements.listMessage.textContent = "";
  elements.listName.removeAttribute("aria-invalid");
}

// ***********************
// Function name: openListDialog()
// Objective: Open an empty Create a list form.
// Explanation: Reset the previous entry and error before showing the modal dialog.
// ***********************
function openListDialog() {
  editingListName = null;
  elements.listDialogTitle.textContent = "Create a list";
  elements.closeListButton.setAttribute(
    "aria-label",
    "Close create list dialog",
  );
  elements.listForm.querySelector('[type="submit"]').textContent =
    "Create list";
  elements.listForm.reset();
  clearListError();
  updateListDiscountFields();
  elements.listDialog.showModal();
}

// ***********************
// Function name: openListSettings(listName)
// Objective: Edit a custom list's name and discount configuration.
// Explanation: Reuse the creation dialog, prefill saved settings and show fixed
// amounts in the current currency without changing anything until the user saves.
// ***********************
function openListSettings(listName) {
  openListDialog();
  editingListName = listName;
  elements.listDialogTitle.textContent = "List settings";
  elements.closeListButton.setAttribute(
    "aria-label",
    "Close list settings dialog",
  );
  elements.listForm.querySelector('[type="submit"]').textContent =
    "Save changes";
  elements.listName.value = listName;
  const config = listDiscounts.get(listName);
  elements.enableListDiscounts.checked = !!config;
  elements.listDiscountScope.value = config?.scope || "list";
  elements.listDiscountType.value = config?.type || "percent";
  elements.listDiscountValue.value = config
    ? config.type === "fixed"
      ? (config.value * exchangeRates[selectedCurrency]).toFixed(2)
      : config.value
    : "";
  updateListDiscountFields();
  elements.listName.focus();
}

// ***********************
// Function name: renameCustomList(oldName, newName)
// Objective: Rename a list everywhere without losing purchases or discounts.
// Explanation: Update memberships, navigation, counts and form options together;
// migrate the existing discount configuration to the new list key.
// ***********************
function renameCustomList(oldName, newName) {
  const button = Array.from(
    elements.customListNavigation.querySelectorAll("[data-list]"),
  ).find((button) => button.dataset.list === oldName);
  button.dataset.list = newName;
  button.title = newName;
  button.querySelector(".nav-list-name").textContent = newName;
  button.querySelector(".nav-count").dataset.countList = newName;
  button.parentElement
    .querySelector(".list-settings-button")
    .setAttribute("aria-label", `Settings for ${newName}`);
  for (const purchase of purchases) {
    purchase.lists = purchase.lists.map((name) =>
      name === oldName ? newName : name,
    );
  }
  for (const input of elements.purchaseListOptions.querySelectorAll("input")) {
    if (input.value === oldName) {
      input.value = newName;
      input.parentElement.lastElementChild.textContent = newName;
    }
  }
  if (listDiscounts.has(oldName)) {
    const config = listDiscounts.get(oldName);
    listDiscounts.delete(oldName);
    listDiscounts.set(newName, config);
  }
  return button;
}

// ***********************
// Function name: handleCreateList(event)
// Objective: Create a list or save its name and discount settings.
// Explanation: Validate before changing state, retain existing per-item rules
// when updating settings, and refresh the selected list after saving.
// ***********************
function handleCreateList(event) {
  event.preventDefault();
  const listName = elements.listName.value.trim().replace(/\s+/g, " ");
  const errorMessage = getListNameError(listName, editingListName);
  if (errorMessage) {
    elements.listMessage.textContent = errorMessage;
    elements.listName.setAttribute("aria-invalid", "true");
    elements.listName.focus();
    return;
  }

  const previous = listDiscounts.get(editingListName);
  let config = null;
  if (elements.enableListDiscounts.checked) {
    const scope = elements.listDiscountScope.value;
    const type = elements.listDiscountType.value;
    const value = Number(elements.listDiscountValue.value);
    if (
      scope === "list" &&
      (!Number.isFinite(value) ||
        value <= 0 ||
        (type === "percent" && value > 100))
    ) {
      elements.listMessage.textContent =
        "Enter a positive discount (up to 100 for percentages).";
      return;
    }
    config = {
      scope,
      type,
      value: type === "fixed" ? value / exchangeRates[selectedCurrency] : value,
      items: previous?.items || new Map(),
    };
  }

  let button;
  if (editingListName !== null) {
    button = renameCustomList(editingListName, listName);
  } else {
    button = makeListButton(listName);
    elements.customListNavigation.append(makeCustomListRow(button));
    elements.purchaseListOptions.append(makeListOption(listName));
  }
  if (config) listDiscounts.set(listName, config);
  else listDiscounts.delete(listName);
  editingListName = null;
  elements.listDialog.close();
  updateListCounts();
  selectList(listName);
  button.focus({ preventScroll: true });
  button.scrollIntoView({ block: "nearest", inline: "nearest" });
}

// 6. Functions — discounts ******************************

// ***********************
// Function name: getDiscountedPrice(purchase, listName = activeListName)
// Objective: Calculate a purchase's price within a specified list.
// Explanation: Preserve original SGD prices; apply per-item rules or split a
// fixed whole-list discount proportionally using every member, independent of filters.
// ***********************
function getDiscountedPrice(purchase, listName = activeListName) {
  const config = purchase.lists.includes(listName)
    ? listDiscounts.get(listName)
    : null;
  const rule =
    config?.scope === "item" ? config.items.get(purchase.id) : config;
  if (!rule) return { price: purchase.price_sgd, savings: 0, rule: null };
  let savings;
  if (rule.type === "percent") {
    savings = (purchase.price_sgd * rule.value) / 100;
  } else if (config.scope === "list") {
    const total = purchases
      .filter((item) => item.lists.includes(listName))
      .reduce((sum, item) => sum + item.price_sgd, 0);
    savings = total > 0 ? (rule.value * purchase.price_sgd) / total : 0;
  } else {
    savings = rule.value;
  }
  savings = Math.min(purchase.price_sgd, Math.max(0, savings));
  return { price: purchase.price_sgd - savings, savings, rule };
}

// ***********************
// Function name: getBudgetPurchasePrice(purchase)
// Objective: Count each purchase once after its best applicable list discount.
// Explanation: Compare discounted prices across memberships without stacking rules;
// the result is independent of the active list and never exceeds the original price.
// ***********************
function getBudgetPurchasePrice(purchase) {
  return purchase.lists.reduce(
    (lowest, listName) =>
      Math.min(lowest, getDiscountedPrice(purchase, listName).price),
    purchase.price_sgd,
  );
}

// ***********************
// Function name: updateListDiscountFields()
// Objective: Show only relevant controls when creating or editing list discounts.
// Explanation: Disable unused inputs so hidden fields do not block form validation.
// ***********************
function updateListDiscountFields() {
  const enabled = elements.enableListDiscounts.checked;
  const settings = elements.listDiscountSettings;
  settings.hidden = !enabled;
  settings.disabled = !enabled;
  const perItem = elements.listDiscountScope.value === "item";
  elements.listDiscountValueFields.hidden = perItem;
  elements.listDiscountType.disabled = !enabled || perItem;
  const value = elements.listDiscountValue;
  value.disabled = !enabled || perItem;
  const percent = elements.listDiscountType.value === "percent";
  value.max = percent ? "100" : "";
  elements.listDiscountValueLabel.textContent = percent
    ? "Discount (%)"
    : `Discount (${selectedCurrency})`;
  elements.listDiscountHint.textContent = perItem
    ? "Use Add discount on each item after adding purchases to this list."
    : "Applies to the whole list. A fixed discount is split proportionally across all items.";
}

// ***********************
// Function name: updateListDiscountSummary()
// Objective: Explain the active list's discount and total savings above its items.
// Explanation: Show savings across the full list so filtering never reallocates discounts.
// ***********************
function updateListDiscountSummary() {
  const summary = elements.listDiscountSummary;
  const config = listDiscounts.get(activeListName);
  summary.hidden = !config;
  if (!config) return;
  const members = purchases.filter((item) =>
    item.lists.includes(activeListName),
  );
  const savings = members.reduce(
    (sum, item) => sum + getDiscountedPrice(item).savings,
    0,
  );
  const description = document.createElement("span");
  description.textContent =
    config.scope === "item"
      ? "Individual item discounts"
      : config.type === "percent"
        ? `${config.value}% off the whole list`
        : "Fixed discount on the whole list";
  if (config.scope === "list" && config.type === "fixed") {
    description.append(": ");
    const configuredAmount = document.createElement("span");
    displayPrice(configuredAmount, config.value);
    description.append(configuredAmount);
  }
  const amount = document.createElement("span");
  amount.className = "list-discount-savings";
  amount.append("List savings: ");
  const price = document.createElement("span");
  displayPrice(price, savings);
  amount.append(price);
  summary.replaceChildren(description, amount);
}

// ***********************
// Function name: updateItemDiscountFields()
// Objective: Label and constrain the selected item discount type.
// Explanation: Percentages cannot exceed 100; fixed discounts use the display currency.
// ***********************
function updateItemDiscountFields() {
  const percent = elements.itemDiscountType.value === "percent";
  elements.itemDiscountValue.max = percent ? "100" : "";
  elements.itemDiscountValueLabel.textContent = percent
    ? "Discount (%)"
    : `Discount (${selectedCurrency})`;
}

// ***********************
// Function name: openItemDiscountDialog(purchase)
// Objective: Set or edit one item's discount in the current list.
// Explanation: Remember the list and purchase ID, and convert fixed SGD values for editing.
// ***********************
function openItemDiscountDialog(purchase) {
  const rule = listDiscounts.get(activeListName).items.get(purchase.id);
  editingItemDiscount = { listName: activeListName, purchaseId: purchase.id };
  elements.itemDiscountName.textContent = `${purchase.item_name} · ${activeListName}`;
  elements.itemDiscountType.value = rule?.type || "percent";
  elements.itemDiscountValue.value = rule
    ? rule.type === "fixed"
      ? (rule.value * exchangeRates[selectedCurrency]).toFixed(2)
      : rule.value
    : "";
  elements.itemDiscountMessage.textContent = "";
  updateItemDiscountFields();
  elements.itemDiscountDialog.showModal();
  elements.itemDiscountValue.focus();
}

// ***********************
// Function name: handleItemDiscountSubmit(event)
// Objective: Save or remove an individual discount without changing other lists.
// Explanation: Validate the amount, store fixed discounts in SGD and refresh prices and totals.
// ***********************
function handleItemDiscountSubmit(event) {
  event.preventDefault();
  if (!editingItemDiscount) return;
  const type = elements.itemDiscountType.value;
  const value = Number(elements.itemDiscountValue.value);
  if (
    !Number.isFinite(value) ||
    value < 0 ||
    (type === "percent" && value > 100)
  ) {
    elements.itemDiscountMessage.textContent =
      "Enter a valid discount (0–100 for percentages).";
    return;
  }
  const items = listDiscounts.get(editingItemDiscount.listName).items;
  if (value === 0) items.delete(editingItemDiscount.purchaseId);
  else
    items.set(editingItemDiscount.purchaseId, {
      type,
      value: type === "fixed" ? value / exchangeRates[selectedCurrency] : value,
    });
  elements.itemDiscountDialog.close();
  editingItemDiscount = null;
  renderPurchases();
}

// 7. Functions — budget ******************************

// ***********************
// Function name: updateBudgetCard()
// Objective: Show spending and remaining budget for the chosen date range.
// Explanation: Include all purchases on both boundary dates, independently of filters,
// using each purchase's best list discount once, then convert SGD amounts for display.
// ***********************
function updateBudgetCard() {
  if (!budget) return;
  const spent = purchases
    .filter(
      (purchase) =>
        purchase.purchase_date >= budget.start &&
        purchase.purchase_date <= budget.end,
    )
    .reduce((sum, purchase) => sum + getBudgetPurchasePrice(purchase), 0);
  const remaining = budget.amountSGD - spent;
  displayPrice(elements.budgetRemaining, Math.abs(remaining));
  elements.budgetStatus.textContent =
    remaining < 0 ? "Over budget" : "Remaining in your budget";
  elements.budgetCard.classList.toggle("is-over-budget", remaining < 0);
  displayPrice(elements.budgetSpent, spent);
  displayPrice(elements.budgetTotal, budget.amountSGD);
  const progress = elements.budgetProgress;
  progress.value = Math.min(100, (spent / budget.amountSGD) * 100);
  progress.setAttribute(
    "aria-valuetext",
    `${Math.round((spent / budget.amountSGD) * 100)}% of budget used`,
  );
  const formatDate = (value) =>
    dateFormatter.format(new Date(`${value}T12:00:00`));
  elements.budgetDates.textContent = `${formatDate(budget.start)} – ${formatDate(budget.end)} · All purchases, after discounts`;
  elements.budgetDetails.hidden = false;
  elements.openBudgetDialog.textContent = "Edit budget";
}

// ***********************
// Function name: openBudgetDialog()
// Objective: Open the budget form with saved values or this month's dates.
// Explanation: Default to the display currency and convert the saved SGD budget for editing.
// ***********************
function openBudgetDialog() {
  const now = new Date();
  elements.budgetCurrency.value = selectedCurrency;
  elements.budgetAmount.value = budget
    ? (budget.amountSGD * exchangeRates[selectedCurrency]).toFixed(2)
    : "";
  elements.budgetStart.value =
    budget?.start ||
    formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));
  elements.budgetEnd.value =
    budget?.end ||
    formatLocalDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
  elements.budgetMessage.textContent = "";
  elements.budgetDialog.showModal();
  elements.budgetAmount.focus();
}

// ***********************
// Function name: handleBudgetSubmit(event)
// Objective: Validate and save a budget amount and inclusive date range.
// Explanation: Store the budget in SGD after loading its currency rate; preserve
// the form and existing budget if validation or the network request fails.
// ***********************
async function handleBudgetSubmit(event) {
  event.preventDefault();
  const fields = elements.budgetFields;
  if (fields.disabled) return;
  const data = new FormData(event.currentTarget);
  const amount = Number(data.get("amount"));
  const start = String(data.get("start"));
  const end = String(data.get("end"));
  const currency = String(data.get("currency"));
  const message = elements.budgetMessage;
  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !start ||
    !end ||
    start > end
  ) {
    message.textContent =
      "Enter a positive budget and an end date on or after the start date.";
    return;
  }
  fields.disabled = true;
  message.textContent = "Saving budget…";
  try {
    await loadExchangeRate(currency);
    budget = { amountSGD: amount / exchangeRates[currency], start, end };
    updateBudgetCard();
    elements.budgetDialog.close();
  } catch {
    message.textContent =
      "Could not load exchange rates. Please try saving again.";
  } finally {
    fields.disabled = false;
  }
}

// 8. Functions — purchase form and pictures ******************************

// ***********************
// Function name: resetPurchaseCurrency()
// Objective: Default the purchase form currency to the top-bar selection.
// Explanation: Copy the display currency into the form selector and refresh its price label.
// ***********************
function resetPurchaseCurrency() {
  elements.purchaseCurrency.value = selectedCurrency;
  updatePurchaseCurrencyLabel();
}

// ***********************
// Function name: updatePurchaseCurrencyLabel()
// Objective: Keep the purchase price accessibility label in sync with its currency.
// Explanation: Read the form currency independently of the top-bar display currency.
// ***********************
function updatePurchaseCurrencyLabel() {
  const currency = elements.purchaseCurrency.value;
  elements.priceSgd.setAttribute("aria-label", `Price in ${currency}`);
}

// ***********************
// Function name: setFormMessage(message, kind)
// Objective: Show purchase form feedback, or clear it with an empty message.
// Explanation: The is-success / is-error CSS classes choose the message colour.
// ***********************
function setFormMessage(message, kind = "success") {
  elements.formMessage.textContent = message;
  elements.formMessage.className = `form-message is-${kind}`;
}

// ***********************
// Function name: openPurchaseDialog()
// Objective: Open the purchase form with the active list selected.
// Explanation: showModal() displays the dialog; focus() puts the cursor in its name field.
// ***********************
function openPurchaseDialog() {
  if (!elements.purchaseDialog.open) {
    selectPurchaseList();
    resetPurchaseCurrency();
    elements.purchaseDialog.showModal();
  }
  elements.itemName.focus({ preventScroll: true });
}

// ***********************
// Function name: resetScreenshotFields()
// Objective: Empty the screenshot input and hide its preview.
// Explanation: This only resets the form display; a saved card can still use its image URL.
// ***********************
function resetScreenshotFields() {
  elements.screenshotInput.value = "";
  elements.previewImage.removeAttribute("src");
  elements.previewName.textContent = "";
  elements.imagePreview.hidden = true;
}

// ***********************
// Function name: clearScreenshotPreview()
// Objective: Remove the unsaved screenshot and release its temporary URL.
// Explanation: revokeObjectURL() frees an image URL that no saved purchase uses.
// ***********************
function clearScreenshotPreview() {
  if (screenshotPreviewUrl !== "") {
    URL.revokeObjectURL(screenshotPreviewUrl);
    screenshotPreviewUrl = "";
  }
  resetScreenshotFields();
}

// ***********************
// Function name: handlePurchaseEmojiChange(event)
// Objective: Use the selected emoji as the purchase picture.
// Explanation: Selecting an emoji removes any unsaved photo and releases its URL.
// ***********************
function handlePurchaseEmojiChange(event) {
  if (event.target.matches('input[name="purchase_emoji"]')) {
    clearScreenshotPreview();
  }
}

// ***********************
// Function name: handleScreenshotChange()
// Objective: Validate and preview a selected screenshot.
// Explanation: Accept images up to 10 MB and create a temporary browser URL for display.
// ***********************
function handleScreenshotChange() {
  const file = elements.screenshotInput.files[0];
  if (!file) {
    return;
  }

  if (!file.type.startsWith("image/")) {
    elements.screenshotInput.value = "";
    setFormMessage("Choose an image file to preview.", "error");
    return;
  }
  if (file.size > MAX_SCREENSHOT_BYTES) {
    elements.screenshotInput.value = "";
    setFormMessage("That image is over 10 MB. Choose a smaller one.", "error");
    return;
  }

  if (screenshotPreviewUrl !== "") {
    URL.revokeObjectURL(screenshotPreviewUrl);
  }
  for (const option of elements.purchaseForm.querySelectorAll(
    'input[name="purchase_emoji"]',
  )) {
    option.checked = false;
  }
  screenshotPreviewUrl = URL.createObjectURL(file);
  elements.previewImage.src = screenshotPreviewUrl;
  elements.previewName.textContent = file.name;
  elements.imagePreview.hidden = false;
  setFormMessage("");
}

// ***********************
// Function name: handleScreenshotDrop(event)
// Objective: Accept the first file dropped onto the screenshot upload area.
// Explanation: Transfer it into the file input, then reuse the normal preview handler.
// ***********************
function handleScreenshotDrop(event) {
  event.preventDefault();
  elements.uploadZone.classList.remove("is-dragging");
  const file = event.dataTransfer.files[0];
  if (!file) {
    return;
  }

  const fileTransfer = new DataTransfer();
  fileTransfer.items.add(file);
  elements.screenshotInput.files = fileTransfer.files;
  handleScreenshotChange();
}

// ***********************
// Function name: handlePurchaseSubmit(event)
// Objective: Save a purchase from the form without reloading the page.
// Explanation: FormData reads inputs by their HTML name attributes. Save the
// values, reset the form and update the page. The demo has no database.
// ***********************
async function handlePurchaseSubmit(event) {
  event.preventDefault();
  const formData = new FormData(elements.purchaseForm);
  const currency = String(formData.get("currency"));
  const submitButton = elements.purchaseForm.querySelector('[type="submit"]');
  if (submitButton.disabled) return;
  submitButton.disabled = true;
  try {
    await loadExchangeRate(currency);
  } catch {
    setFormMessage(
      "Could not load exchange rates. Please try saving again.",
      "error",
    );
    return;
  } finally {
    submitButton.disabled = false;
  }
  const price = Number(formData.get("price_sgd")) / exchangeRates[currency];
  if (!Number.isFinite(price) || price <= 0) {
    setFormMessage(`Enter a price greater than zero in ${currency}.`, "error");
    return;
  }

  const purchase = {
    id: nextPurchaseId,
    item_name: String(formData.get("item_name")).trim(),
    specifications: String(formData.get("specifications")).trim(),
    price_sgd: price,
    purchase_date: String(formData.get("purchase_date") || today()),
    source_type: String(formData.get("source_type")),
    source_name: String(formData.get("source_name")).trim(),
    lists: formData.getAll("lists"),
    screenshot_url: screenshotPreviewUrl,
    icon: String(formData.get("purchase_emoji") || "✦"),
    art: ["#e9f1e4", "#668b68"],
  };
  nextPurchaseId += 1;
  purchases.unshift(purchase);

  // The saved purchase now owns this URL, so do not revoke it when resetting.
  screenshotPreviewUrl = "";
  elements.purchaseForm.reset();
  resetPurchaseCurrency();
  selectPurchaseList();
  elements.purchaseDate.value = today();
  resetScreenshotFields();
  updateSourceOptions();
  updateListCounts();
  renderPurchases();
  setFormMessage("Saved to your purchase journal.", "success");
  elements.itemName.focus({ preventScroll: true });
}

// 9. Functions — input handlers ******************************

// ***********************
// Function name: handleListNavigation(event)
// Objective: Select whichever list button was clicked.
// Explanation: closest() finds the button even when its child icon was clicked.
// Listening on the navigation container also handles buttons added later.
// ***********************
function handleListNavigation(event) {
  const button = event.target.closest("[data-list]");
  if (button) {
    selectList(button.dataset.list);
  }
}

// ***********************
// Function name: handleListSettingsClick(event)
// Objective: Open settings for a custom list, including newly created lists.
// Explanation: Delegate from the navigation container and read the current name after renaming.
// ***********************
function handleListSettingsClick(event) {
  const settings = event.target.closest(".list-settings-button");
  if (settings)
    openListSettings(
      settings.parentElement.querySelector("[data-list]").dataset.list,
    );
}

// ***********************
// Function name: handleItemDiscountClick(event)
// Objective: Open the discount editor for a purchase in the active list.
// Explanation: Delegate from the purchase list so re-rendered cards need no new event listeners.
// ***********************
function handleItemDiscountClick(event) {
  const button = event.target.closest(".item-discount-button");
  if (!button) return;
  const purchase = purchases.find(
    (purchase) => String(purchase.id) === button.dataset.purchaseId,
  );
  if (purchase) openItemDiscountDialog(purchase);
}

// ***********************
// Function name: handleSearchInput(event)
// Objective: Keep the header and purchase search boxes in sync.
// Explanation: Copy the edited value into both boxes, then refresh the cards.
// ***********************
function handleSearchInput(event) {
  const searchText = event.target.value;
  elements.globalSearch.value = searchText;
  elements.purchaseSearch.value = searchText;
  renderPurchases();
}

// ***********************
// Function name: clearAdvancedFilters()
// Objective: Reset all four controls in the Filters popup.
// Explanation: Keep the search text and selected list while clearing source, store, date and price.
// ***********************
function clearAdvancedFilters() {
  elements.sourceTypeFilter.value = "";
  elements.sourceNameFilter.value = "";
  elements.dateFilter.value = "";
  elements.maxPriceFilter.value = "";
  renderPurchases();
}

// ***********************
// Function name: handleKeyboardShortcut(event)
// Objective: Support Escape for filters and Ctrl/Cmd + K for search.
// Explanation: Use the purchase search when the smaller screen hides the header search.
// ***********************
function handleKeyboardShortcut(event) {
  if (event.key === "Escape" && elements.moreFilters.open) {
    elements.moreFilters.open = false;
    elements.moreFiltersButton.focus();
    return;
  }

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (window.matchMedia("(max-width: 760px)").matches) {
      elements.purchaseSearch.focus();
    } else {
      elements.globalSearch.focus();
    }
  }
}

// 10. Event listeners ******************************

// ***********************
// Function name: setupEventListeners()
// Objective: Connect page controls to the functions above.
// Explanation: addEventListener() runs a handler when its named event happens.
// Short callbacks below handle simple actions such as closing a dialog.
// ***********************
function setupEventListeners() {
  // Currency selection and dynamic list/item actions.
  elements.currencySelect.addEventListener("change", changeCurrency);
  elements.purchaseCurrency.addEventListener(
    "change",
    updatePurchaseCurrencyLabel,
  );
  elements.customListNavigation.addEventListener(
    "click",
    handleListSettingsClick,
  );
  elements.purchaseList.addEventListener("click", handleItemDiscountClick);

  // Sidebar lists and search boxes.
  elements.listNavigation.addEventListener("click", handleListNavigation);
  elements.customListNavigation.addEventListener("click", handleListNavigation);
  elements.globalSearch.addEventListener("input", handleSearchInput);
  elements.purchaseSearch.addEventListener("input", handleSearchInput);

  // Purchase filters and their popup.
  const filterInputs = [
    elements.sourceTypeFilter,
    elements.sourceNameFilter,
    elements.dateFilter,
    elements.maxPriceFilter,
  ];
  for (const input of filterInputs) {
    input.addEventListener("input", renderPurchases);
    input.addEventListener("change", renderPurchases);
  }
  elements.clearAdvancedFiltersButton.addEventListener(
    "click",
    clearAdvancedFilters,
  );
  elements.moreFilters.addEventListener("toggle", () => {
    elements.moreFiltersButton.setAttribute(
      "aria-expanded",
      String(elements.moreFilters.open),
    );
  });
  document.addEventListener("click", (event) => {
    if (!elements.moreFilters.contains(event.target)) {
      elements.moreFilters.open = false;
    }
  });

  // Budget setup dialog.
  elements.openBudgetDialog.addEventListener("click", openBudgetDialog);
  for (const button of [
    elements.closeBudgetDialog,
    elements.cancelBudgetDialog,
  ]) {
    button.addEventListener("click", () => elements.budgetDialog.close());
  }
  elements.budgetDialog.addEventListener("click", (event) => {
    if (event.target === elements.budgetDialog) elements.budgetDialog.close();
  });
  elements.budgetForm.addEventListener("submit", handleBudgetSubmit);

  // Create a list dialog.
  elements.openListButton.addEventListener("click", openListDialog);
  elements.closeListButton.addEventListener("click", () =>
    elements.listDialog.close(),
  );
  elements.cancelListButton.addEventListener("click", () =>
    elements.listDialog.close(),
  );
  elements.listName.addEventListener("input", clearListError);
  elements.listForm.addEventListener("submit", handleCreateList);
  for (const input of [
    elements.enableListDiscounts,
    elements.listDiscountScope,
    elements.listDiscountType,
  ]) {
    input.addEventListener("change", updateListDiscountFields);
  }
  elements.itemDiscountType.addEventListener(
    "change",
    updateItemDiscountFields,
  );
  elements.itemDiscountForm.addEventListener(
    "submit",
    handleItemDiscountSubmit,
  );
  for (const button of [
    elements.closeItemDiscount,
    elements.cancelItemDiscount,
  ]) {
    button.addEventListener("click", () => elements.itemDiscountDialog.close());
  }
  elements.itemDiscountDialog.addEventListener("click", (event) => {
    if (event.target === elements.itemDiscountDialog)
      elements.itemDiscountDialog.close();
  });

  // Add a purchase dialog (both Add a purchase buttons share this handler).
  const purchaseButtons = document.querySelectorAll(
    "[data-open-purchase-dialog]",
  );
  for (const button of purchaseButtons) {
    button.addEventListener("click", openPurchaseDialog);
  }
  elements.closePurchaseButton.addEventListener("click", () =>
    elements.purchaseDialog.close(),
  );
  elements.purchaseDialog.addEventListener("click", (event) => {
    if (event.target === elements.purchaseDialog) {
      elements.purchaseDialog.close();
    }
  });
  elements.purchaseForm.addEventListener("submit", handlePurchaseSubmit);

  elements.purchaseEmojiOptions.addEventListener(
    "change",
    handlePurchaseEmojiChange,
  );

  // The upload label's for="screenshot" opens the file chooser without JavaScript.
  elements.screenshotInput.addEventListener("change", handleScreenshotChange);
  elements.removeImageButton.addEventListener("click", clearScreenshotPreview);
  elements.uploadZone.addEventListener("dragover", (event) => {
    event.preventDefault(); // Allow a file to be dropped here.
    elements.uploadZone.classList.add("is-dragging");
  });
  elements.uploadZone.addEventListener("dragleave", () => {
    elements.uploadZone.classList.remove("is-dragging");
  });
  elements.uploadZone.addEventListener("drop", handleScreenshotDrop);
  document.addEventListener("keydown", handleKeyboardShortcut);
}

// 11. Startup ******************************

// ***********************
// Function name: initializePage()
// Objective: Prepare the form and display the initial demo purchases.
// Explanation: The script uses defer in index.html, so all HTML elements exist
// before this function connects events and renders the page.
// ***********************
function initializePage() {
  const purchaseCurrency = elements.purchaseCurrency;
  purchaseCurrency.replaceChildren(
    ...Array.from(elements.currencySelect.options, (option) =>
      option.cloneNode(true),
    ),
  );
  elements.budgetCurrency.replaceChildren(
    ...Array.from(elements.currencySelect.options, (option) =>
      option.cloneNode(true),
    ),
  );
  resetPurchaseCurrency();
  elements.purchaseDate.value = today();
  for (const button of Array.from(
    elements.customListNavigation.querySelectorAll("[data-list]"),
  )) {
    button.children[1].classList.add("nav-list-name");
    const nextSibling = button.nextSibling;
    const row = makeCustomListRow(button);
    elements.customListNavigation.insertBefore(row, nextSibling);
  }
  setupEventListeners();
  updateSourceOptions();
  updateListCounts();
  renderPurchases();
}

initializePage();
