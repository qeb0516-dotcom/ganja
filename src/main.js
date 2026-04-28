import { computeMetrics, coerceNumber, normalizeProductKey, sanitizeText } from "./calc.js";
import { exportCsvOffers } from "./csv.js";
import { parseProviderPayload } from "./providers/index.js";
import { createInitialState } from "./state.js";
import { clearState, loadState, saveState } from "./storage.js";

const state = loadState();

const elements = {
  gasPrice: document.querySelector("#gasPrice"),
  vehicleMpg: document.querySelector("#vehicleMpg"),
  hourlyValue: document.querySelector("#hourlyValue"),
  taxRate: document.querySelector("#taxRate"),
  privacyMode: document.querySelector("#privacyMode"),
  providerSelect: document.querySelector("#providerSelect"),
  storeOverride: document.querySelector("#storeOverride"),
  importMode: document.querySelector("#importMode"),
  menuFileInput: document.querySelector("#menuFileInput"),
  pasteInput: document.querySelector("#pasteInput"),
  importButton: document.querySelector("#importButton"),
  exportButton: document.querySelector("#exportButton"),
  importStatus: document.querySelector("#importStatus"),
  offersTableBody: document.querySelector("#offersTable tbody"),
  resultsTableBody: document.querySelector("#resultsTable tbody"),
  addRowButton: document.querySelector("#addRowButton"),
  saveDataButton: document.querySelector("#saveDataButton"),
  clearDataButton: document.querySelector("#clearDataButton"),
  productFilter: document.querySelector("#productFilter"),
  typeFilter: document.querySelector("#typeFilter"),
  storageStatus: document.querySelector("#storageStatus"),
  emptyState: document.querySelector("#emptyState"),
  offerRowTemplate: document.querySelector("#offerRowTemplate")
};

function currency(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
    .format(Number.isFinite(value) ? value : 0);
}

function number(value, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits })
    .format(Number.isFinite(value) ? value : 0);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function maybeMask(value) {
  if (!state.ui.privacyMode) {
    return value;
  }
  return String(value ?? "").replace(/[A-Za-z0-9]/g, "•");
}

function setStatus(target, message, isError = false) {
  target.textContent = message;
  target.style.color = isError ? "var(--danger)" : "";
}

function syncSettings() {
  state.settings.gasPrice = coerceNumber(elements.gasPrice.value, 0);
  state.settings.vehicleMpg = coerceNumber(elements.vehicleMpg.value, 1);
  state.settings.hourlyValue = coerceNumber(elements.hourlyValue.value, 0);
  state.settings.taxRate = coerceNumber(elements.taxRate.value, 0);
}

function populateInputs() {
  elements.gasPrice.value = state.settings.gasPrice;
  elements.vehicleMpg.value = state.settings.vehicleMpg;
  elements.hourlyValue.value = state.settings.hourlyValue;
  elements.taxRate.value = state.settings.taxRate;
  elements.privacyMode.checked = state.ui.privacyMode;
  elements.providerSelect.value = state.ui.provider;
  elements.storeOverride.value = state.ui.storeOverride;
  elements.importMode.value = state.ui.importMode;
  elements.productFilter.value = state.ui.productFilter;
  elements.typeFilter.value = state.ui.typeFilter;
}

function filteredOffers() {
  const productFilter = state.ui.productFilter.toLowerCase();
  const typeFilter = state.ui.typeFilter.toLowerCase();

  return state.offers.filter((offer) => {
    const productMatches = !productFilter || offer.product.toLowerCase().includes(productFilter);
    const typeMatches = !typeFilter || offer.type.toLowerCase() === typeFilter;
    return productMatches && typeMatches;
  });
}

function renderOffersTable() {
  elements.offersTableBody.textContent = "";

  state.offers.forEach((offer, index) => {
    const fragment = elements.offerRowTemplate.content.cloneNode(true);
    const row = fragment.querySelector("tr");
    row.dataset.index = String(index);

    row.querySelectorAll("[data-field]").forEach((input) => {
      const field = input.dataset.field;
      input.value = offer[field] ?? "";
      input.addEventListener("input", (event) => {
        const value = event.target.value;
        state.offers[index][field] = ["store", "brand", "product", "type"].includes(field)
          ? sanitizeText(value)
          : coerceNumber(value);
        renderResultsTable();
      });
    });

    row.querySelector("[data-action='remove']").addEventListener("click", () => {
      state.offers.splice(index, 1);
      renderOffersTable();
      renderResultsTable();
    });

    elements.offersTableBody.appendChild(fragment);
  });
}

