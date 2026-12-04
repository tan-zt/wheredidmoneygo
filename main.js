const today = () => {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
};

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
};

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

const currency = new Intl.NumberFormat("en-SG", {
  style: "currency",
  currency: "SGD",
});
const dateFormatter = new Intl.DateTimeFormat("en-SG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const elements = {
  allCount: document.querySelector("#all-count"),
  advancedFilterCount: document.querySelector("#advanced-filter-count"),
  averageSpend: document.querySelector("#average-spend"),
  clearAdvancedFilters: document.querySelector("#clear-advanced-filters"),
  clearFilters: document.querySelector("#clear-filters"),
  customListCounts: document.querySelectorAll("[data-count-list]"),
  dateFilter: document.querySelector("#date-filter"),
  emptyState: document.querySelector("#empty-state"),
  form: document.querySelector("#purchase-form"),
  formMessage: document.querySelector("#form-message"),
  globalSearch: document.querySelector("#global-search"),
  imagePreview: document.querySelector("#image-preview"),
  itemCount: document.querySelector("#item-count"),
  itemName: document.querySelector("#item-name"),
  listNavigation: document.querySelector("#list-navigation"),
  localSearch: document.querySelector("#purchase-search"),
  maxPriceFilter: document.querySelector("#price-filter"),
  moreFilters: document.querySelector(".more-filters"),
  previewImage: document.querySelector("#preview-image"),
  previewName: document.querySelector("#preview-name"),
  purchaseDate: document.querySelector("#purchase-date"),
  purchaseDialog: document.querySelector("#purchase-dialog"),
  purchaseList: document.querySelector("#purchase-list"),
  purchaseTemplate: document.querySelector("#purchase-template"),
  resultCount: document.querySelector("#result-count"),
  screenshot: document.querySelector("#screenshot"),
  sourceNameFilter: document.querySelector("#source-name-filter"),
  sourceTypeFilter: document.querySelector("#source-type-filter"),
  totalSpend: document.querySelector("#total-spend"),
  activeListLabel: document.querySelector("#active-list-label"),
};

let activeList = "all";
let previewUrl = "";
let nextId = purchases.length + 1;
const objectUrls = new Set();
elements.purchaseDate.value = today();

function getVisiblePurchases() {
  const query = elements.localSearch.value.trim().toLocaleLowerCase();
  const sourceType = elements.sourceTypeFilter.value;
  const sourceName = elements.sourceNameFilter.value;
  const earliestDate = elements.dateFilter.value;
  const maxPrice = elements.maxPriceFilter.value;

  return purchases
    .filter((purchase) => {
      const matchesList =
        activeList === "all" || purchase.lists.includes(activeList);
      const searchableText = [
        purchase.item_name,
        purchase.specifications,
        purchase.source_name,
      ]
        .join(" ")
        .toLocaleLowerCase();
      const matchesQuery = !query || searchableText.includes(query);
      const matchesSourceType =
        !sourceType || purchase.source_type === sourceType;
      const matchesSourceName =
        !sourceName || purchase.source_name === sourceName;
      const matchesDate =
        !earliestDate || purchase.purchase_date >= earliestDate;
      const matchesPrice =
        maxPrice === "" || purchase.price_sgd <= Number(maxPrice);

      return (
        matchesList &&
        matchesQuery &&
        matchesSourceType &&
        matchesSourceName &&
        matchesDate &&
        matchesPrice
      );
    })
    .sort((left, right) =>
      right.purchase_date.localeCompare(left.purchase_date),
    );
}

function updateSourceOptions() {
  const selectedSource = elements.sourceNameFilter.value;
  const sources = [...new Set(purchases.map((purchase) => purchase.source_name))]
    .sort((left, right) => left.localeCompare(right));
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Any store";
  elements.sourceNameFilter.replaceChildren(placeholder);

  for (const source of sources) {
    const option = document.createElement("option");
    option.value = source;
    option.textContent = source;
    elements.sourceNameFilter.append(option);
  }

  if (sources.includes(selectedSource)) {
    elements.sourceNameFilter.value = selectedSource;
  }
}

function updateListCounts() {
  elements.allCount.textContent = String(purchases.length);
  document.querySelector("#shopping-count").textContent = String(
    purchases.filter((purchase) => purchase.lists.includes("Shopping List"))
      .length,
  );

  for (const count of elements.customListCounts) {
    const listName = count.dataset.countList;
    count.textContent = String(
      purchases.filter((purchase) => purchase.lists.includes(listName)).length,
    );
  }
}

