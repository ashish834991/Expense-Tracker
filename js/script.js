/* Expense Tracker - Vanilla JavaScript (ES6+)
   NOTE (assignment requirement): data is only SAVED to Local Storage.
   It is intentionally NOT read back on page load. */

// ---------- State ----------
let expenses = [];        // always starts empty
let nextId = 1;           // unique, incrementing ID for each expense
let editingId = null;     // ID of the expense being edited (null = add mode)
let pendingDeleteId = null;

const CATEGORY_COLORS = {
  Food: 'success', Travel: 'primary', Shopping: 'warning', Entertainment: 'info',
  Bills: 'danger', Healthcare: 'secondary', Education: 'dark', Other: 'secondary'
};

// ---------- DOM references ----------
const form = document.getElementById('expenseForm');
const nameInput = document.getElementById('expenseName');
const amountInput = document.getElementById('expenseAmount');
const categoryInput = document.getElementById('expenseCategory');
const dateInput = document.getElementById('expenseDate');
const descriptionInput = document.getElementById('expenseDescription');
const tableBody = document.getElementById('expenseTableBody');
const emptyState = document.getElementById('emptyState');
const recentList = document.getElementById('recentExpenses');
const categorySummary = document.getElementById('categorySummary');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const deleteModalEl = document.getElementById('deleteModal');
const deleteModal = new bootstrap.Modal(deleteModalEl);

// ---------- Helpers ----------
const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);

const formatDate = (isoDate) =>
  new Date(isoDate + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

// Escape user text before inserting into HTML
const escapeHTML = (text) => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

const categoryBadge = (category) =>
  `<span class="badge text-bg-${CATEGORY_COLORS[category] || 'secondary'}">${escapeHTML(category)}</span>`;

function showAlert(message, type = 'success') {
  const container = document.getElementById('alertContainer');
  const alert = document.createElement('div');
  alert.className = `alert alert-${type} alert-dismissible fade show`;
  alert.setAttribute('role', 'alert');
  alert.innerHTML = `${escapeHTML(message)}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>`;
  container.replaceChildren(alert);
  setTimeout(() => bootstrap.Alert.getOrCreateInstance(alert).close(), 3500);
}

// ---------- 1. initialize ----------
function initialize() {
  expenses = [];                       // do NOT restore from Local Storage
  dateInput.value = new Date().toISOString().split('T')[0];
  form.addEventListener('submit', handleFormSubmit);
  cancelEditBtn.addEventListener('click', resetFormState);
  tableBody.addEventListener('click', handleTableClick);
  document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
  [nameInput, amountInput, categoryInput, dateInput].forEach((el) =>
    el.addEventListener('input', () => form.classList.contains('was-validated') && validateForm())
  );
  displayExpenses();
}

// ---------- 13. validateForm ----------
function validateForm() {
  // Name must contain more than whitespace
  nameInput.setCustomValidity(nameInput.value.trim() ? '' : 'Name is required');

  // Amount must be a finite number greater than 0
  const amount = Number(amountInput.value);
  amountInput.setCustomValidity(
    amountInput.value !== '' && Number.isFinite(amount) && amount > 0 ? '' : 'Invalid amount'
  );

  // Date must be a real date
  dateInput.setCustomValidity(dateInput.value && !isNaN(new Date(dateInput.value)) ? '' : 'Invalid date');

  form.classList.add('was-validated');
  return form.checkValidity();
}

// ---------- 2. handleFormSubmit ----------
function handleFormSubmit(event) {
  event.preventDefault();
  if (!validateForm()) return;

  const data = {
    name: nameInput.value.trim(),
    amount: Math.round(Number(amountInput.value) * 100) / 100,
    category: categoryInput.value,
    date: dateInput.value,
    description: descriptionInput.value.trim()
  };

  if (editingId !== null) {
    updateExpense(editingId, data);   // edit mode: update, never create a duplicate
  } else {
    addExpense(data);
  }
  resetFormState();
}

// ---------- 3. addExpense ----------
function addExpense(expense) {
  expenses.push({ id: nextId++, ...expense });
  refreshUI();
  showAlert('Expense added.');
}

// ---------- 4. displayExpenses ----------
function displayExpenses() {
  // Table
  tableBody.innerHTML = '';
  expenses.forEach((expense) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${expense.id}</td>
      <td class="fw-semibold">${escapeHTML(expense.name)}</td>
      <td>${formatCurrency(expense.amount)}</td>
      <td>${categoryBadge(expense.category)}</td>
      <td>${formatDate(expense.date)}</td>
      <td class="description-cell text-secondary">${expense.description ? escapeHTML(expense.description) : '—'}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-primary me-1" data-action="edit" data-id="${expense.id}" aria-label="Edit ${escapeHTML(expense.name)}">
          <i class="bi bi-pencil-square"></i> Edit
        </button>
        <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${expense.id}" aria-label="Delete ${escapeHTML(expense.name)}">
          <i class="bi bi-trash"></i> Delete
        </button>
      </td>`;
    tableBody.appendChild(row);
  });
  emptyState.classList.toggle('d-none', expenses.length > 0);

  // Recent expenses (latest 5 added)
  const recent = [...expenses].sort((a, b) => b.id - a.id).slice(0, 5);
  recentList.innerHTML = recent.length
    ? recent.map((e) => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
          <div>
            <div class="fw-semibold">${escapeHTML(e.name)}</div>
            <div class="small text-secondary">${categoryBadge(e.category)} <span class="ms-1">${formatDate(e.date)}</span></div>
          </div>
          <span class="fw-bold">${formatCurrency(e.amount)}</span>
        </li>`).join('')
    : '<li class="list-group-item text-secondary text-center py-4">Your latest expenses will show up here.</li>';
}

// ---------- Dashboard rendering ----------
function displayDashboard() {
  document.getElementById('totalExpenses').textContent = formatCurrency(calculateTotalExpenses());
  document.getElementById('totalTransactions').textContent = calculateTotalTransactions();

  const highest = calculateHighestExpense();
  document.getElementById('highestExpense').textContent = formatCurrency(highest);
  const highestItem = expenses.find((e) => e.amount === highest);
  document.getElementById('highestExpenseName').textContent = highestItem ? highestItem.name : 'No expenses yet';

  const totals = calculateCategoryWiseExpenses();
  const grandTotal = calculateTotalExpenses();
  const entries = Object.entries(totals);
  categorySummary.innerHTML = entries.length
    ? entries.sort((a, b) => b[1] - a[1]).map(([category, total]) => {
        const percent = grandTotal ? Math.round((total / grandTotal) * 100) : 0;
        return `
          <li class="list-group-item">
            <div class="d-flex justify-content-between align-items-center mb-1">
              ${categoryBadge(category)}
              <span class="fw-semibold">${formatCurrency(total)} <span class="text-secondary small">(${percent}%)</span></span>
            </div>
            <div class="progress category-bar" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-bar bg-${CATEGORY_COLORS[category] || 'secondary'}" style="width:${percent}%"></div>
            </div>
          </li>`;
      }).join('')
    : '<li class="list-group-item text-secondary text-center py-4">No category data yet.</li>';
}

function refreshUI() {
  saveExpensesToLocalStorage();
  displayExpenses();
  displayDashboard();
}

// ---------- Table button handling (event delegation) ----------
function handleTableClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === 'edit') editExpense(id);
  if (button.dataset.action === 'delete') {
    const expense = expenses.find((e) => e.id === id);
    if (!expense) return;
    pendingDeleteId = id;
    document.getElementById('deleteExpenseName').textContent = expense.name;
    deleteModal.show();
  }
}