function renderResultsTable() {
  const rows = filteredOffers()
    .map((offer) => ({
      ...offer,
      matchKey: normalizeProductKey(offer),
      metrics: computeMetrics(offer, state.settings)
    }))
    .sort((left, right) => {
      if (left.matchKey === right.matchKey) {
        return left.metrics.allInCost - right.metrics.allInCost;
      }
      return left.matchKey.localeCompare(right.matchKey);
    });

  elements.resultsTableBody.textContent = "";

  if (rows.length === 0) {
    elements.emptyState.style.display = "block";
    return;
  }

  elements.emptyState.style.display = "block";
  elements.emptyState.textContent = `${rows.length} offers loaded across ${new Set(rows.map((row) => row.matchKey)).size} matched products.`;

  let currentMatchKey = "";
  let rank = 0;

  for (const offer of rows) {
    if (offer.matchKey !== currentMatchKey) {
      currentMatchKey = offer.matchKey;
      rank = 0;
    }
    rank += 1;

    const resultRow = document.createElement("tr");
    resultRow.innerHTML = `
      <td><span class="pill-rank">${rank}</span></td>
      <td>${escapeHtml(maybeMask(offer.matchKey || "unmatched"))}</td>
      <td>${escapeHtml(maybeMask(offer.store))}</td>
      <td>${escapeHtml(maybeMask(`${offer.brand ? `${offer.brand} ` : ""}${offer.product}`.trim()))}</td>
      <td>${currency(offer.metrics.basePrice)}</td>
      <td>${currency(offer.metrics.totalPrice)}</td>
      <td>${currency(offer.metrics.driveCost)}</td>
      <td>${currency(offer.metrics.timeCost)}</td>
      <td>${currency(offer.metrics.allInCost)}</td>
      <td>${number(offer.metrics.thcMilligrams, 0)}</td>
      <td>${number(offer.metrics.thcPerGram, 0)}</td>
      <td>${number(offer.metrics.thcMgPerDollar, 1)}</td>
    `;
    elements.resultsTableBody.appendChild(resultRow);
  }
}

function addOffer() {
  state.offers.push({
    store: "",
    brand: "",
    product: "",
    type: "flower",
    weightGrams: 3.5,
    thcPercent: 20,
    price: 0,
    distanceMiles: 0,
    driveMinutes: 0
  });
  renderOffersTable();
  renderResultsTable();
}

function downloadFile(name, contents, mimeType) {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

async function readImportText() {
  const file = elements.menuFileInput.files?.[0];
  if (file) {
    return file.text();
  }
  return elements.pasteInput.value.trim();
}

async function handleImport() {
  try {
    const rawText = await readImportText();
    if (!rawText) {
      setStatus(elements.importStatus, "Choose a file or paste menu data first.", true);
      return;
    }

    state.ui.provider = elements.providerSelect.value;
    state.ui.importMode = elements.importMode.value;
    state.ui.storeOverride = sanitizeText(elements.storeOverride.value);

    const offers = parseProviderPayload(state.ui.provider, rawText, state.ui.storeOverride)
      .map((offer) => ({
        ...offer,
        store: offer.store || state.ui.storeOverride || "Imported Store"
      }));

    if (offers.length === 0) {
      setStatus(elements.importStatus, "No offers were detected in that payload.", true);
      return;
    }

    state.offers = state.ui.importMode === "replace" ? offers : [...state.offers, ...offers];
    renderOffersTable();
    renderResultsTable();
    setStatus(elements.importStatus, `Imported ${offers.length} offers locally. Nothing was uploaded.`);
  } catch (error) {
    setStatus(elements.importStatus, `Import failed: ${error.message}`, true);
  }
}

function bindEvents() {
  [elements.gasPrice, elements.vehicleMpg, elements.hourlyValue, elements.taxRate].forEach((input) => {
    input.addEventListener("input", () => {
      syncSettings();
      renderResultsTable();
    });
  });

  elements.privacyMode.addEventListener("change", (event) => {
    state.ui.privacyMode = event.target.checked;
    renderResultsTable();
  });

  elements.providerSelect.addEventListener("change", (event) => {
    state.ui.provider = event.target.value;
  });

  elements.importMode.addEventListener("change", (event) => {
    state.ui.importMode = event.target.value;
  });

  elements.storeOverride.addEventListener("input", (event) => {
    state.ui.storeOverride = sanitizeText(event.target.value);
  });

  elements.productFilter.addEventListener("input", (event) => {
    state.ui.productFilter = sanitizeText(event.target.value);
    renderResultsTable();
  });

  elements.typeFilter.addEventListener("change", (event) => {
    state.ui.typeFilter = sanitizeText(event.target.value);
    renderResultsTable();
  });

  elements.addRowButton.addEventListener("click", addOffer);
  elements.importButton.addEventListener("click", handleImport);
  elements.exportButton.addEventListener("click", () => {
    downloadFile("ganja-offers.csv", exportCsvOffers(state.offers), "text/csv;charset=utf-8");
    setStatus(elements.importStatus, "Exported your local offers as CSV.");
  });

  elements.saveDataButton.addEventListener("click", () => {
    saveState(state);
    setStatus(elements.storageStatus, "Saved only in this browser on this device.");
  });

  elements.clearDataButton.addEventListener("click", () => {
    clearState();
    Object.assign(state, createInitialState());
    populateInputs();
    elements.menuFileInput.value = "";
    elements.pasteInput.value = "";
    renderOffersTable();
    renderResultsTable();
    setStatus(elements.storageStatus, "Local browser data cleared.");
  });
}

function init() {
  populateInputs();
  renderOffersTable();
  renderResultsTable();
  bindEvents();
}

init();
