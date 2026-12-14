# Expense Tracker

A responsive expense tracking dashboard built with **HTML5, CSS3, Bootstrap 5 and Vanilla JavaScript (ES6+)**. No backend, no database, no other UI frameworks.

## Features
- Dashboard: Total Expenses, Total Transactions, Highest Expense, Recent Expenses, Category-wise Summary
- Add, edit and delete expenses (Bootstrap confirmation modal for delete)
- Bootstrap form validation (empty, negative and invalid amounts are rejected)
- Category badges and Indian Rupee (₹) formatting
- Friendly empty state
- Expenses are **saved** to Local Storage after every add / edit / delete

> **Assignment note:** Restoring data from Local Storage on page reload is intentionally *not* implemented. The expense array starts empty on every load, and `localStorage.getItem()` is never used.

## Project Structure
```
Expense-Tracker/
├── index.html
├── css/style.css
├── js/script.js
├── assets/
└── README.md
```

## Run Locally
1. Open the folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.

## Testing Checklist
| # | Scenario | Expected result |
|---|----------|-----------------|
| 1 | Add a new expense | Appears in table, Recent list and dashboard updates; success alert |
| 2 | Add multiple expenses | Totals, count, highest and category summary all update |
| 3 | Submit an empty form | Validation messages show; nothing is added |
| 4 | Submit a negative amount (e.g. -50) | "Enter an amount greater than 0." |
| 5 | Submit an invalid amount (0, blank, `e`) | Rejected with the same message |
| 6 | Edit an expense | Form fills in, button says "Save Changes"; row updates, no duplicate |
| 7 | Delete an expense | Modal asks to confirm; only that row is removed; dashboard recalculates |
| 8 | Total expenses | Equals the sum of all rows |
| 9 | Category-wise totals | Each category total matches its rows |
| 10 | Local Storage updates | DevTools → Application → Local Storage → key `expenses` changes after add/edit/delete |
| 11 | Empty state | Delete all rows → "No expenses yet" message and zero stats |
| 12 | Responsive design | DevTools device toolbar: layout stacks on mobile, side-by-side on desktop |
| 13 | Reload page | Table is empty after reload (stored data is not restored) |

## Push to GitHub
```bash
git init
git add .
git commit -m "Complete Expense Tracker using Bootstrap"
git branch -M main
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

## Get the Latest Commit ID
```bash
git log -1 --format=%H
```
Copy the 40-character hash printed and submit it as your commit ID.