function makePurchaseCard(purchase) {
  const card = elements.purchaseTemplate.content.firstElementChild.cloneNode(true);
  const art = card.querySelector(".purchase-art");
  const image = purchase.screenshot_url;

  if (image) {
    const thumbnail = document.createElement("img");
    thumbnail.src = image;
    thumbnail.alt = "";
    art.append(thumbnail);
  } else {
    art.textContent = purchase.icon || "✦";
    art.style.setProperty("--art-bg", purchase.art?.[0] || "#edf2e9");
    art.style.setProperty("--art-color", purchase.art?.[1] || "#69856c");
  }

  card.querySelector(".purchase-name").textContent = purchase.item_name;
  card.querySelector(".purchase-price").textContent = currency.format(
    purchase.price_sgd,
  );
  card.querySelector(".purchase-details").textContent =
    purchase.specifications || "No extra details added";
  card.querySelector(".purchase-source").textContent = purchase.source_name;

  const time = card.querySelector(".purchase-date");
  time.dateTime = purchase.purchase_date;
  time.textContent = dateFormatter.format(
    new Date(`${purchase.purchase_date}T12:00:00`),
  );

  const listTag = card.querySelector(".purchase-list-tag");
  listTag.textContent = purchase.lists[0] || "Unsorted";
  listTag.title = purchase.lists.join(", ");
  return card;
}

function renderPurchases() {
  const activeAdvancedFilters = [
    elements.dateFilter.value,
    elements.maxPriceFilter.value,
  ].filter(Boolean).length;
  elements.advancedFilterCount.textContent = String(activeAdvancedFilters);
  elements.advancedFilterCount.hidden = activeAdvancedFilters === 0;

  const visiblePurchases = getVisiblePurchases();
  const fragment = document.createDocumentFragment();

  for (const purchase of visiblePurchases) {
    fragment.append(makePurchaseCard(purchase));
  }

  elements.purchaseList.replaceChildren(fragment);
  elements.emptyState.hidden = visiblePurchases.length > 0;
  elements.purchaseList.hidden = visiblePurchases.length === 0;
  elements.resultCount.textContent = String(visiblePurchases.length);

  const total = visiblePurchases.reduce(
    (sum, purchase) => sum + purchase.price_sgd,
    0,
  );
  elements.totalSpend.textContent = currency.format(total);
  elements.itemCount.textContent = String(visiblePurchases.length);
  elements.averageSpend.textContent = currency.format(
    visiblePurchases.length ? total / visiblePurchases.length : 0,
  );
}

function selectList(listName) {
  activeList = listName;

  for (const button of document.querySelectorAll("[data-list]")) {
    const isActive = button.dataset.list === activeList;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }

  elements.activeListLabel.textContent =
    activeList === "all"
      ? "A little history goes a long way."
      : `A little history from ${activeList}.`;
  renderPurchases();
}

function setFormMessage(message, kind = "success") {
  elements.formMessage.textContent = message;
  elements.formMessage.className = `form-message is-${kind}`;
}

function clearScreenshotPreview() {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    objectUrls.delete(previewUrl);
    previewUrl = "";
  }

  elements.screenshot.value = "";
  elements.previewImage.removeAttribute("src");
  elements.previewName.textContent = "";
  elements.imagePreview.hidden = true;
}

function handleScreenshotChange() {
  const file = elements.screenshot.files?.[0];
  if (!file) {
    return;
  }

  if (!file.type.startsWith("image/")) {
    elements.screenshot.value = "";
    setFormMessage("Choose an image file to preview.", "error");
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    elements.screenshot.value = "";
    setFormMessage("That image is over 10 MB. Choose a smaller one.", "error");
    return;
  }

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    objectUrls.delete(previewUrl);
  }
  previewUrl = URL.createObjectURL(file);
  objectUrls.add(previewUrl);
  elements.previewImage.src = previewUrl;
  elements.previewName.textContent = file.name;
  elements.imagePreview.hidden = false;
  elements.formMessage.textContent = "";
  elements.formMessage.className = "form-message";
}