// ---------- 5. editExpense ----------
function editExpense(id) {
  const expense = expenses.find((e) => e.id === id);
  if (!expense) return;
  editingId = id;
  nameInput.value = expense.name;
  amountInput.value = expense.amount;
  categoryInput.value = expense.category;
  dateInput.value = expense.date;
  descriptionInput.value = expense.description;

  form.classList.remove('was-validated');
  document.getElementById('submitBtnText').textContent = 'Save Changes';
  document.getElementById('formTitle').innerHTML = '<i class="bi bi-pencil-square me-2"></i>Edit Expense';
  document.getElementById('formCard').classList.add('editing');
  cancelEditBtn.classList.remove('d-none');
  document.getElementById('formCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
  nameInput.focus();
}

// ---------- 6. updateExpense ----------
function updateExpense(id, updatedData) {
  const index = expenses.findIndex((e) => e.id === id);
  if (index === -1) return showAlert('That expense no longer exists.', 'warning');
  expenses[index] = { ...expenses[index], ...updatedData };
  refreshUI();
  showAlert('Expense updated.');
}

// ---------- 7. deleteExpense ----------
function deleteExpense(id) {
  expenses = expenses.filter((e) => e.id !== id);
  if (editingId === id) resetFormState();
  refreshUI();
  showAlert('Expense deleted.', 'danger');
}

function confirmDelete() {
  if (pendingDeleteId !== null) deleteExpense(pendingDeleteId);
  pendingDeleteId = null;
  deleteModal.hide();
}

// ---------- 8-11. Calculations ----------
function calculateTotalExpenses() {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

function calculateTotalTransactions() {
  return expenses.filter(Boolean).length;
}

function calculateHighestExpense() {
  return expenses.reduce((max, e) => (e.amount > max ? e.amount : max), 0);
}

function calculateCategoryWiseExpenses() {
  const totals = {};
  expenses.forEach((e) => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });
  return totals;
}

// ---------- 12. saveExpensesToLocalStorage (save only, never read) ----------
function saveExpensesToLocalStorage() {
  try {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  } catch (error) {
    showAlert('Could not save to browser storage.', 'warning');
  }
}

// ---------- Reset form to "add" mode ----------
function resetFormState() {
  editingId = null;
  form.reset();
  form.classList.remove('was-validated');
  [nameInput, amountInput, dateInput].forEach((el) => el.setCustomValidity(''));
  dateInput.value = new Date().toISOString().split('T')[0];
  categoryInput.selectedIndex = 0;
  document.getElementById('submitBtnText').textContent = 'Add Expense';
  document.getElementById('formTitle').innerHTML = '<i class="bi bi-plus-circle me-2"></i>Add Expense';
  document.getElementById('formCard').classList.remove('editing');
  cancelEditBtn.classList.add('d-none');
}

document.addEventListener('DOMContentLoaded', () => {
  initialize();
  displayDashboard();
});
