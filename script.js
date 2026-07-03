const budgetForm = document.querySelector("#budgetForm");
const expenseForm = document.querySelector("#expenseForm");
const budgetInput = document.querySelector("#budgetInput");
const expenseName = document.querySelector("#expenseName");
const expenseAmount = document.querySelector("#expenseAmount");
const expenseCategory = document.querySelector("#expenseCategory");
const expenseDate = document.querySelector("#expenseDate");
const expenseFormTitle = document.querySelector("#expenseFormTitle");
const expenseFormHelp = document.querySelector("#expenseFormHelp");
const expenseSubmit = document.querySelector("#expenseSubmit");
const cancelEdit = document.querySelector("#cancelEdit");
const budgetAmount = document.querySelector("#budgetAmount");
const incomeAmount = document.querySelector("#incomeAmount");
const spentAmount = document.querySelector("#spentAmount");
const remainingAmount = document.querySelector("#remainingAmount");
const usagePercent = document.querySelector("#usagePercent");
const progressBar = document.querySelector("#progressBar");
const progressLabel = document.querySelector("#progressLabel");
const budgetAlert = document.querySelector("#budgetAlert");
const expenseTable = document.querySelector("#expenseTable");
const expenseCount = document.querySelector("#expenseCount");
const clearExpenses = document.querySelector("#clearExpenses");
const expenseSearch = document.querySelector("#expenseSearch");
const expenseCategoryFilter = document.querySelector("#expenseCategoryFilter");
const expenseStartDate = document.querySelector("#expenseStartDate");
const expenseEndDate = document.querySelector("#expenseEndDate");
const resetExpenseFilters = document.querySelector("#resetExpenseFilters");
const exportExpensesCsv = document.querySelector("#exportExpensesCsv");
const categoryChart = document.querySelector("#categoryChart");
const chartTotal = document.querySelector("#chartTotal");
const activityTable = document.querySelector("#activityTable");
const activityCount = document.querySelector("#activityCount");
const clearActivityLog = document.querySelector("#clearActivityLog");
const exportActivityCsv = document.querySelector("#exportActivityCsv");
const authScreen = document.querySelector("#authScreen");
const authForm = document.querySelector("#authForm");
const authTitle = document.querySelector("#authTitle");
const authHelp = document.querySelector("#authHelp");
const authPassword = document.querySelector("#authPassword");
const authPasswordConfirm = document.querySelector("#authPasswordConfirm");
const authConfirmGroup = document.querySelector("#authConfirmGroup");
const authError = document.querySelector("#authError");
const authSubmit = document.querySelector("#authSubmit");
const resetSecureData = document.querySelector("#resetSecureData");
const appShell = document.querySelector("#appShell");
const currentDate = document.querySelector("#currentDate");
const installAppButton = document.querySelector("#installAppButton");
const iosInstallButton = document.querySelector("#iosInstallButton");
const iosInstallModal = document.querySelector("#iosInstallModal");
const closeIosInstall = document.querySelector("#closeIosInstall");
const lockAppButton = document.querySelector("#lockAppButton");
const navLinks = document.querySelectorAll(".nav-link");
const incomeForm = document.querySelector("#incomeForm");
const incomeName = document.querySelector("#incomeName");
const incomeAmountInput = document.querySelector("#incomeAmountInput");
const incomeCategory = document.querySelector("#incomeCategory");
const incomeDate = document.querySelector("#incomeDate");
const incomeFormTitle = document.querySelector("#incomeFormTitle");
const incomeFormHelp = document.querySelector("#incomeFormHelp");
const incomeSubmit = document.querySelector("#incomeSubmit");
const cancelIncomeEdit = document.querySelector("#cancelIncomeEdit");
const incomeTable = document.querySelector("#incomeTable");
const incomeCount = document.querySelector("#incomeCount");
const clearIncomes = document.querySelector("#clearIncomes");
const exportIncomesCsv = document.querySelector("#exportIncomesCsv");
const stockForm = document.querySelector("#stockForm");
const stockName = document.querySelector("#stockName");
const stockCategory = document.querySelector("#stockCategory");
const stockQuantity = document.querySelector("#stockQuantity");
const stockMinQuantity = document.querySelector("#stockMinQuantity");
const stockUnit = document.querySelector("#stockUnit");
const stockFormTitle = document.querySelector("#stockFormTitle");
const stockFormHelp = document.querySelector("#stockFormHelp");
const stockSubmit = document.querySelector("#stockSubmit");
const cancelStockEdit = document.querySelector("#cancelStockEdit");
const stockOutForm = document.querySelector("#stockOutForm");
const stockOutProduct = document.querySelector("#stockOutProduct");
const stockOutQuantity = document.querySelector("#stockOutQuantity");
const stockOutReason = document.querySelector("#stockOutReason");
const stockOutPreview = document.querySelector("#stockOutPreview");
const stockOutSubmit = document.querySelector("#stockOutSubmit");
const stockTable = document.querySelector("#stockTable");
const stockCount = document.querySelector("#stockCount");
const stockProductTotal = document.querySelector("#stockProductTotal");
const stockCategoryTotal = document.querySelector("#stockCategoryTotal");
const stockAlertTotal = document.querySelector("#stockAlertTotal");
const clearStocks = document.querySelector("#clearStocks");
const stockSearch = document.querySelector("#stockSearch");
const stockCategoryFilter = document.querySelector("#stockCategoryFilter");
const stockStatusFilter = document.querySelector("#stockStatusFilter");
const resetStockFilters = document.querySelector("#resetStockFilters");
const exportStocksCsv = document.querySelector("#exportStocksCsv");

const LEGACY_STORAGE_KEYS = [
  "budget-app-budget",
  "budget-app-income-items",
  "budget-app-expenses",
  "budget-app-stock-items",
  "budget-app-activity-log",
];
const SECURITY_SETTINGS_KEY = "budget-app-security-settings";
const SECURE_DATA_KEY = "budget-app-secure-data";
const PASSWORD_ITERATIONS = 210000;

let budget = 0;
let incomeItems = [];
let expenses = [];
let stockItems = [];
let activityLog = [];
let editingIncomeId = null;
let editingExpenseId = null;
let editingStockId = null;
let deferredInstallPrompt = null;
let securitySettings = null;
let appSecurityKey = null;
let pendingSave = Promise.resolve();

const formatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "CDF",
  maximumFractionDigits: 0,
});

const quantityFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 2,
});

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function readJsonStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function getLegacyData() {
  return {
    budget: Number(localStorage.getItem("budget-app-budget")) || 0,
    incomeItems: readJsonStorage("budget-app-income-items", []),
    expenses: readJsonStorage("budget-app-expenses", []),
    stockItems: readJsonStorage("budget-app-stock-items", []),
    activityLog: readJsonStorage("budget-app-activity-log", []),
  };
}

function hasLegacyData() {
  return LEGACY_STORAGE_KEYS.some((key) => localStorage.getItem(key) !== null);
}

function clearLegacyData() {
  LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
}

function getAppData() {
  return {
    budget,
    incomeItems,
    expenses,
    stockItems,
    activityLog,
  };
}

function setAppData(data) {
  budget = Number(data?.budget) || 0;
  incomeItems = Array.isArray(data?.incomeItems) ? data.incomeItems : [];
  expenses = Array.isArray(data?.expenses) ? data.expenses : [];
  stockItems = Array.isArray(data?.stockItems) ? data.stockItems : [];
  activityLog = Array.isArray(data?.activityLog) ? data.activityLog : [];
}

function bytesToBase64(bytes) {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function createRandomBase64(length) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytesToBase64(bytes);
}

function canUseSecureStorage() {
  return Boolean(window.isSecureContext && window.crypto?.subtle);
}

async function derivePasswordKey(password, salt, iterations = PASSWORD_ITERATIONS) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: base64ToBytes(salt),
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptJson(value, key) {
  const iv = base64ToBytes(createRandomBase64(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    textEncoder.encode(JSON.stringify(value))
  );

  return {
    iv: bytesToBase64(iv),
    data: bytesToBase64(new Uint8Array(encrypted)),
  };
}

async function decryptJson(payload, key) {
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64ToBytes(payload.iv) },
    key,
    base64ToBytes(payload.data)
  );

  return JSON.parse(textDecoder.decode(decrypted));
}

async function saveDataNow() {
  if (!appSecurityKey) {
    return;
  }

  const encryptedData = await encryptJson(getAppData(), appSecurityKey);
  localStorage.setItem(SECURE_DATA_KEY, JSON.stringify(encryptedData));
}

function saveData() {
  pendingSave = pendingSave
    .catch(() => {})
    .then(() => saveDataNow())
    .catch(() => {});

  return pendingSave;
}

function formatMoney(amount) {
  return formatter.format(amount);
}

function formatQuantity(quantity) {
  return quantityFormatter.format(Number(quantity));
}

function createRecordId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatDate(dateValue) {
  const [year, month, day] = dateValue.split("-");
  return `${day}/${month}/${year}`;
}

function formatDateTime(dateValue) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateValue));
}

function formatUnit(unit) {
  const labels = {
    kg: "kg",
    L: "L",
    piece: "piece(s)",
    sac: "sac(s)",
    carton: "carton(s)",
    boite: "boite(s)",
    m: "m",
  };

  return labels[unit] || unit;
}

function normalizeText(value) {
  return String(value || "").toLowerCase().trim();
}

function getTotalIncomes() {
  return incomeItems.reduce((total, income) => total + Number(income.amount), 0);
}

function getTotalExpenses() {
  return expenses.reduce((total, expense) => total + Number(expense.amount), 0);
}

function getAvailableBudget() {
  return budget + getTotalIncomes();
}

function getStockStatus(stockItem) {
  const quantity = Number(stockItem.quantity);
  const minimum = Number(stockItem.minQuantity) || 0;

  if (minimum <= 0) {
    return "Normal";
  }

  if (quantity <= minimum) {
    return "Critique";
  }

  if (quantity <= minimum * 1.5) {
    return "Faible";
  }

  return "Normal";
}

function getFilteredExpenses() {
  const search = normalizeText(expenseSearch.value);
  const category = expenseCategoryFilter.value;
  const startDate = expenseStartDate.value;
  const endDate = expenseEndDate.value;

  return expenses.filter((expense) => {
    const matchesSearch = normalizeText(expense.name).includes(search);
    const matchesCategory = category === "" || expense.category === category;
    const matchesStart = startDate === "" || expense.date >= startDate;
    const matchesEnd = endDate === "" || expense.date <= endDate;

    return matchesSearch && matchesCategory && matchesStart && matchesEnd;
  });
}

function getFilteredStocks() {
  const search = normalizeText(stockSearch.value);
  const category = stockCategoryFilter.value;
  const status = stockStatusFilter.value;

  return stockItems.filter((stockItem) => {
    const matchesSearch = normalizeText(stockItem.name).includes(search);
    const matchesCategory = category === "" || stockItem.category === category;
    const matchesStatus = status === "" || getStockStatus(stockItem) === status;

    return matchesSearch && matchesCategory && matchesStatus;
  });
}

