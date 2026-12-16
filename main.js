// *********************** PriceTrail: page behaviour ***********************
// Reading guide:
// 1. Demo data and settings     5. List selection and creation
// 2. HTML elements             6. Purchase form and screenshots
// 3. Page state and dates      7. Event listeners (user actions)
// 4. Filtering and rendering   8. Startup

// 1. Demo data and settings **********************************************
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

// 2. HTML elements ******************************************************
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
  clearFiltersButton: document.querySelector("#clear-filters"),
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
  averageSpend: document.querySelector("#average-spend"),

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
};

// 3. Page state and date helpers *****************************************
// State means values that change as someone uses the page.
let activeListName = ALL_PURCHASES;
let screenshotPreviewUrl = "";
let nextPurchaseId = purchases.length + 1;

// Every rate is relative to SGD; stored purchase amounts always remain in SGD.
let selectedCurrency = "SGD";
let exchangeRates = { SGD: 1 };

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

// 4. Filtering and rendering ********************************************

// ***********************
// Function name: displayPrice(target, amountSGD)
// Objective: Show a price in the selected display currency.
// Explanation: Convert the stored SGD amount and add a smaller SGD equivalent below foreign prices.
// ***********************
function displayPrice(target, amountSGD) {
  const primary = document.createElement("span");
  primary.textContent = new Intl.NumberFormat("en-SG", {
    style: "currency", currency: selectedCurrency,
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
    const response = await fetch("https://api.frankfurter.app/latest?from=SGD", {
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Rates unavailable");
    const data = await response.json();
    for (const option of document.querySelector("#currency-select").options) {
      const rate = data.rates?.[option.value];
      if (Number.isFinite(rate) && rate > 0) exchangeRates[option.value] = rate;
    }
    if (!exchangeRates[requested]) throw new Error("Currency unavailable");
    document.querySelector("#currency-select").title = `Reference exchange rates as of ${data.date}`;
  }
}

// ***********************
// Function name: changeCurrency()
// Objective: Switch the displayed currency and refresh prices and totals.
// Explanation: Load the rate, convert the active price filter and redraw purchases;
// keep the previous currency selected if loading fails.
// ***********************
async function changeCurrency() {
  const chooser = document.querySelector("#currency-select");
  const status = document.querySelector("#currency-status");
  const requested = chooser.value;
  chooser.disabled = true;
  status.textContent = "Loading rates…";
  try {
    await loadExchangeRate(requested);
    const factor = exchangeRates[requested] / exchangeRates[selectedCurrency];
    for (const input of [elements.maxPriceFilter]) {
      if (input.value !== "") input.value = (Number(input.value) * factor).toFixed(2);
    }
    selectedCurrency = requested;
    document.querySelector("#summary-currency").textContent = `In ${selectedCurrency}`;
    for (const prefix of document.querySelectorAll(".popup-price-input > span")) {
      prefix.textContent = selectedCurrency;
    }
    elements.maxPriceFilter.setAttribute("aria-label", `Maximum price in ${selectedCurrency}`);
    status.textContent = "";
    renderPurchases();
  } catch {
    chooser.value = selectedCurrency;
    status.textContent = "Rates unavailable. Please try again.";
  } finally {
    chooser.disabled = false;
  }
}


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
      activeListName === ALL_PURCHASES || purchase.lists.includes(activeListName);
    const matchesSearch =
      searchQuery === "" || searchableText.includes(searchQuery);
    const matchesSourceType =
      sourceType === "" || purchase.source_type === sourceType;
    const matchesStore =
      sourceName === "" || purchase.source_name === sourceName;
    const matchesDate =
      earliestDate === "" || purchase.purchase_date >= earliestDate;
    const matchesPrice =
      maximumPrice === "" || purchase.price_sgd <= Number(maximumPrice) / exchangeRates[selectedCurrency];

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
    purchases.filter((purchase) => purchase.lists.includes(DEFAULT_LIST_NAME)).length,
  );

  // Read these spans again so newly created lists are included too.
  const customCounts = elements.customListNavigation.querySelectorAll(
    "[data-count-list]",
  );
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
  const card = elements.purchaseTemplate.content.firstElementChild.cloneNode(true);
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
  displayPrice(card.querySelector(".purchase-price"), purchase.price_sgd);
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
// Explanation: Add the prices, then divide by the count to get the average.
// ***********************
function updateSummary(visiblePurchases) {
  let totalSpend = 0;
  for (const purchase of visiblePurchases) {
    totalSpend += purchase.price_sgd;
  }

  let averageSpend = 0;
  if (visiblePurchases.length > 0) {
    averageSpend = totalSpend / visiblePurchases.length;
  }

  displayPrice(elements.totalSpend, totalSpend);
  elements.itemCount.textContent = String(visiblePurchases.length);
  displayPrice(elements.averageSpend, averageSpend);
}

// ***********************
// Function name: updateAdvancedFilterCount()
// Objective: Show how many date/price filters are active.
// Explanation: Count filled inputs and hide the badge when both are empty.
// ***********************
function updateAdvancedFilterCount() {
  let count = 0;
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
}

// 5. List selection and creation ****************************************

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
// Function name: getListNameError(listName)
// Objective: Check whether a proposed list name is allowed.
// Explanation: Return a message for blank, long, duplicate or reserved names;
// an empty string means the name is valid. Ignore case when comparing names.
// ***********************
function getListNameError(listName) {
  if (listName === "") {
    return "Enter a name for your list.";
  }
  if (listName.length > MAX_LIST_NAME_LENGTH) {
    return "Keep your list name to 40 characters or fewer.";
  }

  const lowercaseName = listName.toLocaleLowerCase();
  const duplicateMessage = "That list name is already in use. Choose another name.";
  if (lowercaseName === ALL_PURCHASES || lowercaseName === "all purchases") {
    return duplicateMessage;
  }

  for (const button of document.querySelectorAll("[data-list]")) {
    if (button.dataset.list.toLocaleLowerCase() === lowercaseName) {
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
  const button = elements.listButtonTemplate.content.firstElementChild.cloneNode(true);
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
  const option = elements.listOptionTemplate.content.firstElementChild.cloneNode(true);
  option.querySelector("input").value = listName;
  option.querySelector(".list-option-name").textContent = listName;
  return option;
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
  elements.listForm.reset();
  clearListError();
  elements.listDialog.showModal();
}

// ***********************
// Function name: handleCreateList(event)
// Objective: Validate and create a custom list without reloading the page.
// Explanation: Add its sidebar button and form checkbox, then select the new list.
// ***********************
function handleCreateList(event) {
  event.preventDefault();
  // trim() removes outer spaces; this expression merges repeated inner spaces.
  const listName = elements.listName.value.trim().replace(/\s+/g, " ");
  const errorMessage = getListNameError(listName);
  if (errorMessage !== "") {
    elements.listMessage.textContent = errorMessage;
    elements.listName.setAttribute("aria-invalid", "true");
    elements.listName.focus();
    return;
  }

  const button = makeListButton(listName);
  elements.customListNavigation.append(button);
  elements.purchaseListOptions.append(makeListOption(listName));
  elements.listDialog.close();
  selectList(listName);
  button.focus({ preventScroll: true });
  button.scrollIntoView({ block: "nearest", inline: "nearest" });
}

// 6. Purchase form and screenshots **************************************

// ***********************
// Function name: resetPurchaseCurrency()
// Objective: Default the purchase form currency to the top-bar selection.
// Explanation: Copy the display currency into the form selector and refresh its price label.
// ***********************
function resetPurchaseCurrency() {
  document.querySelector("#purchase-currency").value = selectedCurrency;
  updatePurchaseCurrencyLabel();
}

// ***********************
// Function name: updatePurchaseCurrencyLabel()
// Objective: Keep the purchase price accessibility label in sync with its currency.
// Explanation: Read the form currency independently of the top-bar display currency.
// ***********************
function updatePurchaseCurrencyLabel() {
  const currency = document.querySelector("#purchase-currency").value;
  document.querySelector("#price-sgd").setAttribute("aria-label", `Price in ${currency}`);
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
  screenshotPreviewUrl = URL.createObjectURL(file);
  elements.previewImage.src = screenshotPreviewUrl;
  elements.previewName.textContent = file.name;
  elements.imagePreview.hidden = false;
  setFormMessage("");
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
    setFormMessage("Could not load exchange rates. Please try saving again.", "error");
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
    icon: "✦",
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

// 7. Event listeners: responding to user actions *************************
// Handlers receive an event object describing what was clicked, typed or dropped.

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
// Function name: clearFilters()
// Objective: Clear search and all purchase filters.
// Explanation: Reset the input values while keeping the selected sidebar list.
// ***********************
function clearFilters() {
  elements.globalSearch.value = "";
  elements.purchaseSearch.value = "";
  elements.sourceTypeFilter.value = "";
  elements.sourceNameFilter.value = "";
  elements.dateFilter.value = "";
  elements.maxPriceFilter.value = "";
  renderPurchases();
}

// ***********************
// Function name: clearAdvancedFilters()
// Objective: Clear only the More filters popup's date and price fields.
// Explanation: Keep search, store, source type and selected list unchanged.
// ***********************
function clearAdvancedFilters() {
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
// Function name: setupEventListeners()
// Objective: Connect page controls to the functions above.
// Explanation: addEventListener() runs a handler when its named event happens.
// Short callbacks below handle simple actions such as closing a dialog.
// ***********************
function setupEventListeners() {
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
  elements.clearFiltersButton.addEventListener("click", clearFilters);
  elements.clearAdvancedFiltersButton.addEventListener("click", clearAdvancedFilters);
  elements.moreFilters.addEventListener("toggle", () => {
    elements.moreFiltersButton.setAttribute("aria-expanded", String(elements.moreFilters.open));
  });
  document.addEventListener("click", (event) => {
    if (!elements.moreFilters.contains(event.target)) {
      elements.moreFilters.open = false;
    }
  });

  // Create a list dialog.
  elements.openListButton.addEventListener("click", openListDialog);
  elements.closeListButton.addEventListener("click", () => elements.listDialog.close());
  elements.cancelListButton.addEventListener("click", () => elements.listDialog.close());
  elements.listName.addEventListener("input", clearListError);
  elements.listForm.addEventListener("submit", handleCreateList);

  // Add a purchase dialog (both Add a purchase buttons share this handler).
  const purchaseButtons = document.querySelectorAll("[data-open-purchase-dialog]");
  for (const button of purchaseButtons) {
    button.addEventListener("click", openPurchaseDialog);
  }
  elements.closePurchaseButton.addEventListener("click", () => elements.purchaseDialog.close());
  elements.purchaseDialog.addEventListener("click", (event) => {
    if (event.target === elements.purchaseDialog) {
      elements.purchaseDialog.close();
    }
  });
  elements.purchaseForm.addEventListener("submit", handlePurchaseSubmit);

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

// 8. Startup ***********************************************************

// ***********************
// Function name: initializePage()
// Objective: Prepare the form and display the initial demo purchases.
// Explanation: The script uses defer in index.html, so all HTML elements exist
// before this function connects events and renders the page.
// ***********************
function initializePage() {
  const purchaseCurrency = document.querySelector("#purchase-currency");
  purchaseCurrency.replaceChildren(...Array.from(document.querySelector("#currency-select").options, option => option.cloneNode(true)));
  purchaseCurrency.addEventListener("change", updatePurchaseCurrencyLabel);
  resetPurchaseCurrency();
  elements.purchaseDate.value = today();
  document.querySelector("#currency-select").addEventListener("change", changeCurrency);
  setupEventListeners();
  updateSourceOptions();
  updateListCounts();
  renderPurchases();
}

initializePage();