function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(elements.form);
  const listNames = formData.getAll("lists");
  const price = Number(formData.get("price_sgd"));

  if (!Number.isFinite(price) || price <= 0) {
    setFormMessage("Enter a price greater than S$0.00.", "error");
    return;
  }

  const purchase = {
    id: nextId++,
    item_name: String(formData.get("item_name")).trim(),
    specifications: String(formData.get("specifications")).trim(),
    price_sgd: price,
    purchase_date: String(formData.get("purchase_date") || today()),
    source_type: String(formData.get("source_type")),
    source_name: String(formData.get("source_name")).trim(),
    lists: listNames.map(String),
    screenshot_url: previewUrl,
    icon: "✦",
    art: ["#e9f1e4", "#668b68"],
  };

  purchases.unshift(purchase);
  previewUrl = "";
  elements.form.reset();
  elements.purchaseDate.value = today();
  elements.imagePreview.hidden = true;
  elements.previewImage.removeAttribute("src");
  elements.previewName.textContent = "";
  updateSourceOptions();
  updateListCounts();
  setFormMessage("Saved to your purchase journal.", "success");
  renderPurchases();

  elements.itemName.focus({ preventScroll: true });
}

elements.listNavigation.addEventListener("click", (event) => {
  const button = event.target.closest("[data-list]");
  if (button) {
    selectList(button.dataset.list);
  }
});

document
  .querySelector("#custom-list-navigation")
  .addEventListener("click", (event) => {
    const button = event.target.closest("[data-list]");
    if (button) {
      selectList(button.dataset.list);
    }
  });

elements.globalSearch.addEventListener("input", () => {
  elements.localSearch.value = elements.globalSearch.value;
  renderPurchases();
});

elements.localSearch.addEventListener("input", () => {
  elements.globalSearch.value = elements.localSearch.value;
  renderPurchases();
});

for (const filter of [
  elements.sourceTypeFilter,
  elements.sourceNameFilter,
  elements.dateFilter,
  elements.maxPriceFilter,
]) {
  filter.addEventListener("input", renderPurchases);
  filter.addEventListener("change", renderPurchases);
}

elements.clearFilters.addEventListener("click", () => {
  elements.globalSearch.value = "";
  elements.localSearch.value = "";
  elements.sourceTypeFilter.value = "";
  elements.sourceNameFilter.value = "";
  elements.dateFilter.value = "";
  elements.maxPriceFilter.value = "";
  renderPurchases();
});

elements.clearAdvancedFilters.addEventListener("click", () => {
  elements.dateFilter.value = "";
  elements.maxPriceFilter.value = "";
  renderPurchases();
});

elements.moreFilters.addEventListener("toggle", () => {
  elements.moreFilters
    .querySelector("summary")
    .setAttribute("aria-expanded", String(elements.moreFilters.open));
});

document.addEventListener("click", (event) => {
  if (
    elements.moreFilters.open &&
    !elements.moreFilters.contains(event.target)
  ) {
    elements.moreFilters.open = false;
  }
});

elements.form.addEventListener("submit", handleSubmit);
elements.screenshot.addEventListener("change", handleScreenshotChange);
document.querySelector("#remove-image").addEventListener("click", () => {
  clearScreenshotPreview();
});

for (const opener of document.querySelectorAll("[data-open-purchase-dialog]")) {
  opener.addEventListener("click", () => {
    if (!elements.purchaseDialog.open) {
      elements.purchaseDialog.showModal();
    }
    elements.itemName.focus({ preventScroll: true });
  });
}

document
  .querySelector("#close-purchase-dialog")
  .addEventListener("click", () => {
    elements.purchaseDialog.close();
  });

elements.purchaseDialog.addEventListener("click", (event) => {
  if (event.target === elements.purchaseDialog) {
    elements.purchaseDialog.close();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && elements.moreFilters.open) {
    elements.moreFilters.open = false;
    elements.moreFilters.querySelector("summary").focus();
    return;
  }

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    const search =
      window.matchMedia("(max-width: 760px)").matches
        ? elements.localSearch
        : elements.globalSearch;
    search.focus();
  }
});

// Handle screenshot upload interactions
const uploadZone = document.getElementById("screenshot-upload-zone");

uploadZone.addEventListener("click", () => {
  elements.screenshot.click();
});

uploadZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadZone.classList.add("is-dragging");
});

uploadZone.addEventListener("dragleave", () => {
  uploadZone.classList.remove("is-dragging");
});

uploadZone.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadZone.classList.remove("is-dragging");
  const files = e.dataTransfer.files;
  if (files && files.length > 0) {
    const file = files[0];
    const dataTransferEvent = new DataTransfer();
    dataTransferEvent.items.add(file);
    elements.screenshot.files = dataTransferEvent.files;
    handleScreenshotChange();
  }
});