function getExpensesByCategory() {
  const categoryTotals = expenses.reduce((totals, expense) => {
    const amount = Number(expense.amount);
    totals[expense.category] = (totals[expense.category] || 0) + amount;
    return totals;
  }, {});

  return Object.entries(categoryTotals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

function describeExpense(expense) {
  return `${expense.name} - ${formatMoney(expense.amount)} - ${
    expense.category
  } - ${formatDate(expense.date)}`;
}

function describeIncome(income) {
  return `${income.name} - ${formatMoney(income.amount)} - ${
    income.category
  } - ${formatDate(income.date)}`;
}

function describeStock(stockItem) {
  const minimum = Number(stockItem.minQuantity) || 0;

  return `${stockItem.name} - ${formatQuantity(stockItem.quantity)} ${formatUnit(
    stockItem.unit
  )} - seuil ${formatQuantity(minimum)} - ${stockItem.category}`;
}

function describeStockOut(stockItem, quantityOut, remainingQuantity, reason) {
  const reasonText = reason ? ` - motif: ${reason}` : "";

  return `${stockItem.name} - sortie ${formatQuantity(quantityOut)} ${formatUnit(
    stockItem.unit
  )} - reste ${formatQuantity(remainingQuantity)} ${formatUnit(
    stockItem.unit
  )}${reasonText}`;
}

function addActivityLog(module, action, detail) {
  activityLog.unshift({
    id: createRecordId(),
    createdAt: new Date().toISOString(),
    module,
    action,
    detail,
  });
}

function formatCsvCell(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadCsv(filename, headers, rows) {
  const csvLines = [
    headers.map(formatCsvCell).join(";"),
    ...rows.map((row) => row.map(formatCsvCell).join(";")),
  ];
  const blob = new Blob([`\uFEFF${csvLines.join("\n")}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function setExpenseFormMode(mode) {
  const isEditing = mode === "edit";

  expenseFormTitle.textContent = isEditing
    ? "Modifier une depense"
    : "Ajouter une depense";
  expenseFormHelp.textContent = isEditing
    ? "Mets a jour les informations de cette depense."
    : "Chaque depense sera ajoutee au total automatiquement.";
  expenseSubmit.textContent = isEditing
    ? "Enregistrer les modifications"
    : "Ajouter la depense";
  cancelEdit.hidden = !isEditing;
}

function resetExpenseForm() {
  editingExpenseId = null;
  expenseForm.reset();
  expenseDate.valueAsDate = new Date();
  setExpenseFormMode("add");
}

function startEditingExpense(expenseId) {
  const expense = expenses.find((item) => item.id === expenseId);

  if (!expense) {
    return;
  }

  editingExpenseId = expenseId;
  expenseName.value = expense.name;
  expenseAmount.value = expense.amount;
  expenseCategory.value = expense.category;
  expenseDate.value = expense.date;
  setExpenseFormMode("edit");
  expenseForm.scrollIntoView({ behavior: "smooth", block: "start" });
  expenseName.focus();
}

function setIncomeFormMode(mode) {
  const isEditing = mode === "edit";

  incomeFormTitle.textContent = isEditing
    ? "Modifier un revenu"
    : "Ajouter un revenu";
  incomeFormHelp.textContent = isEditing
    ? "Mets a jour les informations de ce revenu."
    : "Enregistre les entrees d'argent pour calculer le budget disponible.";
  incomeSubmit.textContent = isEditing
    ? "Enregistrer les modifications"
    : "Ajouter le revenu";
  cancelIncomeEdit.hidden = !isEditing;
}

function resetIncomeForm() {
  editingIncomeId = null;
  incomeForm.reset();
  incomeDate.valueAsDate = new Date();
  setIncomeFormMode("add");
}

function startEditingIncome(incomeId) {
  const income = incomeItems.find((item) => item.id === incomeId);

  if (!income) {
    return;
  }

  editingIncomeId = incomeId;
  incomeName.value = income.name;
  incomeAmountInput.value = income.amount;
  incomeCategory.value = income.category;
  incomeDate.value = income.date;
  setIncomeFormMode("edit");
  incomeForm.scrollIntoView({ behavior: "smooth", block: "start" });
  incomeName.focus();
}

function setStockFormMode(mode) {
  const isEditing = mode === "edit";

  stockFormTitle.textContent = isEditing
    ? "Modifier un produit"
    : "Ajouter un produit";
  stockFormHelp.textContent = isEditing
    ? "Mets a jour la categorie, l'unite ou la quantite restante."
    : "Enregistre les produits par categorie, unite et quantite restante.";
  stockSubmit.textContent = isEditing
    ? "Enregistrer les modifications"
    : "Ajouter le produit";
  cancelStockEdit.hidden = !isEditing;
}

function resetStockForm() {
  editingStockId = null;
  stockForm.reset();
  setStockFormMode("add");
}

function startEditingStock(stockId) {
  const stockItem = stockItems.find((item) => item.id === stockId);

  if (!stockItem) {
    return;
  }

  editingStockId = stockId;
  stockName.value = stockItem.name;
  stockCategory.value = stockItem.category;
  stockQuantity.value = stockItem.quantity;
  stockMinQuantity.value = stockItem.minQuantity || "";
  stockUnit.value = stockItem.unit;
  setStockFormMode("edit");
  stockForm.scrollIntoView({ behavior: "smooth", block: "start" });
  stockName.focus();
}

function resetStockOutForm() {
  stockOutForm.reset();
  stockOutQuantity.removeAttribute("max");
  updateStockOutPreview();
}

function updateStockOutPreview() {
  stockOutPreview.className = "stock-out-preview";

  if (stockItems.length === 0) {
    stockOutPreview.textContent = "Ajoute d'abord un produit au stock.";
    stockOutQuantity.removeAttribute("max");
    return;
  }

  const hasAvailableStock = stockItems.some((item) => Number(item.quantity) > 0);

  if (!hasAvailableStock) {
    stockOutPreview.classList.add("danger");
    stockOutPreview.textContent = "Aucun produit n'a de quantite disponible.";
    stockOutQuantity.removeAttribute("max");
    return;
  }

  const stockItem = stockItems.find((item) => item.id === stockOutProduct.value);

  if (!stockItem) {
    stockOutPreview.textContent = "Selectionne un produit pour voir le reste.";
    stockOutQuantity.removeAttribute("max");
    return;
  }

  const availableQuantity = Number(stockItem.quantity) || 0;
  const quantityOut = Number(stockOutQuantity.value) || 0;
  stockOutQuantity.max = String(availableQuantity);

  if (availableQuantity <= 0) {
    stockOutPreview.classList.add("danger");
    stockOutPreview.textContent = `${stockItem.name}: stock deja a 0 ${formatUnit(
      stockItem.unit
    )}.`;
    return;
  }

  if (quantityOut <= 0) {
    stockOutPreview.textContent = `${stockItem.name}: ${formatQuantity(
      availableQuantity
    )} ${formatUnit(stockItem.unit)} disponible(s).`;
    return;
  }

  if (quantityOut > availableQuantity) {
    stockOutPreview.classList.add("danger");
    stockOutPreview.textContent = `Sortie impossible: ${formatQuantity(
      availableQuantity
    )} ${formatUnit(stockItem.unit)} disponible(s).`;
    return;
  }

  const remainingQuantity = Math.max(
    0,
    Number((availableQuantity - quantityOut).toFixed(2))
  );
  const statusAfterOutput = getStockStatus({ ...stockItem, quantity: remainingQuantity });

  if (statusAfterOutput !== "Normal") {
    stockOutPreview.classList.add("warning");
  }

  stockOutPreview.textContent = `Reste apres sortie: ${formatQuantity(
    remainingQuantity
  )} ${formatUnit(stockItem.unit)}.`;
}

function renderStockOutControls() {
  const selectedStockId = stockOutProduct.value;
  const hasAvailableStock = stockItems.some((item) => Number(item.quantity) > 0);
  const selectedStockAvailable = stockItems.some(
    (item) => item.id === selectedStockId && Number(item.quantity) > 0
  );

  stockOutProduct.innerHTML = `<option value="">Selectionner un produit</option>`;

  stockItems
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
    .forEach((stockItem) => {
      const option = document.createElement("option");
      option.value = stockItem.id;
      option.disabled = Number(stockItem.quantity) <= 0;
      option.textContent = `${stockItem.name} (${formatQuantity(
        stockItem.quantity
      )} ${formatUnit(stockItem.unit)})`;
      stockOutProduct.appendChild(option);
    });

  stockOutProduct.disabled = !hasAvailableStock;
  stockOutQuantity.disabled = !hasAvailableStock;
  stockOutReason.disabled = !hasAvailableStock;
  stockOutSubmit.disabled = !hasAvailableStock;

  if (selectedStockAvailable) {
    stockOutProduct.value = selectedStockId;
  } else {
    stockOutProduct.value = "";
    stockOutQuantity.value = "";
    stockOutReason.value = "";
  }

  updateStockOutPreview();
}

function startStockOut(stockId) {
  const stockItem = stockItems.find((item) => item.id === stockId);

  if (!stockItem || Number(stockItem.quantity) <= 0) {
    return;
  }

  stockOutProduct.value = stockId;
  stockOutQuantity.value = "";
  stockOutReason.value = "";
  updateStockOutPreview();
  stockOutForm.scrollIntoView({ behavior: "smooth", block: "start" });
  stockOutQuantity.focus();
}

function updateSummary() {
  const totalIncomes = getTotalIncomes();
  const totalExpenses = getTotalExpenses();
  const availableBudget = getAvailableBudget();
  const remaining = availableBudget - totalExpenses;
  const percent =
    availableBudget > 0 ? Math.round((totalExpenses / availableBudget) * 100) : 0;
  const progressWidth = Math.min(percent, 100);

  budgetAmount.textContent = formatMoney(budget);
  incomeAmount.textContent = formatMoney(totalIncomes);
  spentAmount.textContent = formatMoney(totalExpenses);
  remainingAmount.textContent = formatMoney(remaining);
  usagePercent.textContent = `${percent}%`;
  progressLabel.textContent = `${percent}% utilise`;
  progressBar.style.width = `${progressWidth}%`;

  budgetAlert.className = "budget-alert";
  progressBar.style.background = "linear-gradient(90deg, var(--teal), var(--cyan))";

  if (availableBudget === 0) {
    budgetAlert.textContent = "Definis un budget ou un revenu pour commencer le suivi.";
    return;
  }

  if (percent >= 100) {
    budgetAlert.textContent = "Budget depasse. Il faut reduire les depenses.";
    budgetAlert.classList.add("danger");
    progressBar.style.background = "linear-gradient(90deg, var(--red), #ff9f9f)";
  } else if (percent >= 90) {
    budgetAlert.textContent = "Attention, le budget est presque atteint.";
    budgetAlert.classList.add("danger");
    progressBar.style.background = "linear-gradient(90deg, var(--red), #ff9f9f)";
  } else if (percent >= 70) {
    budgetAlert.textContent = "Alerte budget : plus de 70% du budget est utilise.";
    budgetAlert.classList.add("warning");
    progressBar.style.background = "linear-gradient(90deg, var(--amber), #ffdf8a)";
  } else {
    budgetAlert.textContent = "Le budget est sous controle.";
  }
}

function renderExpenses() {
  expenseTable.innerHTML = "";
  const filteredExpenses = getFilteredExpenses();

  if (expenses.length === 0) {
    expenseTable.innerHTML = `
      <tr>
        <td class="empty-row" colspan="5">Aucune depense ajoutee pour le moment.</td>
      </tr>
    `;
    expenseCount.textContent = "Aucune depense enregistree.";
    clearExpenses.disabled = true;
    exportExpensesCsv.disabled = true;
    return;
  }

  clearExpenses.disabled = false;
  exportExpensesCsv.disabled = filteredExpenses.length === 0;

  if (filteredExpenses.length === 0) {
    expenseTable.innerHTML = `
      <tr>
        <td class="empty-row" colspan="5">Aucune depense ne correspond aux filtres.</td>
      </tr>
    `;
    expenseCount.textContent = `0 depense affichee sur ${expenses.length}.`;
    return;
  }

  expenseCount.textContent = `${filteredExpenses.length} depense(s) affichee(s) sur ${expenses.length}.`;
  clearExpenses.disabled = false;

  filteredExpenses
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((expense) => {
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      nameCell.textContent = expense.name;

      const categoryCell = document.createElement("td");
      const categoryTag = document.createElement("span");
      categoryTag.className = "tag";
      categoryTag.textContent = expense.category;
      categoryCell.appendChild(categoryTag);

      const dateCell = document.createElement("td");
      dateCell.textContent = formatDate(expense.date);

      const amountCell = document.createElement("td");
      amountCell.className = "amount-cell";
      amountCell.textContent = formatMoney(expense.amount);

      const actionCell = document.createElement("td");
      const actionGroup = document.createElement("div");
      actionGroup.className = "action-buttons";

      const editButton = document.createElement("button");
      editButton.className = "edit-button";
      editButton.type = "button";
      editButton.dataset.id = expense.id;
      editButton.textContent = "Modifier";

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-button";
      deleteButton.type = "button";
      deleteButton.dataset.id = expense.id;
      deleteButton.textContent = "Supprimer";
      actionGroup.append(editButton, deleteButton);
      actionCell.appendChild(actionGroup);

      row.append(nameCell, categoryCell, dateCell, amountCell, actionCell);
      expenseTable.appendChild(row);
    });
}

function renderExpenseChart() {
  const categoryTotals = getExpensesByCategory();
  const totalExpenses = getTotalExpenses();

  categoryChart.innerHTML = "";

  if (categoryTotals.length === 0 || totalExpenses === 0) {
    chartTotal.textContent = "Aucune depense a analyser.";
    categoryChart.innerHTML = `
      <div class="chart-empty">Ajoute une depense pour voir le graphique.</div>
    `;
    return;
  }

  chartTotal.textContent = `${categoryTotals.length} categorie(s), ${formatMoney(
    totalExpenses
  )} au total.`;

  categoryTotals.forEach((item, index) => {
    const percent = Math.round((item.amount / totalExpenses) * 100);
    const row = document.createElement("div");
    row.className = "chart-row";
    row.style.setProperty("--bar-width", `${Math.max(percent, 4)}%`);
    row.style.setProperty("--bar-color", `var(--chart-${(index % 6) + 1})`);

    const header = document.createElement("div");
    header.className = "chart-row-header";

    const label = document.createElement("span");
    label.textContent = item.category;

    const value = document.createElement("strong");
    value.textContent = `${formatMoney(item.amount)} - ${percent}%`;

    const track = document.createElement("div");
    track.className = "chart-track";
    track.setAttribute("aria-label", `${item.category}: ${percent}%`);

    const bar = document.createElement("div");
    bar.className = "chart-bar";

    header.append(label, value);
    track.appendChild(bar);
    row.append(header, track);
    categoryChart.appendChild(row);
  });
}

function renderIncomes() {
  incomeTable.innerHTML = "";

  if (incomeItems.length === 0) {
    incomeTable.innerHTML = `
      <tr>
        <td class="empty-row" colspan="5">Aucun revenu ajoute pour le moment.</td>
      </tr>
    `;
    incomeCount.textContent = "Aucun revenu enregistre.";
    clearIncomes.disabled = true;
    exportIncomesCsv.disabled = true;
    return;
  }

  incomeCount.textContent = `${incomeItems.length} revenu(s), ${formatMoney(
    getTotalIncomes()
  )} au total.`;
  clearIncomes.disabled = false;
  exportIncomesCsv.disabled = false;

  incomeItems
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((income) => {
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      nameCell.textContent = income.name;

      const categoryCell = document.createElement("td");
      const categoryTag = document.createElement("span");
      categoryTag.className = "tag income-tag";
      categoryTag.textContent = income.category;
      categoryCell.appendChild(categoryTag);

      const dateCell = document.createElement("td");
      dateCell.textContent = formatDate(income.date);

      const amountCell = document.createElement("td");
      amountCell.className = "amount-cell positive-cell";
      amountCell.textContent = formatMoney(income.amount);

      const actionCell = document.createElement("td");
      const actionGroup = document.createElement("div");
      actionGroup.className = "action-buttons";

      const editButton = document.createElement("button");
      editButton.className = "edit-button";
      editButton.type = "button";
      editButton.dataset.id = income.id;
      editButton.textContent = "Modifier";

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-button";
      deleteButton.type = "button";
      deleteButton.dataset.id = income.id;
      deleteButton.textContent = "Supprimer";
      actionGroup.append(editButton, deleteButton);
      actionCell.appendChild(actionGroup);

      row.append(nameCell, categoryCell, dateCell, amountCell, actionCell);
      incomeTable.appendChild(row);
    });
}

function renderStockStats() {
  const categories = new Set(stockItems.map((item) => item.category));
  const alertCount = stockItems.filter(
    (item) => getStockStatus(item) !== "Normal"
  ).length;

  stockProductTotal.textContent = stockItems.length;
  stockCategoryTotal.textContent = categories.size;
  stockAlertTotal.textContent = alertCount;
}

function renderStocks() {
  stockTable.innerHTML = "";
  const filteredStocks = getFilteredStocks();
  renderStockStats();

  if (stockItems.length === 0) {
    stockTable.innerHTML = `
      <tr>
        <td class="empty-row" colspan="7">Aucun produit ajoute pour le moment.</td>
      </tr>
    `;
    stockCount.textContent = "Aucun produit enregistre.";
    clearStocks.disabled = true;
    exportStocksCsv.disabled = true;
    return;
  }

  clearStocks.disabled = false;
  exportStocksCsv.disabled = filteredStocks.length === 0;

  if (filteredStocks.length === 0) {
    stockTable.innerHTML = `
      <tr>
        <td class="empty-row" colspan="7">Aucun produit ne correspond aux filtres.</td>
      </tr>
    `;
    stockCount.textContent = `0 produit affiche sur ${stockItems.length}.`;
    return;
  }

  stockCount.textContent = `${filteredStocks.length} produit(s) affiche(s) sur ${stockItems.length}.`;

  filteredStocks
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
    .forEach((stockItem) => {
      const row = document.createElement("tr");
      const stockStatus = getStockStatus(stockItem);

      const nameCell = document.createElement("td");
      nameCell.textContent = stockItem.name;

      const categoryCell = document.createElement("td");
      const categoryTag = document.createElement("span");
      categoryTag.className = "tag";
      categoryTag.textContent = stockItem.category;
      categoryCell.appendChild(categoryTag);

      const quantityCell = document.createElement("td");
      quantityCell.className = "amount-cell";
      quantityCell.textContent = formatQuantity(stockItem.quantity);

      const minQuantityCell = document.createElement("td");
      minQuantityCell.textContent = formatQuantity(stockItem.minQuantity || 0);

      const unitCell = document.createElement("td");
      unitCell.textContent = formatUnit(stockItem.unit);

      const statusCell = document.createElement("td");
      const statusTag = document.createElement("span");
      statusTag.className = `tag stock-status ${stockStatus.toLowerCase()}`;
      statusTag.textContent = stockStatus;
      statusCell.appendChild(statusTag);

      const actionCell = document.createElement("td");
      const actionGroup = document.createElement("div");
      actionGroup.className = "action-buttons";

      const editButton = document.createElement("button");
      editButton.className = "edit-button";
      editButton.type = "button";
      editButton.dataset.id = stockItem.id;
      editButton.textContent = "Modifier";

      const stockOutButton = document.createElement("button");
      stockOutButton.className = "stock-out-button";
      stockOutButton.type = "button";
      stockOutButton.dataset.id = stockItem.id;
      stockOutButton.disabled = Number(stockItem.quantity) <= 0;
      stockOutButton.textContent = "Sortir";

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-button";
      deleteButton.type = "button";
      deleteButton.dataset.id = stockItem.id;
      deleteButton.textContent = "Supprimer";
      actionGroup.append(stockOutButton, editButton, deleteButton);
      actionCell.appendChild(actionGroup);

      row.append(
        nameCell,
        categoryCell,
        quantityCell,
        minQuantityCell,
        unitCell,
        statusCell,
        actionCell
      );
      stockTable.appendChild(row);
    });
}

function renderActivityLog() {
  activityTable.innerHTML = "";

  if (activityLog.length === 0) {
    activityTable.innerHTML = `
      <tr>
        <td class="empty-row" colspan="4">Aucune modification sauvegardee pour le moment.</td>
      </tr>
    `;
    activityCount.textContent = "Aucune modification sauvegardee.";
    clearActivityLog.disabled = true;
    exportActivityCsv.disabled = true;
    return;
  }

  activityCount.textContent = `${activityLog.length} modification(s) sauvegardee(s).`;
  clearActivityLog.disabled = false;
  exportActivityCsv.disabled = false;

  activityLog.forEach((activity) => {
    const row = document.createElement("tr");

    const dateCell = document.createElement("td");
    dateCell.textContent = formatDateTime(activity.createdAt);

    const moduleCell = document.createElement("td");
    moduleCell.textContent = activity.module;

    const actionCell = document.createElement("td");
    const actionTag = document.createElement("span");
    actionTag.className = "tag activity-tag";
    actionTag.textContent = activity.action;
    actionCell.appendChild(actionTag);

    const detailCell = document.createElement("td");
    detailCell.textContent = activity.detail;

    row.append(dateCell, moduleCell, actionCell, detailCell);
    activityTable.appendChild(row);
  });
}

function renderApp() {
  saveData();
  updateSummary();
  renderExpenses();
  renderExpenseChart();
  renderIncomes();
  renderStocks();
  renderStockOutControls();
  renderActivityLog();
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) {
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  });
}

function isIosDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1
  );
}

function isRunningStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
}

function setupInstallPrompt() {
  if (isRunningStandalone()) {
    return;
  }

  if (isIosDevice()) {
    iosInstallButton.hidden = false;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installAppButton.hidden = isIosDevice();
  });

  installAppButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) {
      return;
    }

    installAppButton.hidden = true;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    installAppButton.hidden = true;
    iosInstallButton.hidden = true;
  });
}

function setupIosInstallHelp() {
  iosInstallButton.addEventListener("click", () => {
    iosInstallModal.hidden = false;
  });

  closeIosInstall.addEventListener("click", () => {
    iosInstallModal.hidden = true;
  });

  iosInstallModal.addEventListener("click", (event) => {
    if (event.target === iosInstallModal) {
      iosInstallModal.hidden = true;
    }
  });
}

function showAuthError(message) {
  authError.textContent = message;
  authError.hidden = false;
}

function clearAuthError() {
  authError.textContent = "";
  authError.hidden = true;
}

function setAuthMode(mode) {
  const isSetup = mode === "setup";

  clearAuthError();
  authForm.dataset.mode = mode;
  authTitle.textContent = isSetup ? "Protege ton application" : "Deverrouiller";
  authHelp.textContent = isSetup
    ? "Cree un mot de passe pour chiffrer les donnees sauvegardees sur cet appareil."
    : "Entre ton mot de passe pour ouvrir les donnees chiffrees de cette application.";
  authSubmit.textContent = isSetup ? "Creer le mot de passe" : "Ouvrir l'application";
  authConfirmGroup.hidden = !isSetup;
  authPasswordConfirm.required = isSetup;
  authPassword.autocomplete = isSetup ? "new-password" : "current-password";
  resetSecureData.hidden = isSetup && !hasLegacyData();
  authPassword.value = "";
  authPasswordConfirm.value = "";
  authPassword.focus();
}

function unlockInterface() {
  clearAuthError();
  authScreen.hidden = true;
  appShell.hidden = false;
  authPassword.value = "";
  authPasswordConfirm.value = "";
  renderApp();
}

async function loadAppDataFromStorage(key) {
  const encryptedData = readJsonStorage(SECURE_DATA_KEY, null);

  if (encryptedData) {
    setAppData(await decryptJson(encryptedData, key));
    clearLegacyData();
    return;
  }

  setAppData(hasLegacyData() ? getLegacyData() : {});
  await saveDataNow();
  clearLegacyData();
}

async function createSecurityProfile(password) {
  const salt = createRandomBase64(16);
  const key = await derivePasswordKey(password, salt);
  const verifier = await encryptJson({ ok: true }, key);

  securitySettings = {
    salt,
    iterations: PASSWORD_ITERATIONS,
    verifier,
    createdAt: new Date().toISOString(),
  };
  appSecurityKey = key;
  localStorage.setItem(SECURITY_SETTINGS_KEY, JSON.stringify(securitySettings));
  setAppData(hasLegacyData() ? getLegacyData() : {});
  await saveDataNow();
  clearLegacyData();
}

async function unlockWithPassword(password) {
  securitySettings = readJsonStorage(SECURITY_SETTINGS_KEY, null);

  if (!securitySettings?.salt || !securitySettings?.verifier) {
    throw new Error("Profil de securite introuvable.");
  }

  const key = await derivePasswordKey(
    password,
    securitySettings.salt,
    securitySettings.iterations || PASSWORD_ITERATIONS
  );
  const verifier = await decryptJson(securitySettings.verifier, key);

  if (!verifier?.ok) {
    throw new Error("Mot de passe incorrect.");
  }

  appSecurityKey = key;
  await loadAppDataFromStorage(key);
}

function initSecurity() {
  authScreen.hidden = false;
  appShell.hidden = true;

  if (!canUseSecureStorage()) {
    authSubmit.disabled = true;
    showAuthError(
      "Ouvre l'application avec HTTPS ou http://localhost pour activer le chiffrement."
    );
    return;
  }

  securitySettings = readJsonStorage(SECURITY_SETTINGS_KEY, null);
  setAuthMode(securitySettings ? "unlock" : "setup");
}

async function lockApp() {
  await pendingSave.catch(() => {});
  appSecurityKey = null;
  window.location.reload();
}

function resetEncryptedApp() {
  const confirmation = confirm(
    "Reinitialiser l'application ? Les donnees chiffrees et le mot de passe seront supprimes sur cet appareil."
  );

  if (!confirmation) {
    return;
  }

  localStorage.removeItem(SECURITY_SETTINGS_KEY);
  localStorage.removeItem(SECURE_DATA_KEY);
  clearLegacyData();
  window.location.reload();
}

function exportExpenses() {
  const rows = getFilteredExpenses()
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((expense) => [
      expense.name,
      expense.category,
      formatDate(expense.date),
      expense.amount,
    ]);

  downloadCsv("depenses.csv", ["Nom", "Categorie", "Date", "Montant CDF"], rows);
}

function exportIncomes() {
  const rows = incomeItems
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((income) => [
      income.name,
      income.category,
      formatDate(income.date),
      income.amount,
    ]);

  downloadCsv("revenus.csv", ["Nom", "Categorie", "Date", "Montant CDF"], rows);
}

function exportStocks() {
  const rows = getFilteredStocks()
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
    .map((stockItem) => [
      stockItem.name,
      stockItem.category,
      stockItem.quantity,
      stockItem.minQuantity || 0,
      formatUnit(stockItem.unit),
      getStockStatus(stockItem),
    ]);

  downloadCsv(
    "stocks.csv",
    ["Produit", "Categorie", "Quantite", "Seuil", "Unite", "Statut"],
    rows
  );
}

function exportActivityLog() {
  const rows = activityLog.map((activity) => [
    formatDateTime(activity.createdAt),
    activity.module,
    activity.action,
    activity.detail,
  ]);

  downloadCsv(
    "historique-modifications.csv",
    ["Date et heure", "Module", "Action", "Detail"],
    rows
  );
}

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearAuthError();

  const password = authPassword.value;
  const isSetup = authForm.dataset.mode === "setup";

  if (password.length < 4) {
    showAuthError("Utilise au moins 4 caracteres.");
    return;
  }

  authSubmit.disabled = true;
  authSubmit.textContent = isSetup ? "Creation..." : "Ouverture...";

  try {
    if (isSetup) {
      if (password !== authPasswordConfirm.value) {
        showAuthError("Les deux mots de passe ne sont pas identiques.");
        return;
      }

      await createSecurityProfile(password);
    } else {
      await unlockWithPassword(password);
    }

    unlockInterface();
  } catch {
    showAuthError(
      isSetup
        ? "Impossible de creer la protection. Reessaie sur HTTPS ou localhost."
        : "Mot de passe incorrect ou donnees impossibles a ouvrir."
    );
  } finally {
    authSubmit.disabled = false;
    authSubmit.textContent = isSetup
      ? "Creer le mot de passe"
      : "Ouvrir l'application";
  }
});

resetSecureData.addEventListener("click", resetEncryptedApp);
lockAppButton.addEventListener("click", lockApp);

budgetForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const oldBudget = budget;
  budget = Number(budgetInput.value);

  if (oldBudget !== budget) {
    addActivityLog(
      "Budget",
      "Modification",
      `${formatMoney(oldBudget)} -> ${formatMoney(budget)}`
    );
  }

  budgetInput.value = "";
  renderApp();
});

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const expenseData = {
    name: expenseName.value.trim(),
    amount: Number(expenseAmount.value),
    category: expenseCategory.value,
    date: expenseDate.value,
  };

  if (editingExpenseId) {
    const previousExpense = expenses.find((expense) => expense.id === editingExpenseId);

    expenses = expenses.map((expense) =>
      expense.id === editingExpenseId
        ? { ...expense, ...expenseData, updatedAt: new Date().toISOString() }
        : expense
    );

    if (previousExpense) {
      addActivityLog(
        "Depenses",
        "Modification",
        `${describeExpense(previousExpense)} -> ${describeExpense(expenseData)}`
      );
    }
  } else {
    const now = new Date().toISOString();
    const newExpense = {
      id: createRecordId(),
      createdAt: now,
      updatedAt: now,
      ...expenseData,
    };

    expenses.push({
      ...newExpense,
    });

    addActivityLog("Depenses", "Ajout", describeExpense(newExpense));
  }

  resetExpenseForm();
  renderApp();
});

incomeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const incomeData = {
    name: incomeName.value.trim(),
    amount: Number(incomeAmountInput.value),
    category: incomeCategory.value,
    date: incomeDate.value,
  };

  if (editingIncomeId) {
    const previousIncome = incomeItems.find((income) => income.id === editingIncomeId);

    incomeItems = incomeItems.map((income) =>
      income.id === editingIncomeId
        ? { ...income, ...incomeData, updatedAt: new Date().toISOString() }
        : income
    );

    if (previousIncome) {
      addActivityLog(
        "Revenus",
        "Modification",
        `${describeIncome(previousIncome)} -> ${describeIncome(incomeData)}`
      );
    }
  } else {
    const now = new Date().toISOString();
    const newIncome = {
      id: createRecordId(),
      createdAt: now,
      updatedAt: now,
      ...incomeData,
    };

    incomeItems.push({
      ...newIncome,
    });

    addActivityLog("Revenus", "Ajout", describeIncome(newIncome));
  }

  resetIncomeForm();
  renderApp();
});

stockForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const stockData = {
    name: stockName.value.trim(),
    category: stockCategory.value,
    quantity: Number(stockQuantity.value),
    minQuantity: Number(stockMinQuantity.value) || 0,
    unit: stockUnit.value,
  };

  if (editingStockId) {
    const previousStock = stockItems.find((stockItem) => stockItem.id === editingStockId);

    stockItems = stockItems.map((stockItem) =>
      stockItem.id === editingStockId
        ? { ...stockItem, ...stockData, updatedAt: new Date().toISOString() }
        : stockItem
    );

    if (previousStock) {
      addActivityLog(
        "Stocks",
        "Modification",
        `${describeStock(previousStock)} -> ${describeStock(stockData)}`
      );
    }
  } else {
    const now = new Date().toISOString();
    const newStockItem = {
      id: createRecordId(),
      createdAt: now,
      updatedAt: now,
      ...stockData,
    };

    stockItems.push({
      ...newStockItem,
    });

    addActivityLog("Stocks", "Ajout", describeStock(newStockItem));
  }

  resetStockForm();
  renderApp();
});

stockOutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const stockId = stockOutProduct.value;
  const stockItem = stockItems.find((item) => item.id === stockId);
  const quantityOut = Number(stockOutQuantity.value);
  const reason = stockOutReason.value.trim();

  if (!stockItem) {
    alert("Selectionne un produit du stock.");
    return;
  }

  if (!Number.isFinite(quantityOut) || quantityOut <= 0) {
    alert("Entre une quantite de sortie valide.");
    return;
  }

  const currentQuantity = Number(stockItem.quantity) || 0;

  if (quantityOut > currentQuantity) {
    alert(
      `Sortie impossible: il reste seulement ${formatQuantity(
        currentQuantity
      )} ${formatUnit(stockItem.unit)}.`
    );
    updateStockOutPreview();
    return;
  }

  const remainingQuantity = Math.max(
    0,
    Number((currentQuantity - quantityOut).toFixed(2))
  );
  const updatedAt = new Date().toISOString();

  stockItems = stockItems.map((item) =>
    item.id === stockId
      ? { ...item, quantity: remainingQuantity, updatedAt }
      : item
  );

  addActivityLog(
    "Stocks",
    "Sortie",
    describeStockOut(stockItem, quantityOut, remainingQuantity, reason)
  );

  if (editingStockId === stockId) {
    stockQuantity.value = remainingQuantity;
  }

  resetStockOutForm();
  renderApp();
});

expenseTable.addEventListener("click", (event) => {
  if (event.target.matches(".edit-button")) {
    startEditingExpense(event.target.dataset.id);
    return;
  }

  if (!event.target.matches(".delete-button")) {
    return;
  }

  const expenseId = event.target.dataset.id;
  const deletedExpense = expenses.find((expense) => expense.id === expenseId);
  expenses = expenses.filter((expense) => expense.id !== expenseId);

  if (deletedExpense) {
    addActivityLog("Depenses", "Suppression", describeExpense(deletedExpense));
  }

  if (editingExpenseId === expenseId) {
    resetExpenseForm();
  }

  renderApp();
});

incomeTable.addEventListener("click", (event) => {
  if (event.target.matches(".edit-button")) {
    startEditingIncome(event.target.dataset.id);
    return;
  }

  if (!event.target.matches(".delete-button")) {
    return;
  }

  const incomeId = event.target.dataset.id;
  const deletedIncome = incomeItems.find((income) => income.id === incomeId);
  incomeItems = incomeItems.filter((income) => income.id !== incomeId);

  if (deletedIncome) {
    addActivityLog("Revenus", "Suppression", describeIncome(deletedIncome));
  }

  if (editingIncomeId === incomeId) {
    resetIncomeForm();
  }

  renderApp();
});

stockTable.addEventListener("click", (event) => {
  if (event.target.matches(".stock-out-button")) {
    startStockOut(event.target.dataset.id);
    return;
  }

  if (event.target.matches(".edit-button")) {
    startEditingStock(event.target.dataset.id);
    return;
  }

  if (!event.target.matches(".delete-button")) {
    return;
  }

  const stockId = event.target.dataset.id;
  const deletedStock = stockItems.find((stockItem) => stockItem.id === stockId);
  stockItems = stockItems.filter((stockItem) => stockItem.id !== stockId);

  if (deletedStock) {
    addActivityLog("Stocks", "Suppression", describeStock(deletedStock));
  }

  if (editingStockId === stockId) {
    resetStockForm();
  }

  renderApp();
});

cancelEdit.addEventListener("click", resetExpenseForm);
cancelIncomeEdit.addEventListener("click", resetIncomeForm);
cancelStockEdit.addEventListener("click", resetStockForm);

clearExpenses.addEventListener("click", () => {
  const confirmation = confirm("Supprimer toutes les depenses ?");

  if (!confirmation) {
    return;
  }

  const removedCount = expenses.length;
  expenses = [];
  addActivityLog("Depenses", "Suppression", `${removedCount} depense(s) effacee(s).`);
  resetExpenseForm();
  renderApp();
});

clearIncomes.addEventListener("click", () => {
  const confirmation = confirm("Supprimer tous les revenus ?");

  if (!confirmation) {
    return;
  }

  const removedCount = incomeItems.length;
  incomeItems = [];
  addActivityLog("Revenus", "Suppression", `${removedCount} revenu(s) efface(s).`);
  resetIncomeForm();
  renderApp();
});

clearStocks.addEventListener("click", () => {
  const confirmation = confirm("Supprimer tous les produits du stock ?");

  if (!confirmation) {
    return;
  }

  const removedCount = stockItems.length;
  stockItems = [];
  addActivityLog("Stocks", "Suppression", `${removedCount} produit(s) efface(s).`);
  resetStockForm();
  resetStockOutForm();
  renderApp();
});

clearActivityLog.addEventListener("click", () => {
  const confirmation = confirm("Effacer tout l'historique des modifications ?");

  if (!confirmation) {
    return;
  }

  activityLog = [];
  renderApp();
});

expenseSearch.addEventListener("input", renderExpenses);
expenseCategoryFilter.addEventListener("change", renderExpenses);
expenseStartDate.addEventListener("change", renderExpenses);
expenseEndDate.addEventListener("change", renderExpenses);
resetExpenseFilters.addEventListener("click", () => {
  expenseSearch.value = "";
  expenseCategoryFilter.value = "";
  expenseStartDate.value = "";
  expenseEndDate.value = "";
  renderExpenses();
});

stockSearch.addEventListener("input", renderStocks);
stockCategoryFilter.addEventListener("change", renderStocks);
stockStatusFilter.addEventListener("change", renderStocks);
resetStockFilters.addEventListener("click", () => {
  stockSearch.value = "";
  stockCategoryFilter.value = "";
  stockStatusFilter.value = "";
  renderStocks();
});

stockOutProduct.addEventListener("change", () => {
  stockOutQuantity.value = "";
  updateStockOutPreview();
});
stockOutQuantity.addEventListener("input", updateStockOutPreview);

exportExpensesCsv.addEventListener("click", exportExpenses);
exportIncomesCsv.addEventListener("click", exportIncomes);
exportStocksCsv.addEventListener("click", exportStocks);
exportActivityCsv.addEventListener("click", exportActivityLog);

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

function initDate() {
  const today = new Date();
  expenseDate.valueAsDate = today;
  incomeDate.valueAsDate = today;
  currentDate.textContent = today.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

initDate();
registerServiceWorker();
setupInstallPrompt();
setupIosInstallHelp();
initSecurity();
